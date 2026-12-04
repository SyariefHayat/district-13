import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function EditPaymentSkeleton() {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <Card className="border-border shadow-xs">
          <CardHeader className="space-y-2 pb-3">
            <Skeleton className="h-5 w-56 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-4 w-40 rounded" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border shadow-xs">
          <CardHeader className="space-y-2 pb-3">
            <Skeleton className="h-5 w-52 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[1, 2].map((item) => (
                <div key={item} className="space-y-2">
                  <Skeleton className="h-4 w-36 rounded" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-48 rounded" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <div className="flex gap-2 pt-1">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-7 w-24 rounded-md" />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-xs">
          <CardHeader className="space-y-2 pb-3">
            <Skeleton className="h-5 w-36 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-4 w-48 rounded" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 lg:col-span-4">
        {[1, 2, 3].map((item) => (
          <Card key={item} className="border-border shadow-xs">
            <CardHeader className="space-y-2 pb-3">
              <Skeleton className="h-5 w-40 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-24 w-full rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
