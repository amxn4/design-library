import {
  Banner,
  BannerClose,
  BannerContent,
  BannerDescription,
  BannerTitle,
} from "@/components/ui/banner";

export default function BannerBasic() {
  return (
    <div className="bg-background w-full max-w-2xl overflow-hidden rounded-xl border">
      <Banner>
        <BannerContent className="justify-center text-center">
          <BannerTitle>Version 4.2 is here</BannerTitle>
          <BannerDescription>
            Faster builds and a brand new command menu.{" "}
            <a
              href="#"
              className="text-foreground font-medium underline underline-offset-4"
            >
              Read the notes
            </a>
          </BannerDescription>
        </BannerContent>
        <BannerClose />
      </Banner>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="bg-muted h-4 w-20 rounded-sm" />
        <div className="flex gap-2">
          <div className="bg-muted h-4 w-12 rounded-sm" />
          <div className="bg-muted h-4 w-12 rounded-sm" />
          <div className="bg-muted h-4 w-12 rounded-sm" />
        </div>
      </div>
      <div className="space-y-2 px-4 pt-6 pb-8">
        <div className="bg-muted h-5 w-2/3 rounded-sm" />
        <div className="bg-muted/70 h-3 w-full rounded-sm" />
        <div className="bg-muted/70 h-3 w-5/6 rounded-sm" />
      </div>
    </div>
  );
}
