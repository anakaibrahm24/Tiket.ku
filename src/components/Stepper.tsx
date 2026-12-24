import { cn } from "@/lib/utils";

interface StepperProps {
  steps: string[];
  activeIndex: number;
  className?: string;
}

export const Stepper = ({ steps, activeIndex, className = "" }: StepperProps) => {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      {steps.map((step, index) => {
        const active = index === activeIndex;
        const done = index < activeIndex;
        return (
          <div key={step} className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full font-label text-label-md transition-colors duration-150 ease-out motion-reduce:transition-none",
                done || active
                  ? "bg-brand-blue text-light-on-primary"
                  : "bg-light-surface-container-high text-light-outline"
              )}
            >
              {index + 1}
            </span>
            <span
              className={cn(
                "font-body text-body-md transition-colors duration-150 ease-out motion-reduce:transition-none",
                active ? "text-light-on-surface" : "text-light-outline"
              )}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default Stepper;
