import { ScrollArea } from "@/components/ui/scroll-area";

export default function VerticalImageGallery() {
  return (
    <div className="border rounded-md overflow-hidden">
      <ScrollArea className="h-72 w-48 **:data-[slot=scroll-area-viewport]:mask-[linear-gradient(to_bottom,transparent,black_20px,black_calc(100%-20px),transparent)]">
        <div className="flex w-max flex-col gap-4 p-4 overflow-hidden">
          {[
            "https://cdn.21st.dev/assets/mirror/5a/5a9633d744f9b1af027ac1f4b6076413a1cc3567cc71dc0c512a54163b5331b1.webp",
            "https://cdn.21st.dev/assets/mirror/85/858c5de37830f43afc7fc9d1428eb3e7a120d19cab9fe7f8c1992e00ea8a81cd.webp",
            "https://cdn.21st.dev/assets/mirror/4f/4f0a7579064f4b44be0a6dfe0011228be6d99b206c9f1419765331c00e558351.webp",
            "https://cdn.21st.dev/assets/mirror/48/48506c956a2e8c82d3e03a7e94c928d9355cb07c02250485407015df8e4877ae.webp",
            "https://cdn.21st.dev/assets/mirror/11/113649581a10448db6cfe8e1fcdf49c240ec1344b542ad70b37f1c9f47a7fce5.webp",
            "https://cdn.21st.dev/assets/mirror/8d/8d1c2301b21ee24746c110bfc75ed1537068012b581e4f12e27e6ef7cbc968af.webp",
          ].map((src, i) => (
            <div
              key={i}
              className="relative h-36 w-40 shrink-0 overflow-hidden rounded-md"
            >
              <img
                src={src}
                alt={`Portfolio ${i + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
