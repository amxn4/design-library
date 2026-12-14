import {
	useEffect,
	useRef,
	type AnchorHTMLAttributes,
	type ButtonHTMLAttributes,
	type ReactNode
} from 'react';
import { announce } from './announce';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
type Size = 'sm' | 'md' | 'lg';

type ButtonAsButton = ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type ButtonAsAnchor = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export type ButtonProps = {
	/** link: looks like inline text link (for navigation that shouldn't look like a button). */
	variant?: Variant;
	size?: Size;
	/** Swaps the label for a spinner at the same width; stays focusable but blocks activation. */
	loading?: boolean;
	/** Square button for a lone icon. Give it an aria-label. */
	square?: boolean;
	className?: string;
	children?: ReactNode;
} & (ButtonAsButton | ButtonAsAnchor);

export default function Button({
	variant = 'primary',
	size = 'md',
	loading = false,
	square = false,
	className,
	children,
	...rest
}: ButtonProps) {
	const elRef = useRef<HTMLElement>(null);

	// Someone who pressed it and is still on it hears that it's busy; the spinner alone is silent.
	useEffect(() => {
		if (loading && elRef.current === document.activeElement) announce('Loading');
	}, [loading]);

	// iOS Safari only applies :active (the press feedback) when a touch listener exists.
	const noop = () => {};

	if ('href' in rest && rest.href !== undefined) {
		const anchorRest = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
		return (
			<a
				className={['btn', variant, size, square && 'square', className].filter(Boolean).join(' ')}
				{...anchorRest}
				onTouchStart={noop}
			>
				{children}
			</a>
		);
	}

	const buttonRest = rest as ButtonHTMLAttributes<HTMLButtonElement>;
	return (
		// aria-disabled, not disabled: a disabled button drops focus and screen readers lose their place.
		<button
			ref={elRef as React.RefObject<HTMLButtonElement>}
			type="button"
			className={['btn', variant, size, square && 'square', loading && 'loading', className]
				.filter(Boolean)
				.join(' ')}
			aria-disabled={loading || undefined}
			{...buttonRest}
			onTouchStart={noop}
			onClick={(e) => (loading ? e.preventDefault() : buttonRest.onClick?.(e))}
			onKeyDown={(e) => {
				// Holding Enter repeats clicks natively: one press, one action (no double submit).
				if (e.key === 'Enter' && e.repeat) e.preventDefault();
				buttonRest.onKeyDown?.(e);
			}}
		>
			{/* Label stays in place (transparent) under the spinner: same width, same accessible name. */}
			<span className="label">{children}</span>
			{loading && <span className="spinner" aria-hidden="true" />}
		</button>
	);
}
