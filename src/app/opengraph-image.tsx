import { ImageResponse } from 'next/og'

import { brandColors, site } from '@/lib/site'

const alt = `${site.name}: ${site.description}`
const size = { width: 1200, height: 630 }
const contentType = 'image/png'

const OpengraphImage = () => {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 24,
        padding: 96,
        background: brandColors.dark,
      }}
    >
      <div style={{ display: 'flex', fontSize: 120, fontWeight: 700 }}>
        <span style={{ color: brandColors.foreground }}>rom</span>
        <span style={{ color: brandColors.muted }}>.hub</span>
      </div>
      <div style={{ display: 'flex', fontSize: 40, color: brandColors.muted }}>
        {site.description}
      </div>
    </div>,
    size,
  )
}

export { alt, contentType, OpengraphImage as default, size }
