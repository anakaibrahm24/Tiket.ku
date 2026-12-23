import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { InputHTMLAttributes, useState } from "react";
import { Link } from "react-router-dom";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  className?: string;
  labelName: string;
  error?: string;
  required?: boolean;
  showForgotPasswordLink?: boolean;
  forgotPasswordPath?: string;
}

export const InputField = ({
  className = "",
  labelName,
  error,
  required = false,
  showForgotPasswordLink = false,
  forgotPasswordPath = "#",
  type = "text",
  id,
  ...props
}: InputFieldProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputId = id || labelName.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="font-label text-label-lg text-light-on-surface">
          {labelName}
          {required ? <span className="text-danger"> *</span> : null}
        </label>
        {isPassword && showForgotPasswordLink ? (
          <Link
            to={props.disabled ? "#" : forgotPasswordPath}
            className="cursor-pointer font-label text-label-md text-brand-blue hover:text-brand-deep"
          >
            Lupa kata sandi?
          </Link>
        ) : null}
      </div>

      <div className="relative flex items-center">
        <input
          id={inputId}
          type={isPassword ? (showPassword ? "text" : "password") : type}
          className={cn(
            "h-11 w-full rounded-lg border border-light-outline-variant bg-light-surface-bright px-3.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline transition-colors duration-150 ease-out motion-reduce:transition-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue focus:outline-none",
            error && "border-danger focus:border-danger focus:ring-danger",
            props.disabled && "cursor-not-allowed opacity-50",
            className
          )}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() =>
              props.disabled ? undefined : setShowPassword((prev) => !prev)
            }
            className={cn(
              "absolute right-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-light-outline hover:text-light-on-surface transition-colors duration-150 ease-out motion-reduce:transition-none",
              props.disabled && "cursor-not-allowed opacity-50"
            )}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="font-label text-label-md text-danger" role="alert">
          {error}
        </p>
      ) : (
        <div className="h-5" aria-hidden="true" />
      )}
    </div>
  );
};

export default InputField;
