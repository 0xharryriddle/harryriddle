import { ImageResponse } from 'next/og'

export function GET(request: Request) {
  const url = new URL(request.url)
  const title = url.searchParams.get('title') || 'Nguyen Thai Cong'

  return new ImageResponse(
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#0B1018',
        color: '#EFECE4',
        padding: '72px 80px',
        border: '1px solid rgba(239, 236, 228, 0.21)',
      }}
    >
      {/* Top calibration bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(155, 174, 200, 0.2)',
          paddingBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '6px',
              height: '22px',
              backgroundColor: '#D4AF6A',
            }}
          />
          <span
            style={{
              fontSize: '20px',
              fontFamily: 'monospace',
              color: '#B8C1CE',
              letterSpacing: '0.03em',
            }}
          >
            Nguyen Thai Cong · 0xharryriddle.dev
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '6px 14px',
            border: '1px solid rgba(212, 175, 106, 0.45)',
            fontSize: '18px',
            fontFamily: 'monospace',
            color: '#EFECE4',
          }}
        >
          N·T·C
        </div>
      </div>

      {/* Main title */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          maxWidth: '960px',
        }}
      >
        <div
          style={{
            width: '72px',
            height: '4px',
            backgroundColor: '#D4AF6A',
          }}
        />
        <h1
          style={{
            fontSize: title.length > 64 ? '50px' : '62px',
            fontWeight: 500,
            color: '#EFECE4',
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
            margin: 0,
            fontFamily: 'Georgia, serif',
          }}
        >
          {title}
        </h1>
      </div>

      {/* Footer note */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid rgba(155, 174, 200, 0.2)',
          paddingTop: '20px',
          fontSize: '18px',
          fontFamily: 'monospace',
          color: '#8290A3',
        }}
      >
        <span>10.78°N 106.70°E · AI Agents · Quantitative Systems · Formal Proofs</span>
        <span style={{ color: '#72A6DB' }}>Dual-Edition Portfolio · Builder & Academic</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
    },
  )
}
