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
      logo: { src: './src/assets/cognitgar-mark.png', alt: 'Cognitgar.ai' },
      favicon: '/favicon.png',
      social: [{ icon: 'linkedin', label: 'Cognitgar.ai en LinkedIn', href: 'https://www.linkedin.com/company/cognitgarai/' }],
      defaultLocale: 'root',
      locales: { root: { label: 'Español', lang: 'es' } },
      customCss: ['katex/dist/katex.min.css', './src/styles/custom.css'],
      lastUpdated: false,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      sidebar: [
        { label: 'Inicio', link: '/' },
        { label: 'Cómo usar esta guía', link: '/como-usar/' },
        { label: 'Diagnóstico inicial', link: '/diagnostico/' },
        { label: 'Formulario imprimible', link: '/formulario/' },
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
            { label: '1.1 Sistemas de referencia', link: '/unidad-1/1-1-sistemas-referencia/' },
            { label: '1.2 Movimiento circular uniforme', link: '/unidad-1/1-2-mcu/' },
            { label: '1.3 Leyes de Kepler', link: '/unidad-1/1-3-leyes-kepler/' },
            { label: '1.4 Leyes de Newton', link: '/unidad-1/1-4-leyes-newton/' },
            { label: '1.5 Gravitación universal', link: '/unidad-1/1-5-gravitacion-universal/' },
            { label: '1.6 Energía de enlace y velocidad de escape', link: '/unidad-1/1-6-energia-enlace/' },
            { label: '1.7 Satélites naturales', link: '/unidad-1/1-7-satelites-naturales/' },
            { label: '1.8 Satélites artificiales', link: '/unidad-1/1-8-satelites-artificiales/' },
            { label: '1.9 El Sistema Solar', link: '/unidad-1/1-9-sistema-solar/' },
          ],
        },
        {
          label: 'Unidad 2 · Generación de energía eléctrica',
          items: [
            { label: 'Panorama de la unidad', link: '/unidad-2/' },
            { label: '2.0 Puente · Electricidad básica', link: '/unidad-2/2-0-puente-electricidad/' },
            { label: '2.1 Plantas generadoras y transmisión', link: '/unidad-2/2-1-plantas-transmision/' },
            { label: '2.2 Ley de Faraday e inducción electromagnética', link: '/unidad-2/2-2-ley-faraday/' },
            { label: '2.3 Calor, trabajo y conservación de la energía', link: '/unidad-2/2-3-calor-trabajo/' },
            { label: '2.4 Transformaciones de energía', link: '/unidad-2/2-4-transformaciones-energia/' },
            { label: '2.5 Máquinas y eficiencia', link: '/unidad-2/2-5-maquinas-eficiencia/' },
            { label: '2.6 Tipos de energía', link: '/unidad-2/2-6-tipos-energia/' },
            { label: '2.7 Materiales piezoeléctricos', link: '/unidad-2/2-7-piezoelectricos/' },
            { label: '2.8 Superconductores', link: '/unidad-2/2-8-superconductores/' },
            { label: '2.9 Sustentabilidad', link: '/unidad-2/2-9-sustentabilidad/' },
          ],
        },
        {
          label: 'Banco de problemas',
          items: [
            { label: 'Índice del banco', link: '/banco-problemas/' },
            { label: 'Problemas · Unidad 1', link: '/banco-problemas/unidad-1/' },
            { label: 'Problemas · Unidad 2', link: '/banco-problemas/unidad-2/' },
          ],
        },
        {
          label: 'Para el asesor',
          items: [{ label: 'Guía del asesor', link: '/asesor/' }],
        },
      ],
    }),
  ],
});
