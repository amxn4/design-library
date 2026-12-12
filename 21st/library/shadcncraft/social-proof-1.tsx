import { cn } from "@/lib/utils";

const logo = (name: string) =>
  `https://assets.shadcncraft.com/registry/logos/${name}.svg`;

export type SocialProof1Logo = {
  /** Company name shown beside the mark; "" hides it. */
  label?: string;
  /** Logo image; the built-in placeholder mark shows when omitted. */
  imageSrc?: string;
  /** Logo image for dark mode. */
  imageDarkSrc?: string;
  alt?: string;
  svg?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export type SocialProof1Props = {
  /** Section id for in-page links. */
  anchor?: string;
  logos?: SocialProof1Logo[];
  /** Line beside or under the logos; "" hides it. */
  caption?: string;
};

export function SocialProof1({
  anchor,
  logos = DEFAULT_LOGOS,
  caption = "Trusted by teams at companies you already know",
}: SocialProof1Props) {
  return (
    <section id={anchor} className="py-6 lg:py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 lg:gap-9 lg:px-8">
        {/* Social Proof Logos */}
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-7">
          {logos.map((item, index) => (
            <li
              key={`${item.label ?? "logo"}-${index}`}
              className="flex shrink-0 items-center gap-2"
            >
              {item.imageSrc ? (
                <>
                  <img
                    src={item.imageSrc}
                    alt={item.alt ?? item.label ?? ""}
                    className={cn(
                      "aspect-square size-7.5 object-contain lg:size-10",
                      item.imageDarkSrc && "dark:hidden"
                    )}
                  />
                  {item.imageDarkSrc && (
                    <img
                      src={item.imageDarkSrc}
                      alt={item.alt ?? item.label ?? ""}
                      className="hidden aspect-square size-7.5 object-contain lg:size-10 dark:block"
                    />
                  )}
                </>
              ) : (
                item.svg && (
                  <item.svg className="aspect-square size-7.5 text-muted-foreground lg:size-10" />
                )
              )}
              {item.label && (
                <span className="text-lg font-medium tracking-tight text-muted-foreground lg:text-xl">
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ul>

        {/* Social Proof Text */}
        {caption && (
          <p className="text-center text-sm text-muted-foreground">{caption}</p>
        )}
      </div>
    </section>
  );
}

const DEFAULT_LOGOS: SocialProof1Logo[] = [
  { label: "Notion", imageSrc: logo("notion") },
  { label: "Slack", imageSrc: logo("slack") },
  { label: "Figma", imageSrc: logo("figma") },
  { label: "Dropbox", imageSrc: logo("dropbox") },
  { label: "Zendesk", imageSrc: logo("zendesk") },
  { label: "Spotify", imageSrc: logo("spotify") },
];
