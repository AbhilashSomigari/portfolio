import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NextConfig } from 'next'

// The résumé is maintained by hand at public/resume.pdf. Its content hash is
// appended to every résumé link (/resume.pdf?v=<hash>), so replacing the PDF
// busts browser and CDN caches with no code change. A missing file fails the
// build instead of shipping a broken link.
const RESUME = new URL('./public/resume.pdf', import.meta.url)
if (!existsSync(RESUME)) {
  throw new Error('public/resume.pdf is missing. Add the résumé PDF before building.')
}
const resumeVersion = createHash('sha256').update(readFileSync(RESUME)).digest('hex').slice(0, 10)

const nextConfig: NextConfig = {
  // Pin the workspace root (a stray lockfile in a parent directory would
  // otherwise be picked up).
  turbopack: { root: dirname(fileURLToPath(import.meta.url)) },
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_RESUME_VERSION: resumeVersion,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [{ source: '/resume', destination: `/resume.pdf?v=${resumeVersion}`, permanent: false }]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
