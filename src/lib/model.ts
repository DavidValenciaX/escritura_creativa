import { z } from "zod";
import { imageLayoutSchema } from "./image-layout";
export const papers = [
  { key: "cream", name: "Marfil", note: "Fondo marfil con textura suave" },
  { key: "cotton", name: "Algodón", note: "Textura de papel de algodón" },
  { key: "lined", name: "Cuaderno", note: "Papel con líneas horizontales" },
  {
    key: "vintage",
    name: "Papel antiguo",
    note: "Textura de papel envejecido",
  },
  { key: "rose", name: "Rosa suave", note: "Fondo rosa claro" },
  {
    key: "botanical",
    name: "Botánico",
    note: "Fondo verde con detalles botánicos",
  },
  { key: "grid", name: "Cuadrícula", note: "Papel con cuadrícula" },
  { key: "white", name: "Editorial", note: "Fondo blanco liso" },
  {
    key: "parchment",
    name: "Pergamino",
    note: "Pergamino cálido con bordes tostados",
  },
  { key: "kraft", name: "Kraft", note: "Papel kraft con fibras visibles" },
  {
    key: "laid",
    name: "Verjurado",
    note: "Papel de carta con líneas de verjura",
  },
  {
    key: "airmail",
    name: "Correo aéreo",
    note: "Papel fino azulado de correo aéreo",
  },
  {
    key: "watercolor",
    name: "Acuarela",
    note: "Papel de acuarela con manchas suaves",
  },
  { key: "lavender", name: "Lavanda", note: "Fondo lavanda con grano fino" },
  { key: "dotted", name: "Punteado", note: "Papel con retícula de puntos" },
  {
    key: "washi",
    name: "Washi",
    note: "Hoja con cintas washi en las esquinas",
  },
  {
    key: "spiral",
    name: "Cuaderno de espiral",
    note: "Hoja rayada con margen y perforaciones",
  },
  { key: "herbarium", name: "Herbario", note: "Papel con flores prensadas" },
  { key: "gingham", name: "Vichy", note: "Tarjeta cosida sobre cuadros vichy" },
  { key: "celestial", name: "Celeste", note: "Luna y estrellitas doradas" },
  {
    key: "postmark",
    name: "Matasellos",
    note: "Papel envejecido con sello y matasellos",
  },
  {
    key: "topo",
    name: "Bitácora de viaje",
    note: "Curvas de nivel, ruta y brújula",
  },
  { key: "ditsy", name: "Florecitas", note: "Marco de florecitas menudas" },
];
export const fonts = [
  {
    key: "dancing",
    name: "Dancing Script",
    family: "Dancing Script",
    kind: "Manuscrita",
  },
  {
    key: "greatvibes",
    name: "Great Vibes",
    family: "Great Vibes",
    kind: "Manuscrita",
  },
  {
    key: "parisienne",
    name: "Parisienne",
    family: "Parisienne",
    kind: "Manuscrita",
  },
  {
    key: "homemade",
    name: "Homemade Apple",
    family: "Homemade Apple",
    kind: "Manuscrita",
    license: "Apache-2.0",
  },
  {
    key: "courier",
    name: "Courier Prime",
    family: "Courier Prime",
    kind: "Máquina",
  },
  {
    key: "elite",
    name: "Special Elite",
    family: "Special Elite",
    kind: "Máquina",
    license: "Apache-2.0",
  },
  { key: "lora", name: "Lora", family: "Lora", kind: "Lectura" },
  {
    key: "garamond",
    name: "EB Garamond",
    family: "EB Garamond",
    kind: "Lectura",
  },
  {
    key: "cormorant",
    name: "Cormorant Garamond",
    family: "Cormorant Garamond",
    kind: "Lectura",
  },
  {
    key: "baskerville",
    name: "Libre Baskerville",
    family: "Libre Baskerville",
    kind: "Lectura",
  },
  {
    key: "playfair",
    name: "Playfair Display",
    family: "Playfair Display",
    kind: "Clásica",
  },
  {
    key: "fell",
    name: "IM Fell English",
    family: "IM Fell English",
    kind: "Antigua",
  },
] as {
  key: string;
  name: string;
  family: string;
  kind: string;
  license?: string;
}[];
export const defaultAppearance = {
  paper: "cream",
  titleFont: "lora",
  bodyFont: "lora",
  fontSize: 18,
  lineHeight: 1.8,
  paragraphSpacingBefore: 0,
  paragraphSpacingAfter: 1,
  ink: "#34312d",
};
// Dark inks that stay legible on every built-in paper.
export const inks = [
  "#34312d", // sepia
  "#1f2a44", // azul noche
  "#2b3a67", // azul real
  "#1e4d3a", // verde bosque
  "#5a1e2c", // burdeos
  "#4a2c5e", // violeta
  "#3b2a1a", // café
  "#222222", // negro
];
const pick = <T>(items: readonly T[], random: () => number) =>
  items[Math.min(items.length - 1, Math.floor(random() * items.length))];
// A new text starts with a random paper, font and ink.
export function randomAppearance(
  random: () => number = Math.random,
): typeof defaultAppearance {
  const font = pick(fonts, random).key;
  return {
    ...defaultAppearance,
    paper: pick(papers, random).key,
    titleFont: font,
    bodyFont: font,
    ink: pick(inks, random),
  };
}
export const emptyContent: ContentNode = {
  type: "doc",
  content: [{ type: "paragraph" }],
};
export type ContentNode = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: ContentNode[];
};
const paperKey = z
  .string()
  .refine(
    (v) => papers.some((p) => p.key === v) || z.uuid().safeParse(v).success,
    "Papel inválido",
  );
