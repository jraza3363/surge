import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps, SVGMotionProps, Variant } from "motion/react";
import React from "react";

type Direction = "up" | "down" | "left" | "right" | "fade";

const generateVariants = (
  direction: Direction
): { hidden: Variant; visible: Variant } => {
  if (direction === "fade") {
    return {
      hidden: {
        filter: "blur(10px)",
        opacity: 0,
      },
      visible: {
        filter: "blur(0px)",
        opacity: 1,
        transition: {
          duration: 0.5,
          ease: "easeOut",
        },
      },
    };
  }

  const axis = direction === "left" || direction === "right" ? "x" : "y";
  const value = direction === "right" || direction === "down" ? 50 : -50;

  return {
    hidden: {
      filter: "blur(10px)",
      opacity: 0,
      [axis]: value,
    },
    // @ts-ignore
    visible: {
      filter: "blur(0px)",
      opacity: 1,
      [axis]: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };
};

const defaultViewport = { amount: 0.3, margin: "0px 0px -200px 0px" };
type MotionComponentProps = HTMLMotionProps<any> & SVGMotionProps<any>;

interface ScrollElementProps extends Omit<MotionComponentProps, "children"> {
  children: React.ReactNode;
  className?: string;
  variants?: {
    hidden?: any;
    visible?: any;
  };
  viewport?: {
    amount?: number;
    margin?: string;
    once?: boolean;
  };
  delay?: number;
  direction?: Direction;
}

function ScrollElement({
  children,
  className,
  variants,
  viewport = defaultViewport,
  delay = 0,
  direction = "up",
  ...rest
}: ScrollElementProps) {
  const baseVariants = variants || generateVariants(direction);
  const modifiedVariants = {
    hidden: baseVariants.hidden,
    visible: {
      ...baseVariants.visible,
      transition: {
        ...baseVariants.visible.transition,
        delay,
      },
    },
  };

  return (
    <motion.div
      whileInView="visible"
      initial="hidden"
      variants={modifiedVariants}
      viewport={viewport}
      className={cn(className)}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export default ScrollElement;
