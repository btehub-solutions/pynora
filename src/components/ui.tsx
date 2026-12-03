import type { ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function ArrowIcon() {
  return (
    <svg className="arrow-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none">
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
    </svg>
  );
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
