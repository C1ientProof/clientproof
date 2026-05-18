"use client";

import { useEffect, useRef } from "react";
import type { TextareaHTMLAttributes } from "react";

type TextAreaProps = {
  label: string;
  name: string;
  help?: string;
  minRows?: number;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "className">;

export function TextArea({ label, name, help, minRows = 3, value, ...rest }: TextAreaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <div className="field">
      <label className="field__label" htmlFor={name}>
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        ref={ref}
        rows={minRows}
        value={value}
        {...rest}
      />
      {help ? <span className="field__help">{help}</span> : null}
    </div>
  );
}
