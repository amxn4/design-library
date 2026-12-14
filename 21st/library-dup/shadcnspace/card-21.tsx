import React from "react";
import { Check, X } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type DifferenceItem = {
  other?: string;
  our?: string;
};

export const differenceData: DifferenceItem[] = [
  {
    other: "Multiple libraries to maintain",
    our: "Complete UI ecosystem",
  },
  {
    other: "Inconsistent component styles",
    our: "Production-ready components",
  },
  {
    other: "Repetitive UI development",
    our: "Fully customizable blocks",
  },
  {
    other: "Limited customization options",
    our: "Built with shadcn/ui & Tailwind CSS",
  },
  {
    other: "Slow project delivery",
    our: "Clean, accessible code",
  },
  {
    other: "Fragmented design systems",
    our: "Regular updates & new releases",
  },
  {
    other: "Minimal developer support",
    our: "Fast support for developers",
  },
];

export interface ComparisonCardProps {
  data?: DifferenceItem[];
}

/* ============================= */
/* ShineBorder (Meteor Beam)     */
/* ============================= */

type ShineBorderProps = {
  children: React.ReactNode;
  className?: string;
  borderWidth?: number;
  duration?: number;
  color?: string;
  borderRadius?: string;
};

const ShineBorder = ({
  children,
  className,
  borderWidth = 3,
  duration = 4,
  color = "var(--color-primary)",
  borderRadius = "1.5rem",
}: ShineBorderProps) => {
  return (
    <>
      <style>{`
        @keyframes rotating-beam {
          0% { transform: translate(-50%, -50%) rotate(0deg); }
          100% { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .animate-rotating-beam {
          animation: rotating-beam var(--duration, 4s) linear infinite;
        }
      `}</style>
      <div
        className={cn("relative overflow-hidden border p-(--bw)", className)}
        style={
          {
            "--bw": `${borderWidth}px`,
            borderRadius: borderRadius,
          } as React.CSSProperties
        }
      >
        {/* Animated Conic Beam (meteor effect) */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div
            className="absolute left-1/2 top-1/2 h-[200%] w-[200%] animate-rotating-beam origin-center"
            style={
              {
                background: `conic-gradient(from 90deg, transparent 0%, transparent 85%, ${color} 100%)`,
                "--duration": `${duration}s`,
              } as React.CSSProperties
            }
          />
        </div>

        {/* Subtle static border */}
        <div
          className="absolute inset-0 border border-border/50 pointer-events-none z-20"
          style={{ borderRadius: borderRadius }}
        />

        {/* Content Layer */}
        <div
          className="relative z-10 bg-card h-full"
          style={{ borderRadius: `calc(${borderRadius} - var(--bw))` }}
        >
          {children}
        </div>
      </div>
    </>
  );
};

const ComparisonCard = ({ data = differenceData }: ComparisonCardProps) => {
  return (
    <>
      <ShineBorder
        borderWidth={2}
        duration={4}
        color="var(--color-primary)"
        borderRadius="1.5rem"
        className="mx-auto w-full max-w-239"
      >
        <Card
          className="w-full p-3 ring-0 border-0 bg-transparent"
          style={{ borderRadius: "inherit" }}
        >
          <CardContent className="p-0">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-6">
              {/* Others tools */}
              <div className="flex flex-col gap-6 p-6">
                <p className="text-xl sm:text-2xl font-medium text-foreground">
                  Others tools
                </p>
                <Separator />
                <ul className="flex flex-col gap-5">
                  {data
                    .filter((item) => item.other)
                    .map((item, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <X className="size-5 shrink-0 text-muted-foreground" />
                        <span className="text-base text-muted-foreground">
                          {item.other}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>

              {/* Our tools */}
              <Card className="dark relative overflow-hidden rounded-2xl bg-background p-6 ring-0 border">
                {/* Background Ellipse effect */}
                <div className="absolute -right-64 -bottom-48 size-116 rounded-full bg-white/50 opacity-50 blur-3xl" />

                <div className="relative z-10 flex flex-col gap-6">
                  <div className="flex items-center gap-3">
                    <img
                      src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAUuSURBVHgB7ZtdaBxVFMfPJoUGC7o1or6YnSTSvlR3qyiC0mwsVhBsxY8HS9O0fqBgsa1pH4wP3VUpitIkbcVCkSYNVCiIJmoRQTbx40WQbOyTDzqzLZFWlJ31yQfheM58bGduZrLb3ezOnRl/cHZmd2bu7L3zP+fcuTM3AS0GERVaZMnSZIplSWvpRCPTreUiWZEtkUhoEDao0lmyMTIVm0clO8NlgszQH0ySHSErY+tQyfagqSo5aFPFRfhcY4E3BP2B/djeiouoZHug3XDLkxVQHlRslxow+KvuB/+nA9BK0PQ72TkCrQDNVBQWztRbr0Q9O1GBC7TIQLjgTtTmWjt11NrBas2wVZ7JXI8SPEEzv4edMWgENKN9VPDNDgmfyiu0YL9PQjTgm6zNXjdWfjGgANGpPMN18YwHyxoAza6lAtEj6+UKLhewpM9XX4Fowq7QS66g2z+ICtgP0a08w67gUkFVAREMfH64VOBUQBaiX3nGpQKnAlQIqfz7N17rqCqpHvjm69lah+ikgPW8soY/0BxvUyCklEqXHd/qur3hUawsNcKc7QLDED+e4A+7AbIQP3bwR4cV/RWIHzysl2IFSHurq+t/Q4sZlK4Bjp88BVu3bYdbbu8j64U1Xd3G+lPPDMHM7Jd1l8ON9+bb78K99w8YWYKXXMbU9MfO3TKcAT5FCVC1S3jPfQPYufbmFe3godFlxzq3923IGGXxso4yPjOGu1ACnnvhlZqV92sE57buW3uxf4XKC2UsJFCCDpCuVwyZ2yipO+Cj0x/AwJYHjW0zn1+AkcNvGOs2f175DZLJm4x1dhORZPJG2L1rJ6TTm6BSqcDEiVNCfwHgi5nzGqAEqFrJdXX2khpE8m+9g923KXhwZBTn5r/HclmvbhOvbv+GNGpUpsjDjzzuVsHI6yhFA3BlRBlPnj1X9/FiA/gdyw3n3O/Jp3chuwCCBHDkn//2h2W/p+/eRDK+y3CH7JaHIEXuISK6wL///OV5Dq10Ce7ceG2knMuUQgEMu0EfSbdW8GL30CjKOxGzwErncO7LLsH9AA0kgO/ifv2lCMfeP+p5lW3OUh5ntYgBrRGWln7XuAF0kIhX971kNMRPP85TJjhJ31823MAJS3nixIfQLGW9okvRESqXKxSgvjMiPQcmL4qLF32l3qgLdK5dX+DxgBIEzMjhUVcXdWb2AuzY/phrH1YB5327L8B5fjVgFyhCwOweetb1/fkX98Fx6rgs/nzR+F4iyb92aNTVEVJ6emA14DSo0FKFgPFLg35wjLBjgzMNpoxguuB5jJgGKQfOdViPizQImE/OT8OwoAQ/jr13dFlgbJRO/sjlcr20eAACpKury/D7Aers2KN6V6/+Ud3OqXF4aCecmz4Nj27b6jpWo5TInSW2DJm43ckVKpP3u2HduuLS5aWvjHOhOShagHgxyIOizmHxMsTjuQCjUeVZ9a4HIxMQH/L2ilMBfPU5G8Th0Vj1XYGqAqxnZXFQwZTzRQnx8XjUVaCBGfw0+wfX43FLBXmILnnxNRm/d4Q4JWYhWlQjvxO/d4T2gmS3yU3CdRn02uDZAJZMouQK+Yam3pArjGP4yUEzUAGTGF4ma9Xv/5eloQ6sgqYgPEzVU/nrhpSQQ/kZh1ZCJziAcZ0y42gEfrtCRXkoYBBT6NCcxKhicLTvqq/QCKyGcWz/xEmOR/LctFkN0WpFyFdxL9CcPD2Jqzd5mhWWhRZQV0eoGdAMThnL7Cn0tabP89MqfmAz1+rp8/8BFlsGYqcc6XgAAAAASUVORK5CYII="
                      alt="logo"
                      width={32}
                      height={32}
                    />
                    <p className="text-xl sm:text-2xl font-medium text-foreground">
                      Shadcnspace
                    </p>
                  </div>
                  <Separator className="bg-border" />
                  <ul className="flex flex-col gap-5">
                    {data
                      .filter((item) => item.our)
                      .map((item, index) => (
                        <li key={index} className="flex items-center gap-3">
                          <Check className="size-5 shrink-0 text-foreground" />
                          <span className="text-base text-foreground">
                            {item.our}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              </Card>
            </div>
          </CardContent>
        </Card>
      </ShineBorder>
    </>
  );
};

export default ComparisonCard;