const retiredFonts = new Set(["caveat", "kalam", "patrick"]);
// Keep saved drafts and browser recoveries editable after retiring a font.
const fontKey = z.preprocess(
  (value) =>
    typeof value === "string" && retiredFonts.has(value) ? "lora" : value,
  z
    .string()
    .refine(
      (v) => fonts.some((f) => f.key === v) || z.uuid().safeParse(v).success,
      "Fuente inválida",
    ),
);
export const appearanceSchema = z.object({
  paper: paperKey,
  titleFont: fontKey,
  bodyFont: fontKey,
  fontSize: z.number().min(12).max(32),
  lineHeight: z.number().min(1.2).max(2.5),
  paragraphSpacingBefore: z.number().min(0).max(2).default(0),
  paragraphSpacingAfter: z.number().min(0).max(2).default(1),
  ink: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});
const allowedTypes = new Set([
  "doc",
  "paragraph",
  "text",
  "heading",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "hardBreak",
  "horizontalRule",
  "image",
]);
const allowedMarks = new Set([
  "bold",
  "italic",
  "strike",
  "code",
  "underline",
  "link",
]);
export function validateContent(value: unknown): value is ContentNode {
  let count = 0;
  function visit(node: unknown, depth: number): boolean {
    if (++count > 10000 || depth > 20 || !node || typeof node !== "object")
      return false;
    const n = node as ContentNode;
    if (
      !allowedTypes.has(n.type) ||
      (n.text !== undefined && typeof n.text !== "string")
    )
      return false;
    if (n.type === "text" && typeof n.text !== "string") return false;
    if (
      n.marks &&
      (!Array.isArray(n.marks) ||
        !n.marks.every(
          (m) =>
            !!m &&
            typeof m === "object" &&
            allowedMarks.has(m.type) &&
            (m.type !== "link" ||
              (typeof m.attrs?.href === "string" &&
                /^https?:\/\//i.test(m.attrs.href))),
        ))
    )
      return false;
    if (
      n.type === "image" &&
      !z.uuid().safeParse(n.attrs?.assetId).success &&
      !z.uuid().safeParse(n.attrs?.resourceId).success
    )
      return false;
    if (
      n.type === "image" &&
      n.attrs?.layout != null &&
      !imageLayoutSchema.safeParse(n.attrs.layout).success
    )
      return false;
    if (
      n.attrs?.textAlign &&
      !["left", "center", "right", "justify"].includes(
        String(n.attrs.textAlign),
      )
    )
      return false;
    if (n.type === "heading" && ![1, 2, 3].includes(Number(n.attrs?.level)))
      return false;
    return (
      !n.content ||
      (Array.isArray(n.content) &&
        n.content.every((child) => visit(child, depth + 1)))
    );
  }
  return (
    !!value &&
    typeof value === "object" &&
    (value as ContentNode).type === "doc" &&
    JSON.stringify(value).length <= 500000 &&
    visit(value, 0)
  );
}
export const draftSchema = z.object({
  title: z.string().min(1).max(200),
  written_on: z.iso.date(),
  content: z.custom<ContentNode>(validateContent, "Contenido inválido"),
  appearance: appearanceSchema,
  // Retained for compatibility with existing database records and old clients.
  signature: z.string().max(500).default(""),
  notebook_id: z.uuid().nullable(),
  position: z.number().int().min(0).max(100000),
});
export type Appearance = z.infer<typeof appearanceSchema>;
// A recovery can contain temporarily empty fields while the author is typing.
export const recoverySchema = draftSchema.extend({
  title: z.string().max(200),
  written_on: z.union([z.literal(""), z.iso.date()]),
});
export type Draft = z.infer<typeof draftSchema>;
export function contentWithLegacySignature(
  content: ContentNode,
  signature = "",
): ContentNode {
  if (!signature) return content;
  return {
    ...content,
    content: [
      ...(content.content ?? []),
      ...signature.split(/\r?\n/).map((line): ContentNode => ({
        type: "paragraph",
        ...(line ? { content: [{ type: "text", text: line }] } : {}),
      })),
    ],
  };
}
export function withoutSignature<
  T extends Pick<Draft, "content" | "signature">,
>(writing: T): T {
  return {
    ...writing,
    content: contentWithLegacySignature(writing.content, writing.signature),
    signature: "",
  };
}
export type Document = Draft & {
  id: string;
  owner_id: string;
  revision: number;
  updated_at: string;
  created_at: string;
};
export type Publication = Omit<Draft, "notebook_id" | "position"> & {
  document_id: string;
  owner_id: string;
  is_public: boolean;
  published_at: string;
  updated_at: string;
};
export type Notebook = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
};
export type Resource = {
  id: string;
  owner_id?: string | null;
  kind: "paper" | "font" | "image";
  name: string;
  author: string;
  source: string;
  license: string;
  description: string;
  tags: string[];
  builtin_key: string | null;
  hidden: boolean;
};
export function textContent(node: ContentNode): string {
  return node.text ?? node.content?.map(textContent).join(" ") ?? "";
}
export function imageIds(
  node: ContentNode,
  key: "assetId" | "resourceId",
): string[] {
  return [
    ...new Set([
      ...(node.type === "image" && typeof node.attrs?.[key] === "string"
        ? [node.attrs[key] as string]
        : []),
      ...(node.content?.flatMap((n) => imageIds(n, key)) ?? []),
    ]),
  ];
}
export function referencesResource(
  pick: Pick<Draft, "content" | "appearance">,
  id: string,
) {
  return (
    Object.values(pick.appearance).includes(id) ||
    imageIds(pick.content, "resourceId").includes(id)
  );
}
export function family(key: string) {
  if (retiredFonts.has(key)) return "Lora";
  return fonts.find((f) => f.key === key)?.family ?? `resource-${key}`;
}
