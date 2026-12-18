import { IBM_Plex_Mono, Inter_Tight } from 'next/font/google'

/** The site's one typeface: display, body and labels. */
export const interTight = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' })

/** Only for the EvalForge terminal (applied where it renders, so other pages don't preload it). */
export const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
  preload: false,
})
