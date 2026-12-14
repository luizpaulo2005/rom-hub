import { ImageResponse } from 'next/og'

import { BrandMark } from '@/components/brand-mark'

const size = { width: 32, height: 32 }
const contentType = 'image/png'

const Icon = () => {
  return new ImageResponse(<BrandMark size={size.width} rounded />, size)
}

export { contentType, Icon as default, size }
