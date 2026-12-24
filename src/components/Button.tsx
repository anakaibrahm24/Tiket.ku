import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  children?: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "icon" | "oauth";
  icon?: ReactNode;
  size?: "md" | "sm";
}

export const Button = ({
  label,
  children,
  variant = "primary",
  icon,
  className = "",
  type = "button",
  size = "md",
  ...props
}: ButtonProps) => {
  const sizeClass = size === "sm" ? "px-4 py-2.5" : "px-6 py-3";
  const variants: Record<string, string> = {
    primary: "bg-brand-blue hover:bg-brand-deep text-light-on-primary rounded-lg",
    secondary:
      "bg-light-surface-bright hover:bg-light-surface-container-high text-light-on-surface border border-light-outline-variant rounded-lg",
    outline:
      "bg-transparent hover:bg-light-surface-container-highest text-brand-blue border border-brand-blue rounded-lg",
    ghost:
      "bg-transparent hover:bg-light-surface-container-highest text-light-on-surface rounded-lg",
    icon: "bg-transparent hover:bg-light-surface-container-highest text-light-on-surface rounded-lg p-2",
    oauth: "bg-light-surface-container-lowest hover:bg-light-surface-container-high text-light-on-surface border border-light-outline-variant rounded-lg w-full",
  };

  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-label text-label-lg transition-colors duration-150 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
        variant !== "icon" && variant !== "oauth" ? sizeClass : "",
        variants[variant],
        className
      )}
      {...props}
    >
      {children ?? label}
      {icon}
    </button>
  );
};

export default Button;
