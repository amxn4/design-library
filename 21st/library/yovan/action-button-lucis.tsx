import React, { forwardRef } from 'react';

export interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement | HTMLAnchorElement> {
  variant?: 'cta' | 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'micro' | 'sm' | 'md' | 'lg';
  rounded?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  href?: string;
  asChild?: boolean;
}

const SHAKE_ANIMATION = `
@keyframes action-btn-shake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-4px); }
  40%, 80% { transform: translateX(4px); }
}
.action-btn-shake {
  animation: action-btn-shake 0.4s cubic-bezier(.36,.07,.19,.97) both;
}

@keyframes action-btn-pulse {
  0% {
    box-shadow: 0 0 12px rgba(82, 255, 26, 0.35), 0 0 0 0 rgba(82, 255, 26, 0.55);
  }
  50% {
    box-shadow: 0 0 20px rgba(82, 255, 26, 0.5), 0 0 0 8px rgba(82, 255, 26, 0);
  }
  100% {
    box-shadow: 0 0 12px rgba(82, 255, 26, 0.35), 0 0 0 0 rgba(82, 255, 26, 0);
  }
}
.action-btn-pulse {
  animation: action-btn-pulse 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

/* Custom physics for the click interaction */
.action-btn-physics {
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.2s, color 0.2s, border-color 0.2s, opacity 0.2s;
}
.action-btn-physics:active {
  transform: scale(0.95);
  transition: none !important;
}
`;

export const ActionButton = forwardRef<any, ActionButtonProps>(
  (
    {
      variant = 'cta',
      size = 'md',
      rounded = false,
      isLoading = false,
      isError = false,
      href,
      className = '',
      children,
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const Tag = href ? 'a' : 'button';
    const isMicro = size === 'micro';
    const isRounded = rounded || isMicro;
    const isDisabled = disabled || isLoading;

    // Notice we removed Tailwind's transitions and replaced them with 'action-btn-physics'
    const baseStyles =
      'action-btn-physics whitespace-nowrap uppercase relative inline-flex items-center justify-center leading-none select-none no-underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#52FF1A] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-950 font-bold';

    const disabledStyles = isDisabled
      ? 'opacity-50 cursor-not-allowed pointer-events-none'
      : '';

    const sizeStyles = {
      micro: 'w-8 h-8 min-w-[32px] min-h-[32px] p-0 text-xs shrink-0',
      sm: 'px-5 py-2.5 text-xs tracking-wider',
      md: 'px-7 py-3.5 text-sm sm:text-base tracking-wider',
      lg: 'px-9 py-4 text-base sm:text-lg tracking-widest',
    };

    const variantStyles = {
      cta: 'bg-[#52FF1A] text-black action-btn-pulse hover:bg-[#42e012] hover:shadow-[0_0_20px_rgba(82,255,26,0.35)] border-none',
      primary: 'bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 border-none',
      secondary: `bg-transparent text-neutral-900 dark:text-neutral-100 border border-neutral-400 dark:border-neutral-600 hover:border-solid hover:border-neutral-950 dark:hover:border-white hover:bg-neutral-900/5 dark:hover:bg-white/10 ${
        isMicro ? 'border-solid' : 'border-dashed'
      }`,
      ghost: 'bg-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60 border border-transparent',
      danger: 'bg-transparent text-red-600 dark:text-red-400 border border-red-300 dark:border-red-800/80 hover:bg-red-600 hover:text-white hover:border-red-600',
    };

    const errorStyles = isError
      ? 'bg-red-600 !text-white border-red-600 hover:bg-red-700 action-btn-shake shadow-[0_0_15px_rgba(220,38,38,0.5)]'
      : '';

    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: SHAKE_ANIMATION }} />
        <Tag
          ref={ref}
          href={href && !isDisabled ? href : undefined}
          type={!href ? type : undefined}
          disabled={!href && isDisabled ? true : undefined}
          aria-disabled={isDisabled ? 'true' : undefined}
          tabIndex={isDisabled ? -1 : undefined}
          className={[
            baseStyles,
            sizeStyles[size],
            !isError ? variantStyles[variant] : '',
            errorStyles,
            disabledStyles,
            isRounded ? 'rounded-[8px]' : 'rounded-none',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        >
          {isLoading && (
            <span className="absolute inset-0 flex items-center justify-center">
              <svg
                className="animate-spin h-4 w-4 text-current"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </span>
          )}
          <span className={`flex items-center gap-2 transition-opacity duration-200 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
            {children}
          </span>
        </Tag>
      </>
    );
  }
);

ActionButton.displayName = 'ActionButton';