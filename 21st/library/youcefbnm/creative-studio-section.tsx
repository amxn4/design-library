import { motion } from "motion/react";
import { ImagePlayer } from "./image-player";
import Image from "next/image";

const showcase_images = [
  "https://cdn.21st.dev/assets/mirror/b5/b5b8b994615e65a01222ce021f4ebebb5499808aeff00bf004591b55fec9bfc7.jpg",
  "https://cdn.21st.dev/assets/mirror/5c/5ccfdf21f07c5f6d0f6cbc94162029f58d789071154d09fd20a1651e25cd925a.jpg",
  "https://cdn.21st.dev/assets/mirror/87/87ba31030d66727f8cb135fd62bf87644cbe13e5e28dc1755740ea122a6c1262.jpg",
  "https://cdn.21st.dev/assets/mirror/1a/1a32588520f7455321329bd838633eafe6b4a0d74973077412afed814d1df48a.jpg",
  "https://cdn.21st.dev/assets/mirror/6a/6a63e7109bbd942a5de6ca30551cf17a4b27012e3a03ec64788758bc0f1351bc.jpg",
];
export const Component = () => {
  const variants = {
    hidden: { y: "100%", opacity: 0 },
    visible: { y: 0, opacity: 1 },
  }
  return (
    <section className="px-8 py-12 place-content-center items-center min-h-screen grid grid-cols-12 grid-rows-1  bg-primary">
      <div className="row-start-1 col-start-2 col-end-12 md:col-start-4 md:col-end-10 aspect-video relative">
        <ImagePlayer
          images={showcase_images}
          interval={150}
          renderImage={(src) => (
            <Image
              src={src}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 400px"
              className="h-full max-w-full w-auto"
              alt="showcase"
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDABQODxIPDRQSEBIXFRQdHx4dHRsdHR4dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR3/2wBDAR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR0dHR3/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
            />
          )}
        />
      </div>
      <div className="overflow-hidden mix-blend-difference text-center row-start-1 col-start-1 col-end-13 md:col-start-3 md:col-end-11 relative z-10">
        <motion.h1
          className="font-black text-7xl md:text-8xl xl:text-9xl text-accent uppercase"
          variants={variants}
          initial="hidden"
          whileInView={"visible"}
          viewport={{ once: true }}
          transition={{
            delay: 0.3,
            duration: 0.5,
            ease: "easeOut",
          }}
        >
          creative studio
        </motion.h1>
      </div>

      <div className="self-end text-center row-start-1 col-start-2 col-end-12 md:col-start-4 md:col-end-10">
        <motion.p
          className="text-secondary"
          variants={variants}
          initial="hidden"
          whileInView={"visible"}
          viewport={{ once: true }}
          transition={{
            delay: 0.1,
            duration: 0.3,
            ease: "easeOut",
          }}
        >
          Strategy, design systems and secure engineering to scale products with
          predictable outcomes
        </motion.p>
      </div>
    </section>
  );
};
