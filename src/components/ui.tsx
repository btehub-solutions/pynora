import type { ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ArrowRight } from "pixelarticons/react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function ArrowIcon() {
  return <ArrowRight className="arrow-icon" shapeRendering="crispEdges" aria-hidden="true" />;
}

export function Button({ children, className = "", variant = "primary", ...props }: ButtonProps) {
  return (
    <button className={`button button-${variant} ${className}`.trim()} type="button" {...props}>
      <span>{children}</span>
      <ArrowIcon />
    </button>
  );
}

export function Tag({ active = false, children }: { active?: boolean; children: React.ReactNode }) {
  return (
    <button className={`tag${active ? " tag-active" : ""}`} type="button">
      {children}
    </button>
  );
}

type FieldProps = {
  as?: "input" | "textarea";
  label: string;
  required?: boolean;
} & InputHTMLAttributes<HTMLInputElement> &
  TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Field({ as = "input", label, required, id, ...props }: FieldProps) {
  const fieldId = id ?? `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <label className="field" htmlFor={fieldId}>
      <span>
        {label}
        {required && <b aria-hidden="true">*</b>}
      </span>
      {as === "textarea" ? (
        <textarea
          id={fieldId}
          required={required}
          {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={fieldId}
          required={required}
          {...(props as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
    </label>
  );
}

export function PixelMark({ size = "small" }: { size?: "small" | "large" }) {
  return (
    <span className={`pixel-mark pixel-mark-${size}`} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
