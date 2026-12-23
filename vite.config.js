import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Shareable address carries the agency name: /pearltax-automation/
// The single-file build still opens directly from dist/index.html (double-click)
// because every script, style, font and illustration is inlined.
const APP_BASE = '/pearltax-automation/'

// The preview server's own root links (/ and /index.html) redirect to the
// branded address, so whatever link is opened or shared lands on
// http://localhost:4173/pearltax-automation/ with the agency name in it.
function brandedPreviewRedirect() {
  return {
    name: 'pearltax-branded-preview-redirect',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url || '/'
        const qIndex = url.indexOf('?')
        const path = qIndex >= 0 ? url.slice(0, qIndex) : url
        const search = qIndex >= 0 ? url.slice(qIndex) : ''
        if (path === '/' || path === '/index.html') {
          res.statusCode = 302
          res.setHeader('Location', `${APP_BASE}${search}`)
          res.end()
          return
        }
        if (path === APP_BASE.slice(0, -1)) {
          res.statusCode = 301
          res.setHeader('Location', `${APP_BASE}${search}`)
          res.end()
          return
        }
        next()
      })
    },
  }
}

// After a build, also place a copy of index.html in dist/pearltax-automation/
// so the branded address (with the agency name in the path) resolves on any
// static host that serves the dist folder, not only on the preview server.
function brandedStaticCopy() {
  let outDir = ''
  return {
    name: 'pearltax-branded-static-copy',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const src = resolve(outDir, 'index.html')
      if (!existsSync(src)) return
      const dir = resolve(outDir, APP_BASE.replace(/^\/|\/$/g, ''))
      mkdirSync(dir, { recursive: true })
      copyFileSync(src, resolve(dir, 'index.html'))
    },
  }
}

export default defineConfig({
  base: APP_BASE,
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile(),
    brandedPreviewRedirect(),
    brandedStaticCopy(),
  ],
})
