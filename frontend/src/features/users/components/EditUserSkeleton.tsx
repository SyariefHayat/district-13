import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function EditUserSkeleton() {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <Card className="border-border shadow-xs">
          <CardHeader className="space-y-2 pb-3">
            <Skeleton className="h-5 w-36 rounded-md" />
            <Skeleton className="h-4 w-48 rounded" />
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Skeleton className="h-4 w-40 rounded" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-36 rounded" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-32 rounded" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="space-y-3 rounded-xl border p-4">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-10 w-full rounded" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl border p-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-3 w-64 max-w-full rounded" />
              </div>
              <Skeleton className="h-5 w-9 rounded-full" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 lg:col-span-4">
        <Card className="border-border shadow-xs">
          <CardHeader className="space-y-2 pb-3">
            <Skeleton className="h-5 w-32 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-4 w-full rounded" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
