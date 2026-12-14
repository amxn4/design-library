import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/blog-02-utils/button";
import { ArticleItem } from "@/components/ui/blog-02-utils/article-item";

export function Blog02() {
  return (
    <div className="max-w-screen overflow-x-clip">
      <div className="container mx-auto px-4">
        <div className="border-x border-line py-8">
          <h2 className="screen-line-top screen-line-bottom ml-4 font-heading text-3xl font-medium tracking-tight">
            Blog
          </h2>

          <p className="p-4 text-base text-balance text-muted-foreground">
            A collection of articles on development, design, ideas, and tech
            news.
          </p>

          <div className="screen-line-top relative py-4">
            <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 gap-4 max-sm:hidden sm:grid-cols-2 md:grid-cols-3">
              <div className="border-r border-line" />
              <div className="border-l border-line md:border-x" />
              <div className="border-l border-line max-md:hidden" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {articles.map((article) => (
                <ArticleItem
                  key={article.id}
                  url="#"
                  title={article.title}
                  coverUrl={article.coverUrl}
                  createdAt={article.createdAt}
                />
              ))}
            </div>
          </div>

          <div className="screen-line-top screen-line-bottom flex justify-center py-2">
            <Button
              className="gap-2 pr-2.5 pl-3"
              nativeButton={false}
              render={<a href="#" />}
            >
              View All
              <ArrowRightIcon />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

type Article = {
  id: string;
  title: string;
  coverUrl: string;
  createdAt: string;
};

const articles: Article[] = [
  {
    id: "1",
    title:
      "Apple unveils iPhone 17 Pro: Aluminum frame returns, new colors, upgraded camera",
    coverUrl:
      "https://cdn.21st.dev/assets/localized/ca47cb450e09478c54efca81340be9e16e6a71039037b59f2eccd35b3ec82d3a.webp",
    createdAt: "2025-09-13",
  },
  {
    id: "2",
    title:
      'While the world is expecting AGI, François Chollet is showing just how "naive" AI can be',
    coverUrl:
      "https://cdn.21st.dev/assets/localized/5bd3e10b0c2af85d53cea73ed659d6ea19b90dac8b4737658c5b8fd786a3905b.webp",
    createdAt: "2025-04-21",
  },
  {
    id: "3",
    title:
      "Apple introduces iPhone 16e: A powerful new model for the iPhone 16 lineup",
    coverUrl:
      "https://cdn.21st.dev/assets/localized/65d8ae5b595e301c0d44a84e62bd3459484e6bf31438bced6bcbb7a40b05c2ba.webp",
    createdAt: "2025-02-20",
  },
  {
    id: "4",
    title:
      "Apple unveils MacBook Pro M4: Same design, base model now with 16GB RAM, priced from $1,599",
    coverUrl:
      "https://cdn.21st.dev/assets/localized/b0d31ae5599290e86877201eb5f95f5fe79b0b43fd5558277b5a5e5d6b66a76d.webp",
    createdAt: "2024-10-31",
  },
  {
    id: "5",
    title:
      "Apple unveils new Mac mini M4: Smaller, 16GB RAM on the base model, priced from $599",
    coverUrl:
      "https://cdn.21st.dev/assets/localized/e09aada366c5b44d62af5a645882c3919e05ded0cbea4a88261523a13d695a16.webp",
    createdAt: "2024-10-31",
  },
  {
    id: "6",
    title:
      "Apple unveils iMac M4: Unchanged design, more powerful M4 chip, RAM starts at 16GB, priced from $1,299",
    coverUrl:
      "https://cdn.21st.dev/assets/localized/c40854acc6cec7e5ca2f22184d131f38e82fca1c9b8dac5a25207b1308d486bd.webp",
    createdAt: "2024-10-29",
  },
];

export default Blog02;
