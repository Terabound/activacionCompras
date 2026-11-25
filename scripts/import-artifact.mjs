// Importa el artefacto "Activación de Compras" (su index.html publicado en claude.ai) al proyecto.
// Uso: node scripts/import-artifact.mjs ruta/al/index.html
// Genera public/app.js, public/app.css, templates/app.html y lib/appHtml.ts.
// El código del artefacto ya detecta solo si corre en claude.ai (conectores) o en este servidor (rutas /api).
import { readFileSync, writeFileSync } from 'node:fs';

const src = process.argv[2];
if (!src) { console.error('Uso: node scripts/import-artifact.mjs ruta/al/index.html'); process.exit(1); }
const html = readFileSync(src, 'utf8');

const styles = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]);
const sStart = html.lastIndexOf('<script>'), sEnd = html.lastIndexOf('</script>');
if (!styles.length || sStart < 0 || sEnd < sStart) { console.error('No encontré los estilos o el script del artefacto'); process.exit(1); }
const js = html.slice(sStart + 8, sEnd);
let body = html.slice(html.lastIndexOf('</style>') + 8, sStart).replace(/<\/?body[^>]*>/g, '').trim();

// Ajustes de la versión independiente: sin perfil "Solicitante" (el cliente no entra) y con botón para cerrar sesión.
body = body.replace(/\s*<option value="Solicitante">Solicitante<\/option>/, '');
body = body.replace('<div class="clock">', '<a class="ist" href="/api/logout" style="text-decoration:none;margin-right:10px" title="Cerrar sesión">Salir</a><div class="clock">');

const doc = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Activación de Compras</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Exo:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="/app.css">
</head><body>${body}
<script src="/app.js"></script>
</body></html>`;

writeFileSync(new URL('../public/app.js', import.meta.url), js);
writeFileSync(new URL('../public/app.css', import.meta.url), styles.join('\n'));
writeFileSync(new URL('../templates/app.html', import.meta.url), doc);
writeFileSync(new URL('../lib/appHtml.ts', import.meta.url), '// Generado desde templates/app.html: npm run build:html\nexport const APP_HTML = ' + JSON.stringify(doc) + ';\n');
console.log(`Importado: app.js ${(js.length / 1024).toFixed(0)} KB, app.css ${(styles.join('').length / 1024).toFixed(0)} KB`);
