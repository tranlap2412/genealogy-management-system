import { cn } from "@/lib/utils/index";
import * as LabelPrimitive from "@radix-ui/react-label";
import * as React from "react";

export interface LabelProps extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> { }

const Label = React.forwardRef<React.ElementRef<typeof LabelPrimitive.Root>, LabelProps>(({ className, ...props }, ref) => {
  return (
    <LabelPrimitive.Root
      ref={ref}
      className={cn("text-[12px] sm:text-sm font-medium text-wood-dark leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", className)}
      {...props}
    />
  );
});

Label.displayName = "Label";

export { Label };

