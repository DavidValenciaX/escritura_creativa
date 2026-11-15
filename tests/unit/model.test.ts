import { describe, it, expect } from "vitest";
import {
  appearanceSchema,
  defaultAppearance,
  draftSchema,
  family,
  fonts,
  imageIds,
  inks,
  papers,
  randomAppearance,
  recoverySchema,
  referencesResource,
  validateContent,
  withoutSignature,
  textContent,
} from "../../src/lib/model";
const id = "a72b0f89-aedd-4ad2-a5ac-92e6d6137b07";
describe("untrusted editor content", () => {
  it("supplies the original paragraph spacing for legacy appearances", () => {
    const { paragraphSpacingBefore, paragraphSpacingAfter, ...legacy } =
      defaultAppearance;
    expect(appearanceSchema.parse(legacy)).toEqual(defaultAppearance);
  });
  it("accepts paragraph spacing limits and rejects invalid values", () => {
    for (const key of ["paragraphSpacingBefore", "paragraphSpacingAfter"]) {
      for (const value of [0, 0.25, 0.5, 0.75, 1, 1.5, 2])
        expect(
          appearanceSchema.parse({ ...defaultAppearance, [key]: value })[
            key as keyof typeof defaultAppearance
          ],
        ).toBe(value);
      for (const value of [-0.25, 2.25, NaN, Infinity, "1", null])
        expect(
          appearanceSchema.safeParse({ ...defaultAppearance, [key]: value })
            .success,
        ).toBe(false);
    }
  });
  it.each(["caveat", "kalam", "patrick"])(
    "recovers saved texts using retired font %s without losing their content",
    (font) => {
      const draft = {
        title: "Una carta guardada",
        written_on: "2026-10-19",
        content: { type: "doc", content: [{ type: "paragraph" }] },
        appearance: { ...defaultAppearance, titleFont: font, bodyFont: font },
        signature: "",
        notebook_id: null,
        position: 0,
      };
      expect(recoverySchema.parse(draft)).toEqual({
        ...draft,
        appearance: defaultAppearance,
      });
      expect(family(font)).toBe("Lora");
      expect(fonts.some((item) => item.key === font)).toBe(false);
    },
  );
  it("moves legacy signatures into editable body paragraphs without duplication", () => {
    const original = {
      content: {
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "Contenido" }] },
        ],
      },
      signature: "Con cariño,\n\nDavid",
    };
    const normalized = withoutSignature(original);
    expect(normalized.signature).toBe("");
    expect(normalized.content.content).toHaveLength(4);
    expect(normalized.content.content?.map(textContent)).toEqual([
      "Contenido",
      "Con cariño,",
      "",
      "David",
    ]);
    expect(original.signature).toBe("Con cariño,\n\nDavid");
    expect(original.content.content).toHaveLength(1);
    expect(withoutSignature(normalized)).toEqual(normalized);
    expect(
      appearanceSchema.parse({
        ...defaultAppearance,
        signatureFont: "kalam",
        signatureSize: 40,
      }),
    ).toEqual(defaultAppearance);
  });
  it("validates saved image geometry while accepting legacy images", () => {
    const content = (layout: unknown) => ({
      type: "doc",
      content: [{ type: "image", attrs: { assetId: id, layout } }],
    });
    const layout = { x: 12, y: 35, width: 40, rotation: -25, ratio: 1.5 };
    expect(validateContent(content(layout))).toBe(true);
    expect(validateContent(content(null))).toBe(true);
    for (const bad of [
      { width: 0 },
      { x: -1 },
      { rotation: 900 },
      { ratio: 0 },
      { y: "20px" },
      { x: Infinity },
    ])
      expect(validateContent(content({ ...layout, ...bad }))).toBe(false);
  });
  it("accepts formatted Spanish text and owned image references", () =>
    expect(
      validateContent({
        type: "doc",
        content: [
          {
            type: "paragraph",
            attrs: { textAlign: "center" },
            content: [
              {
                type: "text",
                text: "¡Querida vida! Ñ, á, é.",
                marks: [{ type: "bold" }],
              },
            ],
          },
          { type: "image", attrs: { assetId: id, alt: "Un recuerdo" } },
        ],
      }),
    ).toBe(true));
  it("rejects executable links, arbitrary HTML and unreferenced remote images", () => {
    expect(
      validateContent({
        type: "doc",
        content: [
          {
            type: "text",
            text: "x",
            marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
          },
        ],
      }),
    ).toBe(false);
    expect(
      validateContent({ type: "doc", content: [{ type: "iframe" }] }),
    ).toBe(false);
    expect(
      validateContent({
        type: "doc",
        content: [
          { type: "image", attrs: { src: "https://other.test/personal.jpg" } },
        ],
      }),
    ).toBe(false);
  });
  it("bounds nesting and document size", () => {
    let tree: unknown = { type: "paragraph" };
    for (let i = 0; i < 25; i++) tree = { type: "blockquote", content: [tree] };
    expect(validateContent({ type: "doc", content: [tree] })).toBe(false);
    expect(
      validateContent({
        type: "doc",
        content: [{ type: "text", text: "a".repeat(500001) }],
      }),
    ).toBe(false);
  });
  it("rejects invalid appearance, ink and dates", () => {
    expect(
      appearanceSchema.safeParse({
        ...defaultAppearance,
        ink: "red; background:url(x)",
      }).success,
    ).toBe(false);
    expect(
      appearanceSchema.safeParse({ ...defaultAppearance, paper: "../private" })
        .success,
    ).toBe(false);
    expect(
      draftSchema.safeParse({
        title: "A",
        written_on: "2026-02-30",
        content: { type: "doc" },
        appearance: defaultAppearance,
        signature: "",
        notebook_id: null,
        position: 0,
      }).success,
    ).toBe(false);
  });
  it("tracks image references without trusting src", () => {
    const content = {
      type: "doc",
      content: [
        { type: "image", attrs: { assetId: id, src: "https://evil.test/x" } },
        {
          type: "paragraph",
          content: [{ type: "image", attrs: { assetId: id } }],
        },
      ],
    };
    expect(imageIds(content, "assetId")).toEqual([id]);
    expect(
      referencesResource(
        { appearance: { ...defaultAppearance, paper: id }, content },
        id,
      ),
    ).toBe(true);
  });
});

describe("randomAppearance", () => {
  it("picks valid paper, font and ink from the catalog", () => {
    for (const r of [0, 0.37, 0.999999]) {
      const look = randomAppearance(() => r);
      expect(appearanceSchema.parse(look)).toEqual(look);
      expect(papers.map((p) => p.key)).toContain(look.paper);
      expect(fonts.map((f) => f.key)).toContain(look.bodyFont);
      expect(look.titleFont).toBe(look.bodyFont);
      expect(inks).toContain(look.ink);
    }
  });
  it("varies between texts", () => {
    const looks = new Set(
      Array.from({ length: 50 }, () => JSON.stringify(randomAppearance())),
    );
    expect(looks.size).toBeGreaterThan(1);
  });
});
