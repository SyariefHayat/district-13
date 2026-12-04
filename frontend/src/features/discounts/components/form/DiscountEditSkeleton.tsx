import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Loading skeleton matching the discount editor's two-column layout. */
export function DiscountEditSkeleton() {
  return (
    <div className="w-full max-w-310 space-y-6" aria-label="Memuat data diskon">
      <div className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="h-7 w-36 rounded-md md:w-48" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-9 w-16 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Card className="border-border shadow-xs">
            <CardHeader>
              <Skeleton className="h-5 w-32 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-5">
              {[1, 2].map((item) => (
                <div key={item} className="space-y-2">
                  <Skeleton className="h-4 w-32 rounded" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                  <Skeleton className="h-3 w-3/4 rounded" />
                </div>
              ))}
              <div className="space-y-2">
                <Skeleton className="h-4 w-40 rounded" />
                <Skeleton className="h-24 w-full rounded-lg" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-xs">
            <CardHeader>
              <Skeleton className="h-5 w-44 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24 rounded" />
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-10 w-full rounded-lg" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-10 w-full rounded-lg" />
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map((item) => (
                    <Skeleton key={item} className="h-6 w-14 rounded-md" />
                  ))}
                </div>
              </div>
              <div className="space-y-2 border-t border-border pt-4">
                <Skeleton className="h-4 w-44 rounded" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
              <Skeleton className="h-32 w-full rounded-xl" />
            </CardContent>
          </Card>

          <Card className="border-border shadow-xs">
            <CardHeader>
              <Skeleton className="h-5 w-48 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-20 w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Card className="border-border shadow-xs">
            <CardHeader>
              <Skeleton className="h-5 w-28 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-4 w-full rounded" />
            </CardContent>
          </Card>

          <Card className="border-border shadow-xs">
            <CardHeader>
              <Skeleton className="h-5 w-40 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </CardContent>
          </Card>

          <Card className="border-border shadow-xs">
            <CardHeader>
              <Skeleton className="h-5 w-32 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-4">
              {[1, 2].map((item) => (
                <div key={item} className="space-y-2">
                  <Skeleton className="h-4 w-32 rounded" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border shadow-xs">
            <CardHeader>
              <Skeleton className="h-5 w-40 rounded-md" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-52 w-full rounded-xl" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
