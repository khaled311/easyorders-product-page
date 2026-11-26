import { formatMoney } from '@/shared/lib/format'
import type { ResolvedPrice } from '../../model/types'

export function ProductPrice({ price }: { price: ResolvedPrice }) {
  return (
    <div className="flex items-center gap-4 whitespace-nowrap" data-testid="product-price">
      {price.compareAt !== null && (
        <span className="text-sm leading-[1.2] font-medium text-subtle line-through decoration-from-font lg:text-lg">
          <span className="sr-only">Original price: </span>
          {formatMoney(price.compareAt)}
        </span>
      )}
      <span className="text-xl leading-[1.2] font-semibold text-ink lg:text-[28px]">
        {price.compareAt !== null && <span className="sr-only">Sale price: </span>}
        {price.isFrom && 'From '}
        {formatMoney(price.current)}
      </span>
    </div>
  )
}
