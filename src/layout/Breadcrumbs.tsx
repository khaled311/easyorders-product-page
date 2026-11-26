import { BreadcrumbArrowIcon } from '@/shared/ui/icons'
import { Fragment } from 'react'

export interface Crumb {
  label: string
  href?: string
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="lg:min-h-7">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-0.75 text-[13px] leading-[1.6] font-medium text-mute lg:gap-y-1 lg:text-base">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <Fragment key={`${item.label}-${index}`}>
              <li className={isLast ? 'text-sm/[1.6] text-ink-soft lg:text-base/[1.6]' : undefined}>
                {isLast || !item.href ? (
                  <span aria-current={isLast ? 'page' : undefined}>{item.label}</span>
                ) : (
                  <a href={item.href} className="transition-colors hover:text-ink">
                    {item.label}
                  </a>
                )}
              </li>
              {!isLast && (
                <li aria-hidden className="flex items-center text-[#818b9c]">
                  <BreadcrumbArrowIcon />
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
