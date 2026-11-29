// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { unified } from '@astrojs/markdown-remark';
import { macros } from './src/lib/katex-macros.mjs';

// En GitHub Actions se inyectan SITE y BASE_PATH (ver .github/workflows/deploy.yml).
const site = process.env.SITE || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { macros: { ...macros }, strict: 'ignore', trust: false }]],
    }),
  },
  integrations: [
    starlight({
      title: 'Física III · Guía interactiva',
      description: 'Curso interactivo de Física III (ENP-UNAM, clave 1401): satélites y generación de energía eléctrica, con simulaciones y cada paso explicado.',
      defaultLocale: 'root',
      locales: { root: { label: 'Español', lang: 'es' } },
      customCss: ['katex/dist/katex.min.css', './src/styles/custom.css'],
      lastUpdated: false,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      sidebar: [
        { label: 'Inicio', link: '/' },
        { label: 'Cómo usar esta guía', link: '/como-usar/' },
        {
          label: 'Unidad 0 · Caja de herramientas',
          items: [
            { label: 'Panorama de la unidad', link: '/unidad-0/' },
            { label: '0.1 Notación científica', link: '/unidad-0/0-1-notacion-cientifica/' },
            { label: '0.2 Conversión de unidades', link: '/unidad-0/0-2-conversion-unidades/' },
            { label: '0.3 Despejes', link: '/unidad-0/0-3-despejes/' },
            { label: '0.4 Fracciones', link: '/unidad-0/0-4-fracciones/' },
            { label: '0.5 Potencias y raíces', link: '/unidad-0/0-5-potencias-raices/' },
            { label: '0.6 Proporcionalidad', link: '/unidad-0/0-6-proporcionalidad/' },
            { label: '0.7 Ángulos y trigonometría', link: '/unidad-0/0-7-angulos-trigonometria/' },
            { label: '0.8 Vectores y DCL', link: '/unidad-0/0-8-vectores/' },
            { label: '0.9 Gráficas y linealización', link: '/unidad-0/0-9-graficas-linealizacion/' },
            { label: '0.10 Análisis dimensional', link: '/unidad-0/0-10-analisis-dimensional/' },
          ],
        },
        {
          label: 'Unidad 1 · Movimiento de satélites',
          items: [
            { label: 'Panorama de la unidad', link: '/unidad-1/' },
            { label: '1.2 Movimiento circular uniforme', link: '/unidad-1/1-2-mcu/' },
          ],
        },
        {
          label: 'Unidad 2 · Generación de energía eléctrica',
          items: [{ label: 'Panorama de la unidad', link: '/unidad-2/' }],
        },
        {
          label: 'Para el asesor',
          items: [{ label: 'Guía del asesor', link: '/asesor/' }],
        },
      ],
    }),
  ],
});
