import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ProductImage } from '@/features/product/model/types'
import { ImageCrossfade } from '../ImageCrossfade'

const images: ProductImage[] = Array.from({ length: 6 }, (_, index) => ({
  src: `https://cdn.test/${index}.jpg`,
  alt: `Photo ${index}`,
}))

const loaded = (container: HTMLElement) =>
  [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'))

describe('ImageCrossfade', () => {
  it('loads only the active photo and its neighbours up front', () => {
    const { container } = render(<ImageCrossfade images={images} activeIndex={0} />)
    expect(loaded(container)).toEqual([
      'https://cdn.test/0.jpg',
      'https://cdn.test/1.jpg',
      'https://cdn.test/5.jpg',
    ])
  })

  it('loads more as the shopper moves, and keeps what was already loaded', () => {
    const { container, rerender } = render(<ImageCrossfade images={images} activeIndex={0} />)
    rerender(<ImageCrossfade images={images} activeIndex={3} />)
    expect(loaded(container)).toHaveLength(6) // 0,1,5 kept + 2,3,4
    rerender(<ImageCrossfade images={images} activeIndex={0} />)
    expect(loaded(container)).toHaveLength(6)
  })

  it('gives only the visible photo its alt text', () => {
    const { container } = render(<ImageCrossfade images={images} activeIndex={1} withAlt />)
    const withAlt = [...container.querySelectorAll('img')].filter((img) => img.alt)
    expect(withAlt.map((img) => img.alt)).toEqual(['Photo 1'])
  })
})
