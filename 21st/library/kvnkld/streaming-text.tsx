import { useEffect, useState } from "react";

export default function StreamingText({ text }: { text: string }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i += 2;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 9);
    return () => clearInterval(id);
  }, [text]);
  const streaming = shown.length < text.length;
  return (
    <p className="streamingtext-prose text-foreground">
      {shown}
      <span
        className={
          streaming
            ? "streamingtext-caret streamingtext-caret-steady"
            : "streamingtext-caret"
        }
      />
    </p>
  );
}

export { StreamingText };
