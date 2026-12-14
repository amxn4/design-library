import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Clock, ArrowRight } from "lucide-react";

type Post = {
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  image: string;
  author: { name: string; initials: string; avatar: string };
};

const posts: Post[] = [
  {
    title: "Designing for the first five minutes",
    excerpt:
      "Onboarding is the only part of your product every user sees. We rebuilt ours around a single question: what is the smallest win we can deliver today?",
    category: "Product",
    readTime: "6 Min Read",
    date: "Jul 2, 2026",
    image:
      "https://cdn.21st.dev/assets/mirror/cb/cbc51c83223e2c97c5808eca69573aef52adcebd208aa3c42d4b13c7fb7ff2e2.jpg",
    author: {
      name: "Devon Reyes",
      initials: "DR",
      avatar: "https://cdn.21st.dev/assets/mirror/3b/3b0a3ee40a55d8217002ce43ee42ad7f55fff9d0f8d571cd699a260387638025.jpg",
    },
  },
  {
    title: "The case for boring infrastructure",
    excerpt:
      "Every exciting outage starts with an exciting technology choice. Here is why our platform team keeps reaching for the least novel option on the table.",
    category: "Engineering",
    readTime: "9 Min Read",
    date: "Jun 24, 2026",
    image:
      "https://cdn.21st.dev/assets/mirror/c2/c27934d5e62ffe81b13274c17463c05230569c94118aed5150bbb4cac3371eb2.jpg",
    author: {
      name: "Priya Nair",
      initials: "PN",
      avatar: "https://cdn.21st.dev/assets/mirror/51/513243ddb336cac94373daed86b5708fbe8204f747df84d619f1c93807e564fe.jpg",
    },
  },
  {
    title: "How we price without a sales team",
    excerpt:
      "Self-serve pricing sounds simple until you write the page. A look at the experiments, the mistakes, and the framework we landed on.",
    category: "Growth",
    readTime: "5 Min Read",
    date: "Jun 15, 2026",
    image:
      "https://cdn.21st.dev/assets/mirror/a6/a669cc2d98a255d94e46804cf199a532065ba1a97c22247ca72fb3ce30df7605.jpg",
    author: {
      name: "Sam Whitfield",
      initials: "SW",
      avatar: "https://cdn.21st.dev/assets/mirror/fa/fa94eee05ef98919bcb4a875e7828de65385578eed50c90986f6e93733888580.jpg",
    },
  },
];

function PostRow({ post }: { post: Post }) {
  return (
    <Card className="flex-row gap-0 overflow-hidden py-0 transition-colors hover:ring-foreground/25">
      <div className="aspect-[4/3] w-40 shrink-0 overflow-hidden bg-muted sm:w-52">
        <img
          src={post.image}
          alt=""
          className="size-full object-cover grayscale"
          loading="lazy"
        />
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-2 p-5">
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{post.category}</Badge>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            {post.readTime}
          </span>
        </div>
        <h3 className="font-heading text-base font-semibold tracking-tight text-balance text-foreground">
          {post.title}
        </h3>
        <p className="line-clamp-2 text-sm text-pretty text-muted-foreground">
          {post.excerpt}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <Avatar className="size-6">
            <AvatarImage
              src={post.author.avatar}
              alt={post.author.name}
              className="grayscale"
            />
            <AvatarFallback>{post.author.initials}</AvatarFallback>
          </Avatar>
          <span className="text-xs font-medium">{post.author.name}</span>
          <span className="text-xs text-muted-foreground">·</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {post.date}
          </span>
        </div>
      </div>
    </Card>
  );
}

export default function BlogBlock() {
  return (
    <section className="flex min-h-svh w-full justify-center bg-background px-6 py-16 text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-balance sm:text-3xl">
              Latest Writing
            </h2>
            <p className="mt-2 text-muted-foreground">
              Notes on building, pricing, and running the product.
            </p>
          </div>
          <Button variant="outline">
            All Posts
            <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-8 flex flex-col gap-4">
          {posts.map((post) => (
            <PostRow key={post.title} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
