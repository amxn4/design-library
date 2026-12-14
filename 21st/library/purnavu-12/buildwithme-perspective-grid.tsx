// MIT · BuildWithMe-UI contributors. Original implementation.
'use client';
import { useAnimation, type AnimationProps } from './buildwithme-perspective-grid-utils/use-animation';
import './buildwithme-perspective-grid-utils/base.css';
import './buildwithme-perspective-grid-utils/perspective-grid.css';

export default function PerspectiveGrid({ paused = false }: AnimationProps) {
  const { ref, active } = useAnimation(paused);
  return (
    <div ref={ref} className="bw-demo bw-horizon" data-active={active}>
      <div className="bw-horizon-grid" aria-hidden="true" />
      <span className="bw-horizon-sun" aria-hidden="true" />
    </div>
  );
}
