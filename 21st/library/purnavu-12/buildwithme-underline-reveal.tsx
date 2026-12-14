// MIT · BuildWithMe-UI contributors. Original implementation.
'use client';
import { useAnimation, type AnimationProps } from './buildwithme-underline-reveal-utils/use-animation';
import './buildwithme-underline-reveal-utils/base.css';
import './buildwithme-underline-reveal-utils/underline-reveal.css';

export default function UnderlineReveal({
  paused = false,
  text = 'Make your mark.',
}: AnimationProps & { text?: string }) {
  const { ref, active } = useAnimation(paused);
  return (
    <div ref={ref} className="bw-demo" data-active={active}>
      <p className="bw-large-text bw-underline">{text}</p>
    </div>
  );
}
