import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type * as React from "react";

// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// label.tsx
function Label({ className, ...props }: React.ComponentProps<"label">) {
    return (<label data-slot="label" className={cn("flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50", className)} {...props}/>);
}
export { Label as Label };

