// MIT · BuildWithMe-UI contributors. Original implementation.
'use client';
import { useAnimation, type AnimationProps } from './buildwithme-aurora-field-utils/use-animation';
import './buildwithme-aurora-field-utils/base.css';
import './buildwithme-aurora-field-utils/aurora-field.css';

export default function AuroraField({ paused = false }: AnimationProps) {
  const { ref, active } = useAnimation(paused);
  return (
    <div ref={ref} className="bw-demo bw-aurora" data-active={active}>
      <div aria-hidden="true" />
    </div>
  );
}
