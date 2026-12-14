"use client";

import * as React from "react";
import { RefreshCw, ShoppingBag } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonProductReload() {
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4">
      <Card
        aria-busy={loading}
        className="w-full pt-0 **:data-[slot=skeleton]:motion-reduce:animate-none"
      >
        {loading ? (
          <>
            <span className="sr-only">Loading product...</span>
            <Skeleton className="aspect-4/3 w-full rounded-none" />
            <CardHeader>
              <Skeleton className="my-0.75 h-4 w-4/5" />
              <Skeleton className="my-0.75 h-3.5 w-3/5" />
            </CardHeader>
            <CardContent>
              <Skeleton className="my-1 h-5 w-24" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-8 w-full rounded-lg" />
            </CardFooter>
          </>
        ) : (
          <>
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=640&h=480&fit=crop"
              alt="Wireless over-ear headphones"
              width={640}
              height={480}
              className="aspect-4/3 w-full object-cover"
            />
            <CardHeader>
              <CardTitle>Studio Wireless Headphones</CardTitle>
              <CardDescription>Noise cancelling, 30 hour battery</CardDescription>
            </CardHeader>
            <CardContent className="flex items-baseline gap-2">
              <span className="text-lg font-semibold">$249</span>
              <span className="text-muted-foreground line-through">$299</span>
            </CardContent>
            <CardFooter>
              <Button className="w-full">
                <ShoppingBag />
                Add to cart
              </Button>
            </CardFooter>
          </>
        )}
      </Card>
      <Button
        variant="outline"
        size="sm"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        <RefreshCw
          className={cn(loading && "animate-spin motion-reduce:animate-none")}
        />
        Reload product
      </Button>
    </div>
  );
}
