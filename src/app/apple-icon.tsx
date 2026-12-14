import { ImageResponse } from 'next/og'

import { BrandMark } from '@/components/brand-mark'

const size = { width: 180, height: 180 }
const contentType = 'image/png'

// sem cantos arredondados: o iOS aplica a máscara dele
const AppleIcon = () => {
  return new ImageResponse(<BrandMark size={size.width} />, size)
}

export { AppleIcon as default, contentType, size }
