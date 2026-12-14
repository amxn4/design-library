// MIT · BuildWithMe-UI contributors. Original implementation.
'use client';
import { useAnimation, type AnimationProps } from './buildwithme-dot-grid-utils/use-animation';
import './buildwithme-dot-grid-utils/base.css';
import './buildwithme-dot-grid-utils/dot-grid.css';

export default function DotGrid({ paused = false }: AnimationProps) {
  const { ref, active } = useAnimation(paused);
  return (
    <div ref={ref} className="bw-demo bw-dots" data-active={active}>
      <span className="bw-grid-label">Room for your next idea.</span>
    </div>
  );
}
