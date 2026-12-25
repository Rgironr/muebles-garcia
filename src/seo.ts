// Datos estructurados (JSON-LD, schema.org) para que Google entienda qué es cada página:
// la tienda (inicio), cada producto (precio y disponibilidad) y las migas de pan.
// Se validan en https://search.google.com/test/rich-results
import type { CollectionEntry } from 'astro:content';
import { NEGOCIO, CATEGORIAS } from './config';

const SITIO = 'https://mueblesgarcia.com.mx';
const ID_TIENDA = `${SITIO}/#tienda`;

const absoluta = (ruta: string) => new URL(ruta, SITIO).href;

// La tienda física. Va en la página de inicio; los productos la citan como vendedor.
export function tiendaLd() {
  const { lat, lng } = NEGOCIO.ubicacion;
  return {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    '@id': ID_TIENDA,
    name: NEGOCIO.nombre,
    slogan: NEGOCIO.lema,
    url: `${SITIO}/`,
    logo: absoluta('/icono-512.png'),
    image: absoluta('/img/og-inicio.jpg'),
    telephone: `+52 ${NEGOCIO.whatsappVisible}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: NEGOCIO.direccionSeo.calle,
      addressLocality: NEGOCIO.direccionSeo.municipio,
      addressRegion: NEGOCIO.direccionSeo.estado,
      addressCountry: 'MX',
    },
    geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng },
    hasMap: NEGOCIO.perfilGoogle,
    sameAs: [NEGOCIO.perfilGoogle],
    openingHoursSpecification: NEGOCIO.horarioSeo.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.dias,
      opens: h.abre,
      closes: h.cierra,
    })),
    currenciesAccepted: 'MXN',
    paymentAccepted: 'Efectivo, tarjeta',
  };
}

export function migasLd(pasos: { nombre: string; ruta: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: pasos.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.nombre,
      item: absoluta(p.ruta),
    })),
  };
}

// Producto con su oferta. Sin precio no se marca como Product: Google lo exige para mostrarlo.
export function productoLd(producto: CollectionEntry<'productos'>, fotos: string[], descripcion: string) {
  const p = producto.data;
  if (!p.precio) return null;
  const ruta = `/${p.categoria}/${p.codigo.toLowerCase()}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nombre,
    sku: p.codigo,
    category: CATEGORIAS[p.categoria].nombre,
    description: descripcion,
    image: fotos.map(absoluta),
    ...(p.colores.length > 0 && { color: p.colores.join(', ') }),
    ...(p.material && { material: p.material }),
    offers: {
      '@type': 'Offer',
      url: absoluta(ruta),
      price: p.precio,
      priceCurrency: 'MXN',
      availability: p.disponible ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': ID_TIENDA },
    },
  };
}

// Descripción para Google y para la vista previa al compartir. Si la ficha no trae una
// descripción redactada de buen tamaño, se arma con los datos del producto.
export function descripcionProducto(producto: CollectionEntry<'productos'>, precioTexto: string) {
  const p = producto.data;
  const propia = p.descripcion?.trim();
  if (propia && propia.length >= 60) return propia;
  const partes = [`${p.nombre}${p.precio ? ` a ${precioTexto}` : ''} en ${NEGOCIO.nombre}, ${NEGOCIO.ciudad}.`];
  if (p.colores.length > 0) partes.push(`${p.colores.length > 1 ? 'Colores' : 'Color'}: ${lista(p.colores)}.`);
  if (p.medidas) partes.push(`Medidas: ${p.medidas}.`);
  partes.push(p.disponible ? 'Pídelo por WhatsApp o visítanos en tienda.' : 'Pregunta por WhatsApp cuándo vuelve a llegar.');
  return partes.join(' ');
}

function lista(cosas: readonly string[]) {
  return cosas.length > 1 ? `${cosas.slice(0, -1).join(', ')} y ${cosas.at(-1)}` : cosas[0];
}
