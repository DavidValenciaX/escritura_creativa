-- Scrapbook and journaling papers drawn with CSS and inline SVG.
insert into public.resources(kind,name,author,source,license,builtin_key,tags) values
('paper','Washi','Escritura Creativa','Diseño CSS original','CC0','washi',array['scrapbook']),
('paper','Cuaderno de espiral','Escritura Creativa','Diseño CSS original','CC0','spiral',array['cuaderno']),
('paper','Herbario','Escritura Creativa','Diseño CSS original','CC0','herbarium',array['botánico']),
('paper','Vichy','Escritura Creativa','Diseño CSS original','CC0','gingham',array['scrapbook']),
('paper','Celeste','Escritura Creativa','Diseño CSS original','CC0','celestial',array['journaling']),
('paper','Matasellos','Escritura Creativa','Diseño CSS original','CC0','postmark',array['carta']),
('paper','Bitácora de viaje','Escritura Creativa','Diseño CSS original','CC0','topo',array['viaje']),
('paper','Florecitas','Escritura Creativa','Diseño CSS original','CC0','ditsy',array['scrapbook'])
on conflict do nothing;
