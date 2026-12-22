// Genera las imágenes fijas del sitio a partir del logotipo y las portadas:
//   - public/apple-touch-icon.png (180 px): ícono al guardar el sitio en el celular.
//   - public/icono-192.png y public/icono-512.png: íconos PNG para buscadores y navegadores.
//   - public/img/og-inicio.jpg (1200 x 630): vista previa al compartir la página de inicio
//     en WhatsApp o Facebook. Usa la portada de recámaras, que ya lleva marca de agua.
// Uso: npm run imagenes-sitio  (volver a correrlo si cambian el logo o las portadas).
import sharp from 'sharp';

const CARBON = '#24282C';
const OCRE = '#B07A3A';
const OCRE_CLARO = '#EBD9BD';

// Casa con sofá del logotipo (mismo dibujo que src/components/LogoIcono.astro).
function casa(trazo) {
  return `
    <path d="M5 44 L60 8 L115 44" fill="none" stroke="${trazo}" stroke-width="6"/>
    <path d="M20 35 V88" stroke="${trazo}" stroke-width="6"/>
    <g fill="${trazo}">
      <rect x="53" y="24" width="6.5" height="6.5"/><rect x="61" y="24" width="6.5" height="6.5"/>
      <rect x="53" y="32" width="6.5" height="6.5"/><rect x="61" y="32" width="6.5" height="6.5"/>
    </g>
    <g fill="${OCRE}">
      <rect x="34" y="48" width="56" height="22" rx="6"/>
      <rect x="26" y="58" width="14" height="24" rx="6"/>
      <rect x="84" y="58" width="14" height="24" rx="6"/>
      <rect x="36" y="70" width="52" height="12" rx="2"/>
      <rect x="33" y="82" width="4" height="6"/><rect x="87" y="82" width="4" height="6"/>
    </g>
    <path d="M62 50 V68 M38 70 H86" stroke="#fff" stroke-width="2"/>`;
}

// Ícono cuadrado: casa centrada sobre fondo claro, con margen para los recortes redondos.
function iconoSvg() {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
    <rect width="160" height="160" fill="#FBF7F0"/>
    <g transform="translate(20 28)">${casa(CARBON)}</g>
  </svg>`);
}

async function iconos() {
  for (const [archivo, lado] of [['apple-touch-icon.png', 180], ['icono-192.png', 192], ['icono-512.png', 512]]) {
    await sharp(iconoSvg()).resize(lado, lado).png().toFile(`public/${archivo}`);
    console.log(`public/${archivo}`);
  }
}

async function ogInicio() {
  const ANCHO = 1200, ALTO = 630, PANEL = 540;
  // Solo portadas con foto real (las de comedores y cocinas aún son dibujos provisionales).
  // Se recorta desde abajo para conservar la marca de agua.
  const columnas = ['recamaras'];
  const anchoFoto = Math.floor((ANCHO - PANEL) / columnas.length);

  const fotos = await Promise.all(columnas.map(async (n, i) => ({
    input: await sharp(`public/img/portadas/${n}.webp`).resize(anchoFoto, ALTO, { fit: 'cover', position: 'bottom' }).toBuffer(),
    left: PANEL + i * anchoFoto,
    top: 0,
  })));

  const panel = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${PANEL}" height="${ALTO}">
    <rect width="${PANEL}" height="${ALTO}" fill="${CARBON}"/>
    <g transform="translate(60 110) scale(1.6)">${casa('#fff')}</g>
    <text x="60" y="330" font-family="DejaVu Sans, sans-serif" font-size="30" letter-spacing="10" fill="#fff">MUEBLES</text>
    <text x="56" y="400" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="72" fill="#fff">GARCÍA</text>
    <rect x="60" y="440" width="80" height="5" fill="${OCRE}"/>
    <text x="60" y="488" font-family="DejaVu Sans, sans-serif" font-size="26" fill="${OCRE_CLARO}">Salas, recámaras, comedores</text>
    <text x="60" y="524" font-family="DejaVu Sans, sans-serif" font-size="26" fill="${OCRE_CLARO}">y cocinas</text>
    <text x="60" y="574" font-family="DejaVu Sans, sans-serif" font-size="26" fill="${OCRE_CLARO}">Ecatepec, Edo. Méx.</text>
  </svg>`);

  await sharp({ create: { width: ANCHO, height: ALTO, channels: 3, background: CARBON } })
    .composite([{ input: panel, left: 0, top: 0 }, ...fotos])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile('public/img/og-inicio.jpg');
  console.log('public/img/og-inicio.jpg');
}

await iconos();
await ogInicio();
