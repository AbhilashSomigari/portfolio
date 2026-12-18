import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

/** Shared typographic Open Graph card, rendered at build time. */
export function ogCard({ eyebrow, title, subtitle, footer }: { eyebrow: string; title: string; subtitle: string; footer: string }) {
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
          background: '#0a0a0b',
          color: '#f2f1ec',
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, color: '#8c8b86', letterSpacing: 2 }}>
          <div style={{ width: 12, height: 12, borderRadius: 999, background: '#5eead4' }} />
          {eyebrow.toUpperCase()}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 88, lineHeight: 1.02, letterSpacing: -2, fontWeight: 600 }}>{title}</div>
          <div style={{ marginTop: 28, fontSize: 32, lineHeight: 1.35, color: '#a3a29c', maxWidth: 980 }}>{subtitle}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, color: '#8c8b86' }}>
          <span>{footer}</span>
          <span style={{ color: '#5eead4' }}>Abhilash Reddy Somigari</span>
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
