import { forwardRef } from "react";
import { cn } from "@/components/ui/textarea-utils/cn";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn("mcpe-textarea", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

export default Textarea;
