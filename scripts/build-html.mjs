// Regenera lib/appHtml.ts a partir de templates/app.html (correr después de editar la plantilla).
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync(new URL('../templates/app.html', import.meta.url), 'utf8');
writeFileSync(new URL('../lib/appHtml.ts', import.meta.url),
  '// Generado desde templates/app.html: npm run build:html\nexport const APP_HTML = ' + JSON.stringify(html) + ';\n');
console.log('lib/appHtml.ts actualizado');
