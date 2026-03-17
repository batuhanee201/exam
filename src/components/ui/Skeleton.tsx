import { cn } from '../../lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse', className)}
      style={{ background: '#1e1e42' }}
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="p-4 flex flex-col gap-3" style={{ background: '#0a0a1a', border: '1px solid #1e1e42' }}>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <div className="flex justify-between items-center">
        <Skeleton className="h-3 w-24" />
        <div className="flex gap-2">
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-7 w-12" />
        </div>
      </div>
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
    </div>
  )
}
