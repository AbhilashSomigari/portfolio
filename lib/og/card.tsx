import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

const FONT_DIR = join(process.cwd(), 'node_modules/@fontsource/inter-tight/files')
const font = (weight: 500 | 600) => readFile(join(FONT_DIR, `inter-tight-latin-${weight}-normal.woff`))

/** Shared Open Graph card in the site's look, rendered at build time. */
export async function ogCard({ eyebrow, title, subtitle, footer }: { eyebrow: string; title: string; subtitle: string; footer: string }) {
  const [medium, semibold] = await Promise.all([font(500), font(600)])
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#0a0a0a',
          color: '#f4f4f5',
          fontFamily: 'Inter Tight',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, color: '#9393f3', fontWeight: 500 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#f4f4f5',
              color: '#0a0a0a',
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            AS
          </div>
          {eyebrow}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 92, lineHeight: 1, letterSpacing: -4, fontWeight: 600 }}>{title}</div>
          <div style={{ marginTop: 28, fontSize: 34, lineHeight: 1.3, color: '#a1a1aa', maxWidth: 1000, fontWeight: 500 }}>{subtitle}</div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid #232326',
            paddingTop: 28,
            fontSize: 24,
            color: '#8b8b94',
            fontWeight: 500,
          }}
        >
          <span>{footer}</span>
          <span style={{ color: '#f4f4f5' }}>Abhilash Reddy Somigari</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Inter Tight', data: medium, weight: 500, style: 'normal' },
        { name: 'Inter Tight', data: semibold, weight: 600, style: 'normal' },
      ],
    },
  )
}
