// Genera el logotipo cuadrado (720 x 720) para el Perfil de Negocio de Google:
// casa con sofá + MUEBLES / GARCÍA en carbón sobre fondo blanco, dentro de la zona central
// para que no se corte cuando Google lo muestra en círculo.
// Uso: node scripts/logo-perfil.mjs   →   logos/muebles-garcia/logo-perfil-google.png
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { create } from 'fontkitten';
import sharp from 'sharp';

const CARBON = '#24282C';
const OCRE = '#B07A3A';
const fuentes = createRequire(import.meta.url).resolve('@fontsource/red-hat-display/package.json').replace(/package\.json$/, 'files/');
const LADO = 720;

const icono = (ancho) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="${ancho}" height="${Math.round(ancho * 0.8)}">
  <path d="M5 44 L60 8 L115 44" fill="none" stroke="${CARBON}" stroke-width="6"/>
  <path d="M20 35 V88" stroke="${CARBON}" stroke-width="6"/>
  <g fill="${CARBON}"><rect x="53" y="24" width="6.5" height="6.5"/><rect x="61" y="24" width="6.5" height="6.5"/><rect x="53" y="32" width="6.5" height="6.5"/><rect x="61" y="32" width="6.5" height="6.5"/></g>
  <g fill="${OCRE}"><rect x="34" y="48" width="56" height="22" rx="6"/><rect x="26" y="58" width="14" height="24" rx="6"/><rect x="84" y="58" width="14" height="24" rx="6"/><rect x="36" y="70" width="52" height="12" rx="2"/><rect x="33" y="82" width="4" height="6"/><rect x="87" y="82" width="4" height="6"/></g>
  <path d="M62 50 V68 M38 70 H86" stroke="#fff" stroke-width="2"/>
</svg>`);

// Las letras se dibujan como trazos vectoriales con fontkitten (viene con Astro), porque sharp no
// carga los .woff de la tipografía de la marca. px = alto de la tipografía; espaciado en em.
function texto(contenido, archivo, px, espaciado = 0) {
  const fuente = create(readFileSync(archivo));
  const k = px / fuente.unitsPerEm;
  let x = 0, trazos = '';
  for (const letra of contenido) {
    const g = fuente.glyphForCodePoint(letra.codePointAt(0));
    trazos += `<path transform="translate(${x.toFixed(2)} 0) scale(${k} ${-k})" d="${g.path.toSVG()}"/>`;
    x += g.advanceWidth * k + espaciado * px;
  }
  const ancho = Math.ceil(x - espaciado * px);
  const subida = Math.ceil(fuente.ascent * k), bajada = Math.ceil(-fuente.descent * k);
  const alto = subida + bajada;
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"><g fill="${CARBON}" transform="translate(0 ${subida})">${trazos}</g></svg>`);
  return { svg, ancho, alto, altoMayuscula: Math.round(fuente.capHeight * k), subida };
}

const anchoIcono = 330;
const altoIcono = Math.round(anchoIcono * 0.8);
const muebles = texto('MUEBLES', fuentes + 'red-hat-display-latin-500-normal.woff', 52, 0.34);
const garcia = texto('GARCÍA', fuentes + 'red-hat-display-latin-800-normal.woff', 104);
const separacion = 28;
const alto = altoIcono + separacion + muebles.alto + garcia.alto;
const y0 = Math.round((LADO - alto) / 2);

await sharp({ create: { width: LADO, height: LADO, channels: 3, background: '#FFFFFF' } })
  .composite([
    { input: await sharp(icono(anchoIcono)).png().toBuffer(), left: Math.round((LADO - anchoIcono) / 2), top: y0 },
    { input: muebles.svg, left: Math.round((LADO - muebles.ancho) / 2), top: y0 + altoIcono + separacion },
    { input: garcia.svg, left: Math.round((LADO - garcia.ancho) / 2), top: y0 + altoIcono + separacion + muebles.alto },
  ])
  .png().toFile('logos/muebles-garcia/logo-perfil-google.png');
console.log('✓ logos/muebles-garcia/logo-perfil-google.png');
