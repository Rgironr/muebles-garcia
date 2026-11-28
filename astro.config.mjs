import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dominio definitivo: sirve para Open Graph, la dirección canónica y el mapa del sitio.
export default defineConfig({
  site: 'https://mueblesgarcia.com.mx',
  integrations: [sitemap()],
});
