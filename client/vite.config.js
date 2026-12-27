import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { theme } from './src/content.js'

// Vercel fills in the second one with your own domain once it is connected.
const host = process.env.SITE_HOST || process.env.VERCEL_PROJECT_PRODUCTION_URL
const site = host && `https://${host}`

/** Adds what search engines and link previews need, and the 404 page, which is the same shell. */
const publish = {
  name: 'publish',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      const head = (tag, attrs) => ({ tag, attrs, injectTo: 'head' })
      const tags = site
        ? [head('meta', { property: 'og:image', content: `${site}/og.jpg` }), head('meta', { name: 'twitter:card', content: 'summary_large_image' })]
        : []
      // Fetch the design together with the start file rather than after it, which saves slow phones a round trip.
      const design = Object.values(bundle).find((f) => f.facadeModuleId?.endsWith(`/themes/${theme}/index.jsx`))
      for (const f of [design.fileName, ...design.imports]) if (!html.includes(f)) tags.push(head('link', { rel: 'modulepreload', crossorigin: true, href: `/${f}` }))
      for (const f of design.viteMetadata.importedCss) tags.push(head('link', { rel: 'preload', as: 'style', crossorigin: true, href: `/${f}` }))
      return tags
    },
  },
  generateBundle: {
    order: 'post',
    handler(options, bundle) {
      const file = (fileName, source) => this.emitFile({ type: 'asset', fileName, source })
      file('404.html', String(bundle['index.html'].source).replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'))
      file('robots.txt', `User-agent: *\nDisallow: /api/\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
      if (!site) return
      const urls = ['/', '/works', '/resume', '/code'].map((path) => `  <url><loc>${site}${path}</loc></url>`).join('\n')
      file('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
    },
  },
}

export default defineConfig({
  // Phones from about 2021 on.
  build: { target: ['chrome90', 'edge90', 'firefox90', 'safari15'] },
  plugins: [react(), publish],
  server: { proxy: { '/api': 'http://localhost:5080' } },
})
