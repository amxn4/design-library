import React, { forwardRef, useState, useRef, useEffect } from 'react';

export interface HoverExpandButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement | HTMLAnchorElement> {
  label?: string;
  variant?: 'cta' | 'solid' | 'dashed' | 'secondary' | 'danger';
  size?: 'md' | 'micro';
  expandDirection?: 'left' | 'right';
  rotateIcon?: boolean | 45 | 90 | 180;
  icon?: React.ReactNode;
  active?: boolean;
  href?: string;
}

export const HoverExpandButton = forwardRef<any, HoverExpandButtonProps>(
  (
    {
      label = 'ACTIO',
      variant = 'solid',
      size = 'md',
      expandDirection = 'right',
      rotateIcon = 90,
      icon,
      active = false,
      disabled = false,
      href,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const isMicro = size === 'micro';
    const Tag = href ? 'a' : 'button';

    const expand = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setIsExpanded(true);
    };

    const collapse = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      // Signature 800ms linger delay before collapsing
      timeoutRef.current = setTimeout(() => {
        setIsExpanded(false);
        timeoutRef.current = null;
      }, 800);
    };

    useEffect(() => {
      return () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
    }, []);

    const sizeClasses = isMicro
      ? 'h-8 min-w-[32px] px-0 text-[10px] rounded-lg'
      : 'h-11 min-w-[44px] px-0 text-xs rounded-xl';

    const iconBoxClass = 'h-full aspect-square';

    // 1. Solid variant: solid filled background (not outline)
    const solidStyle =
      'bg-foreground text-background hover:bg-foreground/90 shadow-xs border border-transparent';

    // 2. Dashed variant: dashed line border, morphs to solid on hover
    const dashedStyle =
      'bg-background text-foreground border border-dashed border-input hover:border-solid hover:border-foreground hover:bg-accent hover:text-accent-foreground shadow-xs';

    const variantClasses: Record<string, string> = {
      cta: 'bg-[#52FF1A] text-black border border-black/20 hover:bg-[#42e012] hover:shadow-[0_0_20px_rgba(82,255,26,0.4)] shadow-sm font-bold',
      solid: solidStyle,
      outline:
        'bg-background text-foreground border border-solid border-input hover:border-foreground hover:bg-accent hover:text-accent-foreground shadow-xs',
      dashed: dashedStyle,
      secondary: dashedStyle,
      danger:
        'bg-transparent text-destructive border border-destructive/40 hover:bg-destructive hover:text-white hover:border-destructive shadow-xs',
    };


    // 360deg spin while expanding, unrotated/upright at both idle (0deg) and hovered (360deg)
    const iconAnimClass =
      rotateIcon !== false
        ? isExpanded
          ? 'rotate-[360deg]'
          : 'rotate-0'
        : isExpanded
        ? 'translate-x-0.5'
        : 'translate-x-0';

    const defaultIcon = (
      <svg
        className={isMicro ? 'w-3.5 h-3.5' : 'w-4 h-4'}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
      </svg>
    );

    const iconNode = (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${iconBoxClass}`}
      >
        <span
          className={`inline-flex items-center justify-center transition-transform duration-500 ease-out ${iconAnimClass}`}
        >
          {icon || defaultIcon}
        </span>
      </span>
    );

    const labelNode = (
      <span
        className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,padding] duration-300 ease-out select-none ${
          isExpanded
            ? expandDirection === 'right'
              ? isMicro ? 'max-w-[200px] opacity-100 pr-2.5' : 'max-w-[200px] opacity-100 pr-3.5'
              : isMicro ? 'max-w-[200px] opacity-100 pl-2.5' : 'max-w-[200px] opacity-100 pl-3.5'
            : expandDirection === 'right'
            ? 'max-w-0 opacity-0 pr-0'
            : 'max-w-0 opacity-0 pl-0'
        }`}
      >
        {label}
      </span>
    );

    return (
      <Tag
        ref={ref}
        href={href && !disabled ? href : undefined}
        type={!href ? type : undefined}
        disabled={!href && disabled ? true : undefined}
        aria-disabled={disabled ? 'true' : undefined}
        aria-label={label}
        onMouseEnter={expand}
        onMouseLeave={collapse}
        onFocus={expand}
        onBlur={collapse}
        onTouchStart={expand}
        onTouchEnd={collapse}
        className={[
          'group relative inline-flex items-center font-bold tracking-wider uppercase select-none cursor-pointer overflow-hidden transition-[background-color,border-color,box-shadow,color] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          sizeClasses,
          variantClasses[variant] || variantClasses.solid,
          disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {expandDirection === 'right' ? (
          <>
            {iconNode}
            {labelNode}
          </>
        ) : (
          <>
            {labelNode}
            {iconNode}
          </>
        )}
      </Tag>
    );
  }
);

HoverExpandButton.displayName = 'HoverExpandButton';
