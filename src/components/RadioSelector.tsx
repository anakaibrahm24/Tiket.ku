import { cn } from "@/lib/utils";
import { useId } from "react";

interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

interface RadioSelectorProps {
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  name?: string;
  className?: string;
}

export const RadioSelector = ({
  options,
  value,
  onChange,
  name,
  className = "",
}: RadioSelectorProps) => {
  const generatedName = useId();
  const groupName = name ?? generatedName;

  return (
    <fieldset className={cn("flex flex-col gap-3", className)}>
      {options.map((option) => {
        const active = option.value === value;
        const optionId = `${groupName}-${option.value}`;
        return (
          <label
            key={option.value}
            htmlFor={optionId}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors duration-150 ease-out motion-reduce:transition-none focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-blue",
              active
                ? "border-brand-blue bg-brand-tint"
                : "border-light-outline-variant bg-light-surface-bright hover:border-brand-blue"
            )}
          >
            <input
              id={optionId}
              type="radio"
              name={groupName}
              value={option.value}
              checked={active}
              onChange={() => onChange(option.value)}
              className="mt-1 h-4 w-4 shrink-0 accent-brand-blue"
            />
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-light-on-surface">
                {option.label}
              </span>
              {option.description ? (
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {option.description}
                </span>
              ) : null}
            </div>
          </label>
        );
      })}
    </fieldset>
  );
};

export default RadioSelector;