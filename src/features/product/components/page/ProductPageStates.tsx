import { AlertIcon, RetryIcon } from '@/shared/ui/icons'
import { ApiError } from '@/shared/api/http'
import { Button } from '@/shared/ui/Button'
import { Skeleton } from '@/shared/ui/Skeleton'

/** Mirrors the real layout so nothing jumps when data arrives (no CLS). */
export function ProductPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading product"
      className="flex flex-col gap-14 md:flex-row md:gap-8 lg:justify-between lg:gap-10"
    >
      <div className="flex w-full flex-col gap-5 md:w-[46%] lg:max-w-136.25 lg:gap-6">
        <div className="flex gap-3 lg:gap-8.75">
          <Skeleton className="aspect-458/610 flex-1 rounded-lg" />
          <div className="flex w-11 flex-col gap-5 lg:w-13">
            <Skeleton className="size-11 lg:size-13" />
            <Skeleton className="size-11 lg:size-13" />
          </div>
        </div>
        <div className="grid grid-cols-5 gap-[14.7px] lg:w-[calc(100%-87px)] lg:gap-5">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="aspect-76/100 rounded-lg" />
          ))}
        </div>
      </div>
      <div className="flex w-full flex-col gap-5 lg:max-w-130">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-6 h-24 w-full" />
        <Skeleton className="mt-6 h-10 w-80" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="mt-8 h-14.5 w-full" />
      </div>
    </div>
  )
}

export function ProductError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const notFound = error instanceof ApiError && error.isNotFound
  const message = notFound
    ? "We couldn't find this product. It may have been removed."
    : error instanceof ApiError
      ? error.message
      : 'Something went wrong while loading this product.'

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center"
    >
      <AlertIcon aria-hidden className="size-10 text-danger" strokeWidth={1.5} />
      <h1 className="text-2xl font-semibold text-ink">
        {notFound ? 'Product not found' : "Couldn't load the product"}
      </h1>
      <p className="text-subtle">{message}</p>
      {!notFound && (
        <Button onClick={onRetry} className="mt-2">
          <RetryIcon className="size-4" aria-hidden /> Try again
        </Button>
      )}
    </div>
  )
}
