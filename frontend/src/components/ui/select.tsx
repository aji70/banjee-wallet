"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  fieldControlClass,
  fieldErrorClass,
  fieldHintClass,
  fieldLabelClass,
} from "@/components/ui/field-styles";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, children, ...props }, ref) => {
    const autoId = React.useId();
    const selectId = id ?? autoId;
    const noteId = error || hint ? `${selectId}-note` : undefined;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className={fieldLabelClass}>
            {label}
          </label>
        )}
        <select
          id={selectId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={noteId}
          className={cn(fieldControlClass, className)}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p id={noteId} className={fieldErrorClass}>
            {error}
          </p>
        ) : hint ? (
          <p id={noteId} className={fieldHintClass}>
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);
Select.displayName = "Select";
