'use client';

import { useEffect, useState } from 'react';

export interface SoftFocusClockProps {
	/** Time the clock counts up to and displays, as "H:MM". Default "7:00". */
	targetTime?: string;
	/** Duration of the count-up animation in ms. Default 1600. */
	countDurationMs?: number;
	/** Blur strength (px) once it settles and the cursor isn't over it. Default 15. */
	blurStrength?: number;
	/** Base sage colour; the backdrop is derived from it. Default "#bcc4bd". */
	baseColor?: string;
	/** Clock text colour. Default "#424942". */
	textColor?: string;
	/** Show the faint breathing concentric rings. Default true. */
	showRings?: boolean;
}

function toMinutes(time: string) {
	const [h, m] = time.split(':').map((n) => parseInt(n, 10) || 0);
	return h * 60 + m;
}

/**
 * An atmospheric clock hero. On mount a time counts up and settles on the
 * target (7:00 by default); once it lands it rests softly out of focus
 * (blurred). Hovering the time snaps it sharp, and it blurs again on leave.
 * Pale sage radial backdrop with faint, slowly breathing concentric rings.
 */
export function SoftFocusClock({
	targetTime = '7:00',
	countDurationMs = 1600,
	blurStrength = 15,
	baseColor = '#bcc4bd',
	textColor = '#424942',
	showRings = true,
}: SoftFocusClockProps) {
	const targetMin = toMinutes(targetTime);
	const [display, setDisplay] = useState('0:00');
	const [settled, setSettled] = useState(false);
	const [focused, setFocused] = useState(false);

	useEffect(() => {
		const reduce =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce) {
			setDisplay(`${Math.floor(targetMin / 60)}:${String(targetMin % 60).padStart(2, '0')}`);
			setSettled(true);
			return;
		}
		const start = performance.now();
		let raf = 0;
		const tick = (now: number) => {
			const t = Math.min(1, (now - start) / countDurationMs);
			const eased = 1 - Math.pow(1 - t, 3);
			const v = Math.round(eased * targetMin);
			setDisplay(`${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`);
			if (t < 1) raf = requestAnimationFrame(tick);
			else setSettled(true);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [targetMin, countDurationMs]);

	// Blurred only once it has settled and the cursor isn't over it.
	const blurred = settled && !focused;
	const fontStack =
		'var(--font-display, ui-sans-serif, system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif)';

	return (
		<section
			className="relative h-screen w-full overflow-hidden"
			style={{ backgroundColor: baseColor }}
		>
			<style>{`
				@keyframes sfc-ringpulse { 0%,100% { opacity:.5; transform:scale(1) } 50% { opacity:.9; transform:scale(1.05) } }
				.sfc-rings { animation: sfc-ringpulse 9s ease-in-out infinite; }
				@media (prefers-reduced-motion: reduce) { .sfc-rings { animation: none; } }
			`}</style>

			{/* Sage radial base, derived from baseColor */}
			<div
				className="absolute inset-0"
				style={{
					background: `radial-gradient(ellipse 120% 105% at 50% 46%, color-mix(in srgb, ${baseColor} 75%, #fff) 0%, ${baseColor} 48%, color-mix(in srgb, ${baseColor} 88%, #000) 100%)`,
				}}
			/>

			{/* Faint concentric rings */}
			{showRings && (
				<div
					aria-hidden="true"
					className="sfc-rings pointer-events-none absolute inset-0"
					style={{
						background:
							'repeating-radial-gradient(circle at 50% 46%, rgba(255,255,255,0) 0 46px, rgba(255,255,255,0.05) 46px 47px, rgba(60,70,60,0.03) 47px 49px, rgba(255,255,255,0) 49px 96px)',
					}}
				/>
			)}

			{/* Soft vignette */}
			<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_52%,rgba(55,65,55,0.2)_100%)]" />

			{/* Time — hover to focus */}
			<div className="absolute inset-0 flex items-center justify-center">
				<div
					onMouseEnter={() => setFocused(true)}
					onMouseLeave={() => setFocused(false)}
					className="flex cursor-default items-baseline gap-[1.4vw] px-[12vw] py-[12vh]"
				>
					<span
						style={{
							fontFamily: fontStack,
							color: `color-mix(in srgb, ${textColor} 80%, transparent)`,
							filter: `blur(${blurred ? blurStrength : 0}px)`,
						}}
						className="select-none text-[17vw] font-medium leading-none tracking-tight tabular-nums transition-[filter] duration-700 ease-out"
					>
						{display}
					</span>
					<span
						style={{
							fontFamily: fontStack,
							color: `color-mix(in srgb, ${textColor} 62%, transparent)`,
							filter: `blur(${blurred ? blurStrength * 0.47 : 0}px)`,
							opacity: settled ? 1 : 0,
						}}
						className="select-none text-[3vw] font-medium uppercase tracking-[0.35em] transition-[filter,opacity] duration-700"
					>
						AM
					</span>
				</div>
			</div>
		</section>
	);
}

export default SoftFocusClock;