import { useEffect } from 'react'
import { useDemoContent } from '@/mocks/useDemoContent'
import { useProduct } from '../../api/useProduct'
import { ProductError, ProductPageSkeleton } from './ProductPageStates'
import { ProductView } from './ProductView'

export function ProductPage({ slug }: { slug: string }) {
  const { data: product, error, isPending, refetch } = useProduct(slug)
  // Starts loading the demo sections (when enabled) in parallel with the product.
  useDemoContent()

  useEffect(() => {
    if (product) document.title = `${product.name} | Product Details`
  }, [product])

  if (isPending) {
    return (
      <div className="page-container mt-5.75 lg:mt-7.5">
        <ProductPageSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-container">
        <ProductError error={error} onRetry={() => void refetch()} />
      </div>
    )
  }

  return <ProductView key={product.id} product={product} />
}
