import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 dark:ring-offset-neutral-950 dark:focus-visible:ring-neutral-300",
  {
    variants: {
      variant: {
        default:
          "bg-neutral-900 text-neutral-50 hover:bg-neutral-900/90 dark:bg-neutral-50 dark:text-neutral-900 dark:hover:bg-neutral-50/90",
        destructive:
          "bg-red-500 text-neutral-50 hover:bg-red-500/90 dark:bg-red-900 dark:text-neutral-50 dark:hover:bg-red-900/90",
        outline:
          "border border-neutral-200 bg-white hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-800 dark:hover:text-neutral-50",
        secondary:
          "bg-neutral-100 text-neutral-900 hover:bg-neutral-100/80 dark:bg-neutral-800 dark:text-neutral-50 dark:hover:bg-neutral-800/80",
        ghost:
          "hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-50",
        link: "text-neutral-900 underline-offset-4 hover:underline dark:text-neutral-50",
        transparent:
          "bg-primaryBlack border border-[#e3ff00] text-primaryColor rounded-full",
        base: "relative uppercase bg-gradient-to-r from-neutral-300 from-5% to-transparent to-80% border border-neutral-100 justify-end text-white w-40 rounded-full before:w-3 before:h-3 before:rounded-full before:absolute before:top-3 before:left-3 before:bg-white hover:to-neutral-300 hover:text-primaryBlack transition-all text-sm",
        green: "relative uppercase bg-gradient-to-r from-[#e3ff00] from-5% to-transparent to-80% border border-[#e3ff00] justify-end text-white w-40 rounded-full before:w-3 before:h-3 before:rounded-full before:absolute before:top-[1.15rem] before:left-3 before:bg-white hover:to-[#e3ff00] hover:text-primaryBlack transition-all text-sm",
        auth: "relative uppercase bg-gradient-to-r from-neutral-300 from-5% to-transparent to-80% border border-neutral-100 justify-end text-white w-40 rounded-full before:w-3 before:h-3 before:rounded-full before:absolute before:top-[1.15rem] before:left-3 before:bg-white hover:to-neutral-300 hover:text-primaryBlack transition-all text-sm",
        cancel: "relative uppercase bg-gradient-to-r from-red-500 from-5% to-transparent to-80% border border-red-400 justify-end text-white w-36 rounded-full before:w-3 before:h-3 before:rounded-full before:absolute before:top-3 before:left-3 before:bg-red-600 hover:to-red-400 hover:text-primaryBlack transition-all text-sm",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
