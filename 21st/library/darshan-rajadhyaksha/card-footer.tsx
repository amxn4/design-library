import { type ComponentProps } from "react";
import { tv } from "tailwind-variants";

export type CardFooterProps = ComponentProps<"div">;

const cardFooterStyles = tv({
  base: "flex items-center gap-2 px-4 pt-3 pb-4",
});

const CardFooter = ({ className, children, ...rest }: CardFooterProps) => {
  return (
    <div {...rest} className={cardFooterStyles({ class: className })}>
      {children}
    </div>
  );
};

export default CardFooter;
