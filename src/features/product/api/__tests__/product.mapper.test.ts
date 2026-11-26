import { describe, expect, it } from 'vitest'
import fixture from '@/test/fixtures/product.json'
import { mapProduct } from '../product.mapper'
import { productDtoSchema } from '../product.schema'

const map = (data: unknown) => mapProduct(productDtoSchema.parse(data))

describe('product schema + mapper (real API payload)', () => {
  const product = map(fixture)

  it('maps core fields and normalises "0" sale prices to null', () => {
    expect(product.name).toBe('Achilles Pro - Genuine Suede X Leather Sneakers')
    expect(product.price).toBe(190)
    expect(product.salePrice).toBe(160)
    expect(product.variants.every((variant) => variant.salePrice === null)).toBe(true)
    expect(product.trackStock).toBe(false)
  })

  it('builds variations with labels and swatches', () => {
    expect(product.variations.map((v) => [v.name, v.kind, v.options.length])).toEqual([
      ['color', 'image', 3],
      ['size', 'button', 3],
    ])
    expect(product.variations[0]?.options[0]).toMatchObject({ name: 'brown', label: 'Brown' })
    expect(product.variations[0]?.options[0]?.swatch).toMatch(/^https:/)
  })

  it('indexes variant options by variation name', () => {
    expect(product.variants).toHaveLength(9)
    expect(product.variants[0]?.options).toEqual({ color: 'brown', size: '38' })
  })

  it('builds a de-duplicated gallery: thumb, images, then color photos linked to options', () => {
    expect(product.images).toHaveLength(5)
    expect(product.images.slice(2).map((image) => image.optionRef?.option)).toEqual([
      'brown',
      'black',
      'biege',
    ])
  })

  it('de-duplicates categories by name', () => {
    expect(product.categories.map((c) => c.name)).toEqual(['Mules', 'women heels', 'Moc Toe Boots'])
  })

  it('returns no reviews when the API omits them', () => {
    expect(product.reviews).toEqual([])
  })

  it('tolerates null arrays and missing optional fields', () => {
    const minimal = map({
      id: 'p',
      slug: 's',
      name: 'N',
      price: '10',
      variations: null,
      images: null,
    })
    expect(minimal).toMatchObject({
      price: 10,
      variations: [],
      variants: [],
      images: [],
      descriptionHtml: '',
    })
  })

  it('rejects payloads missing required fields', () => {
    expect(productDtoSchema.safeParse({ name: 'No id' }).success).toBe(false)
  })
})
