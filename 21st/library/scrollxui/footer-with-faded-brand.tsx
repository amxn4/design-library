"use client";

import { motion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";

function TwitterIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.93.57.11.78-.25.78-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.07.78 2.16v3.2c0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12c0-6.35-5.15-11.5-11.5-11.5z" />
    </svg>
  );
}

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.03-1.85-3.03-1.85 0-2.13 1.44-2.13 2.94v5.66H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.61 0 4.28 2.38 4.28 5.47v6.27zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

interface FooterColumn {
  heading: string;
  links: { text: string; url: string }[];
}

interface FooterBrandProps {
  brandName?: string;
  tagline?: string;
  columns?: FooterColumn[];
  socials?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
  };
  copyright?: string;
  legalLinks?: { text: string; url: string }[];
  className?: string;
}

const defaultColumns: FooterColumn[] = [
  {
    heading: "Product",
    links: [
      { text: "Features", url: "#" },
      { text: "Pricing", url: "#" },
      { text: "Changelog", url: "#" },
      { text: "Roadmap", url: "#" },
    ],
  },
  {
    heading: "Company",
    links: [
      { text: "About", url: "#" },
      { text: "Blog", url: "#" },
      { text: "Careers", url: "#" },
      { text: "Press", url: "#" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { text: "Documentation", url: "#" },
      { text: "API Reference", url: "#" },
      { text: "Status", url: "#" },
      { text: "Community", url: "#" },
    ],
  },
];

const defaultLegalLinks = [
  { text: "Terms", url: "#" },
  { text: "Privacy", url: "#" },
  { text: "Cookies", url: "#" },
];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function FooterWithFadedBrand({
  brandName = "NeuralOS",
  tagline = "Intelligence, Engineered.",
  columns = defaultColumns,
  socials = { twitter: "#", github: "#", linkedin: "#" },
  copyright = "© 2026 NeuralOS, Inc. All rights reserved.",
  legalLinks = defaultLegalLinks,
  className,
}: FooterBrandProps) {
  return (
    <footer
      className={cn(
        "w-full relative overflow-hidden bg-white dark:bg-neutral-950 select-none",
        className,
      )}
    >
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="relative z-10 px-8 pt-16 pb-10 md:px-16 md:pt-16"
      >
        <motion.p
          variants={itemVariants}
          className="text-xs font-semibold tracking-[0.2em] uppercase mb-10 text-zinc-400 dark:text-zinc-500"
        >
          {tagline}
        </motion.p>

        <div className="flex flex-col gap-10 md:flex-row md:justify-between md:items-start">
          <div className="grid grid-cols-2 gap-x-12 gap-y-8 md:grid-cols-3 md:gap-x-20">
            {columns.map((col, ci) => (
              <motion.div key={ci} variants={itemVariants}>
                <p className="text-[11px] font-semibold tracking-widest uppercase mb-4 text-zinc-400 dark:text-zinc-500">
                  {col.heading}
                </p>
                <ul className="flex flex-col gap-3">
                  {col.links.map((link, li) => (
                    <li key={li}>
                      <a
                        href={link.url}
                        className="text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors duration-200"
                      >
                        {link.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          <motion.div variants={itemVariants} className="md:text-right">
            <p className="text-[11px] font-semibold tracking-widest uppercase mb-4 text-zinc-400 dark:text-zinc-500">
              Social
            </p>
            <div className="flex items-center gap-3 md:justify-end">
              {socials.twitter && (
                <a
                  href={socials.twitter}
                  aria-label="Twitter / X"
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white transition-all duration-200"
                >
                  <TwitterIcon className="w-3.75 h-3.75" />
                </a>
              )}
              {socials.github && (
                <a
                  href={socials.github}
                  aria-label="GitHub"
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white transition-all duration-200"
                >
                  <GithubIcon className="w-3.75 h-3.75" />
                </a>
              )}
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  aria-label="LinkedIn"
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white transition-all duration-200"
                >
                  <LinkedinIcon className="w-3.75 h-3.75" />
                </a>
              )}
            </div>
          </motion.div>
        </div>

        <motion.div
          variants={itemVariants}
          className="mt-12 border-t border-zinc-300 dark:border-zinc-800"
        />

        <motion.div
          variants={itemVariants}
          className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
        >
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            {copyright}
          </p>
          <div className="flex items-center gap-5">
            {legalLinks.map((l, i) => (
              <a
                key={i}
                href={l.url}
                className="text-xs text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
              >
                {l.text}
              </a>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        viewport={{ once: true }}
        className="inset-x-0 mt-20 bg-linear-to-b from-neutral-50 to-neutral-200 bg-clip-text text-center font-bold text-transparent dark:from-neutral-950 dark:to-neutral-800"
        style={{
          fontSize: "clamp(3rem, 15vw, 13rem)",
        }}
      >
        {brandName}
      </motion.p>
    </footer>
  );
}

export { FooterWithFadedBrand };
