import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Abhilash Reddy Somigari',
    short_name: 'A. Somigari',
    description: 'AI/ML engineer: agentic systems, LLM evaluation and applied ML research.',
    start_url: '/',
    display: 'browser',
    background_color: '#0a0a0b',
    theme_color: '#0a0a0b',
    icons: [
      { src: '/icon.png', sizes: '180x180', type: 'image/png' },
    ],
  }
}
