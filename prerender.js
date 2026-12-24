import { readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { build } from 'vite'

// Runs at the end of `vite build`. Writes the public pages as HTML, so search engines and
// link previews get the content without running JavaScript, plus the sitemap and robots.txt.
export default function prerender() {
  let config
  return {
    name: 'hostellog-prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    // Not closeBundle: that also runs after a failed build, and would hide its error
    async writeBundle() {
      const out = path.resolve(config.root, config.build.outDir)
      const temp = path.resolve(config.root, 'node_modules/.hostellog-prerender')
      try {
        await build({
          root: config.root,
          configFile: false,
          publicDir: false,
          logLevel: 'warn',
          plugins: [react()],
          build: { ssr: 'src/prerender.jsx', outDir: temp, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'entry.mjs' } } }
        })
        const site = await import(`${pathToFileURL(path.join(temp, 'entry.mjs')).href}?t=${Date.now()}`)
        const template = await readFile(path.join(out, 'index.html'), 'utf8')
        const page = (head, body) => {
          const html = template
            .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => head)
            .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
          if (!html.includes(head) || !html.includes(`<div id="root">${body}</div>`)) throw new Error('index.html has lost its seo or root placeholder')
          return html
        }
        const write = (name, text) => writeFile(path.join(out, name), text)

        for (const route of Object.keys(site.PUBLIC_PAGES)) {
          await write(route === '/' ? 'index.html' : `${route.slice(1)}.html`, page(site.publicHead(route), site.render(route)))
        }
        // The empty page behind every dashboard address. See public/_redirects
        await write('app.html', page(site.hiddenHead('hostelLog'), ''))
        await write('404.html', page(site.hiddenHead(site.NOT_FOUND_TITLE), site.render('/404')))
        await write('sitemap.xml', site.sitemap())
        await write('robots.txt', site.robots())
      } finally {
        await rm(temp, { recursive: true, force: true })
      }
    }
  }
}
