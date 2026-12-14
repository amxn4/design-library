"use client";

import { ArrowRightIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { blogs } from "@/components/ui/blog-section-1-utils/blog-section-1-data";

export function BlogSection1() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {blogs.map((blog) => (
          <Card key={blog.id} className="overflow-hidden py-0">
            <CardContent className="px-0">
              <div className="aspect-video">
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="size-full object-cover dark:opacity-90 dark:brightness-[0.95] dark:invert"
                />
              </div>
              <div className="flex flex-col gap-3 p-6">
                <p className="text-muted-foreground text-xs tracking-widest uppercase">
                  {blog.category}
                </p>
                <h3 className="text-xl font-bold">{blog.title}</h3>
                <p className="text-muted-foreground">{blog.description}</p>
                <a
                  href="/"
                  onClick={(e) => e.preventDefault()}
                  className="inline-flex items-center gap-2 hover:text-inherit hover:underline"
                >
                  Learn More
                  <ArrowRightIcon className="size-4" />
                </a>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default BlogSection1;
