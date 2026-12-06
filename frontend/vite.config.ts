import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Absolute site URL for canonical + Open Graph tags (social previews need absolute URLs).
 * Priority: VITE_SITE_URL (e.g. https://venz13.is-a.dev) → Vercel production domain → empty (relative).
 */
function siteUrlPlugin(siteUrl: string): Plugin {
  return {
    name: 'site-url',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const vercelUrl = env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : ''
  const siteUrl = (env.VITE_SITE_URL || vercelUrl).replace(/\/$/, '')

  return {
    plugins: [react(), siteUrlPlugin(siteUrl)],
  }
})
