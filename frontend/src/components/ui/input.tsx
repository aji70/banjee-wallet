"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  fieldControlClass,
  fieldErrorClass,
  fieldHintClass,
  fieldLabelClass,
} from "@/components/ui/field-styles";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  /** Rendered inside the field on the right (e.g. a verified tick or unit). */
  trailing?: React.ReactNode;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, wrapperClassName, label, error, hint, trailing, id, ...props }, ref) => {
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    return (
      <div className={cn("w-full", wrapperClassName)}>
        {label && (
          <label htmlFor={inputId} className={fieldLabelClass}>
            {label}
          </label>
        )}
        <div className="relative">
          <input
            id={inputId}
            ref={ref}
            aria-invalid={error ? true : undefined}
            aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
            className={cn(fieldControlClass, trailing ? "pr-11" : null, className)}
            {...props}
          />
          {trailing && (
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-fg-muted">
              {trailing}
            </span>
          )}
        </div>
        {error ? (
          <p id={errorId} className={fieldErrorClass}>
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className={fieldHintClass}>
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";
