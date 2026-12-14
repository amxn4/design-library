'use client';

import { useEffect, useId, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react';
import { ease, reduced } from './motion';
import { place, type Side } from './floating';

// Shared across tooltips: once one has shown, the next opens instantly (no delay, no animation).
let lastHidden = 0;

export interface TooltipTriggerProps {
	'aria-labelledby'?: string;
	'aria-describedby'?: string;
	onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
	onPointerLeave: () => void;
	onFocus: (e: FocusEvent<HTMLElement>) => void;
	onBlur: () => void;
	onPointerDown: () => void;
	ref: (el: HTMLElement | null) => void;
}

export interface TooltipProps {
	/** Short plain text. Tooltips can't hold links or buttons: nobody could reach them. */
	text: string;
	/** The tooltip is the trigger's name (icon-only buttons), instead of an extra description. */
	labels?: boolean;
	side?: Side;
	/** Render your trigger and spread these props onto it. */
	children: (props: TooltipTriggerProps) => ReactNode;
}

export default function Tooltip({ text, labels = false, side = 'top', children }: TooltipProps) {
	const id = useId();
	const anchorRef = useRef<HTMLElement | null>(null);
	const tipRef = useRef<HTMLDivElement | null>(null);
	const [placed, setPlaced] = useState<Side>('top');
	const showTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const wanted = useRef(false);

	const isOpen = () => !!(tipRef.current as unknown as { matches?: (s: string) => boolean })?.matches?.(
		':popover-open'
	);

	const onEscape = (e: globalThis.KeyboardEvent) => {
		if (e.key !== 'Escape' || !isOpen()) return;
		e.preventDefault();
		hide(0, true);
	};

	const follow = () => reveal(false);

	const listen = (on: boolean) => {
		if (on) {
			document.addEventListener('keydown', onEscape, true);
			window.addEventListener('scroll', follow, true);
			window.addEventListener('resize', follow);
		} else {
			document.removeEventListener('keydown', onEscape, true);
			window.removeEventListener('scroll', follow, true);
			window.removeEventListener('resize', follow);
		}
	};

	function reveal(animate: boolean) {
		if (!wanted.current || !anchorRef.current || !tipRef.current) return;
		const tip = tipRef.current as unknown as HTMLDivElement & {
			showPopover?: () => void;
			hidePopover?: () => void;
		};
		if (!isOpen()) tip.showPopover?.();
		const s = place(anchorRef.current, tip, { side, align: 'center', gap: 8 });
		if (!s) {
			tip.hidePopover?.();
			return;
		}
		setPlaced(s);
		if (!animate) return;
		const reduce = reduced();
		tip.animate(
			reduce
				? [{ opacity: 0 }, { opacity: 1 }]
				: [
						{ opacity: 0, transform: 'scale(0.97)' },
						{ opacity: 1, transform: 'none' }
					],
			{ duration: 125, easing: ease.standard }
		);
	}

	function show(delay: number) {
		clearTimeout(hideTimer.current);
		if (wanted.current) return;
		wanted.current = true;
		const warm = performance.now() - lastHidden < 300;
		clearTimeout(showTimer.current);
		showTimer.current = setTimeout(
			() => {
				listen(true);
				reveal(!warm);
			},
			warm ? 0 : delay
		);
	}

	/** dismissed: Escape. A deliberate dismissal doesn't make the next tooltip open instantly. */
	function hide(delay = 0, dismissed = false) {
		clearTimeout(showTimer.current);
		clearTimeout(hideTimer.current);
		hideTimer.current = setTimeout(() => {
			if (!wanted.current) return;
			wanted.current = false;
			listen(false);
			if (!isOpen()) return;
			(tipRef.current as unknown as { hidePopover?: () => void })?.hidePopover?.();
			lastHidden = dismissed ? 0 : performance.now();
		}, delay);
	}

	useEffect(() => {
		return () => {
			clearTimeout(showTimer.current);
			clearTimeout(hideTimer.current);
			listen(false);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const triggerProps: TooltipTriggerProps = {
		...(labels ? { 'aria-labelledby': id } : { 'aria-describedby': id }),
		onPointerEnter: (e) => {
			// Hover waits a moment so passing the pointer across a toolbar doesn't flash tooltips.
			if (e.pointerType !== 'touch') show(400);
		},
		// A short grace period lets the pointer travel onto the tooltip without it vanishing.
		onPointerLeave: () => hide(120),
		// Keyboard focus shows it at once; focus from a mouse click doesn't.
		onFocus: (e) => {
			if ((e.currentTarget as HTMLElement).matches(':focus-visible')) show(0);
		},
		onBlur: () => hide(),
		// Pressing the trigger means they've moved on to acting: get out of the way.
		onPointerDown: () => hide(),
		ref: (el) => {
			anchorRef.current = el;
		}
	};

	return (
		<>
			{children(triggerProps)}
			<div
				ref={tipRef}
				id={id}
				role="tooltip"
				data-side={placed}
				className="sina-tooltip"
				onPointerEnter={() => clearTimeout(hideTimer.current)}
				onPointerLeave={() => hide(120)}
				{...{ popover: 'manual' }}
			>
				{text}
			</div>
		</>
	);
}
