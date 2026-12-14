import { brandColors } from '@/lib/site'

type BrandMarkProps = {
  size: number
  rounded?: boolean
}

// monograma "r." usado pelos ícones gerados com ImageResponse (só inline style)
const BrandMark = ({ size, rounded = false }: BrandMarkProps) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: brandColors.dark,
        borderRadius: rounded ? size * 0.22 : 0,
        fontSize: size * 0.7,
        fontWeight: 700,
        lineHeight: 1,
        paddingBottom: size * 0.08,
      }}
    >
      <span style={{ color: brandColors.foreground }}>r</span>
      <span style={{ color: brandColors.muted }}>.</span>
    </div>
  )
}

export { BrandMark }
