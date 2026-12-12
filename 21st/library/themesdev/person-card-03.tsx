// Brand rules (social links): LinkedIn https://brand.linkedin.com/in-logo · X https://about.x.com/en/who-we-are/brand-toolkit · GitHub https://brand.github.com/foundations/logo
import { ArrowUpRight, Globe, Mail } from "lucide-react"

import { cn } from "@/lib/utils"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type PersonCardPortraitLink = {
  /** Which network (or plain site / email) the link goes to. */
  network: "linkedin" | "x" | "github" | "website" | "email"
  /** Profile URL, website URL or `mailto:` address. */
  href: string
}

export type PersonCardPortraitProps = {
  name: string
  role: string
  /** Tall portrait, 3:4. */
  photo: { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
  /** Profile links in display order. Empty hides the row. */
  links: PersonCardPortraitLink[]
  /** Where the "View profile" link goes. Empty hides it. */
  profileHref: string
  profileLabel: string
}

export const personCardPortraitDefaults: PersonCardPortraitProps = {
  name: "Sanne Veldkamp",
  role: "Head of design",
  photo: { src: "https://www.themes.dev/r/ui/media/components/people/tall/sanne.webp", alt: "Portrait of Sanne Veldkamp", width: 680, height: 907 },
  links: [
    { network: "linkedin", href: "https://www.linkedin.com/in/sanne-veldkamp" },
    { network: "x", href: "https://x.com/sanneveldkamp" },
    { network: "github", href: "https://github.com/sanneveldkamp" },
  ],
  profileHref: "/team/sanne-veldkamp",
  profileLabel: "View profile",
}

type MarkProps = {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
};

type ToneProps<T extends string> = MarkProps & { tone?: T };

const GithubMark = ({ tone = "black", className, "aria-hidden": ariaHidden = true }: ToneProps<"black" | "white">) => {
  if (tone === "black") return (
    <svg viewBox="0 0 98 96" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <g clipPath="url(#clip0_730_27126)">
      <path d="M41.4395 69.3848C28.8066 67.8535 19.9062 58.7617 19.9062 46.9902C19.9062 42.2051 21.6289 37.0371 24.5 33.5918C23.2559 30.4336 23.4473 23.7344 24.8828 20.959C28.7109 20.4805 33.8789 22.4902 36.9414 25.2656C40.5781 24.1172 44.4062 23.543 49.0957 23.543C53.7852 23.543 57.6133 24.1172 61.0586 25.1699C64.0254 22.4902 69.2891 20.4805 73.1172 20.959C74.457 23.543 74.6484 30.2422 73.4043 33.4961C76.4668 37.1328 78.0937 42.0137 78.0937 46.9902C78.0937 58.7617 69.1934 67.6621 56.3691 69.2891C59.623 71.3945 61.8242 75.9883 61.8242 81.252L61.8242 91.2051C61.8242 94.0762 64.2168 95.7031 67.0879 94.5547C84.4102 87.9512 98 70.6289 98 49.1914C98 22.1074 75.9883 6.69539e-07 48.9043 4.309e-07C21.8203 1.92261e-07 -1.9479e-07 22.1074 -4.3343e-07 49.1914C-6.20631e-07 70.4375 13.4941 88.0469 31.6777 94.6504C34.2617 95.6074 36.75 93.8848 36.75 91.3008L36.75 83.6445C35.4102 84.2188 33.6875 84.6016 32.1562 84.6016C25.8398 84.6016 22.1074 81.1563 19.4277 74.7441C18.375 72.1602 17.2266 70.6289 15.0254 70.3418C13.877 70.2461 13.4941 69.7676 13.4941 69.1934C13.4941 68.0449 15.4082 67.1836 17.3223 67.1836C20.0977 67.1836 22.4902 68.9063 24.9785 72.4473C26.8926 75.2227 28.9023 76.4668 31.2949 76.4668C33.6875 76.4668 35.2187 75.6055 37.4199 73.4043C39.0469 71.7773 40.291 70.3418 41.4395 69.3848Z" fill="black"/>
      </g>
      <defs>
      <clipPath id="clip0_730_27126">
      <rect width="98" height="96" fill="white"/>
      </clipPath>
      </defs>
    </svg>
  );
  if (tone === "white") return (
    <svg viewBox="0 0 98 96" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <g clipPath="url(#clip0_730_27136)">
      <path d="M41.4395 69.3848C28.8066 67.8535 19.9062 58.7617 19.9062 46.9902C19.9062 42.2051 21.6289 37.0371 24.5 33.5918C23.2559 30.4336 23.4473 23.7344 24.8828 20.959C28.7109 20.4805 33.8789 22.4902 36.9414 25.2656C40.5781 24.1172 44.4062 23.543 49.0957 23.543C53.7852 23.543 57.6133 24.1172 61.0586 25.1699C64.0254 22.4902 69.2891 20.4805 73.1172 20.959C74.457 23.543 74.6484 30.2422 73.4043 33.4961C76.4668 37.1328 78.0937 42.0137 78.0937 46.9902C78.0937 58.7617 69.1934 67.6621 56.3691 69.2891C59.623 71.3945 61.8242 75.9883 61.8242 81.252L61.8242 91.2051C61.8242 94.0762 64.2168 95.7031 67.0879 94.5547C84.4102 87.9512 98 70.6289 98 49.1914C98 22.1074 75.9883 6.69539e-07 48.9043 4.309e-07C21.8203 1.92261e-07 -1.9479e-07 22.1074 -4.3343e-07 49.1914C-6.20631e-07 70.4375 13.4941 88.0469 31.6777 94.6504C34.2617 95.6074 36.75 93.8848 36.75 91.3008L36.75 83.6445C35.4102 84.2188 33.6875 84.6016 32.1562 84.6016C25.8398 84.6016 22.1074 81.1563 19.4277 74.7441C18.375 72.1602 17.2266 70.6289 15.0254 70.3418C13.877 70.2461 13.4941 69.7676 13.4941 69.1934C13.4941 68.0449 15.4082 67.1836 17.3223 67.1836C20.0977 67.1836 22.4902 68.9063 24.9785 72.4473C26.8926 75.2227 28.9023 76.4668 31.2949 76.4668C33.6875 76.4668 35.2187 75.6055 37.4199 73.4043C39.0469 71.7773 40.291 70.3418 41.4395 69.3848Z" fill="white"/>
      </g>
      <defs>
      <clipPath id="clip0_730_27136">
      <rect width="98" height="96" fill="white"/>
      </clipPath>
      </defs>
    </svg>
  );
  return null;
};


const LinkedinBug = ({ className, "aria-hidden": ariaHidden = true }: MarkProps) => (
  <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
    <path fill="#0a66c2" d="m44.4 0h-40.9c-1.9 0-3.5 1.5-3.5 3.5v41.1c0 1.9 1.6 3.4 3.5 3.4h40.9c1.9 0 3.5-1.5 3.6-3.5v-41c0-2-1.6-3.5-3.6-3.5zm-30.2 40.9h-7.1v-22.9h7.1v22.9zm-3.5-26c-2.3 0-4.1-1.8-4.1-4.1s1.8-4.1 4.1-4.1 4.1 1.8 4.1 4.1c0 2.2-1.8 4.1-4.1 4.1zm30.2 26h-7.1v-11.1c0-2.7 0-6.1-3.7-6.1s-4.3 2.9-4.3 5.9v11.3h-7.1v-22.9h6.8v3.1h0.1c1-1.8 3.3-3.7 6.7-3.7 7.2 0 8.5 4.7 8.5 10.9v12.6z"/>
  </svg>
);


const XLogo = ({ tone = "black", className, "aria-hidden": ariaHidden = true }: ToneProps<"white" | "black">) => {
  if (tone === "white") return (
    <svg viewBox="0 0 1200 1227" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z" fill="white"/>
    </svg>
  );
  if (tone === "black") return (
    <svg viewBox="0 0 1200 1227" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z" fill="black"/>
    </svg>
  );
  return null;
};


const NAMES = { linkedin: "LinkedIn", x: "X", github: "GitHub", website: "Website", email: "Email" } as const

// Social marks render in the brand's own colours at full strength, never muted grey: LinkedIn in its blue,
// X and GitHub in black (light) or white (dark). Hover changes the button behind the mark, never the mark.
function Mark({ network }: { network: PersonCardPortraitLink["network"] }) {
  switch (network) {
    case "linkedin":
      return <LinkedinBug className="size-5" />
    case "x":
      return (
        <>
          <XLogo tone="black" className="h-4 w-auto dark:hidden" />
          <XLogo tone="white" className="hidden h-4 w-auto dark:block" />
        </>
      )
    case "github":
      return (
        <>
          <GithubMark tone="black" className="h-5 w-auto dark:hidden" />
          <GithubMark tone="white" className="hidden h-5 w-auto dark:block" />
        </>
      )
    case "website":
      return <Globe className="size-5 text-foreground" aria-hidden="true" />
    case "email":
      return <Mail className="size-5 text-foreground" aria-hidden="true" />
  }
}

export function PersonCardPortrait(props: Partial<PersonCardPortraitProps>) {
  const { name, role, photo, links, profileHref, profileLabel } = { ...personCardPortraitDefaults, ...props }

  return (
    <article className="group/card flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-3 font-sans text-card-foreground shadow-xs">
      <div className="overflow-hidden rounded-xl bg-muted">
        <img
          src={photo.src}
          style={photoFit(photo)}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          className="aspect-[3/4] w-full object-cover saturate-[0.82] transition-[filter] duration-300 group-focus-within/card:saturate-100 group-hover/card:saturate-100 motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-col gap-3 px-1 pb-1">
        <div>
          <h3 className="text-lg leading-snug font-semibold text-foreground">{name}</h3>
          <p className="text-sm text-muted-foreground">{role}</p>
        </div>
        {(links.length > 0 || profileHref) && (
          <div className="flex items-center justify-between gap-3">
            <ul className="-ml-2 flex items-center gap-0.5" aria-label={`${name} on the web`}>
              {links.map((l) => (
                <li key={l.network + l.href}>
                  <a
                    href={l.href}
                    aria-label={`${name} on ${NAMES[l.network]}`}
                    className="flex size-10 items-center justify-center rounded-lg outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Mark network={l.network} />
                  </a>
                </li>
              ))}
            </ul>
            {profileHref && (
              <a
                href={profileHref}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-1 py-1 text-sm font-medium text-foreground underline decoration-transparent underline-offset-4 transition-colors outline-none",
                  "hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring",
                )}
              >
                {profileLabel}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
