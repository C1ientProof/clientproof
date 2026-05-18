import type { InputHTMLAttributes } from "react";

type TextFieldProps = {
  label: string;
  name: string;
  help?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "className">;

export function TextField({ label, name, help, ...rest }: TextFieldProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={name}>
        {label}
      </label>
      <input id={name} name={name} className="field__control" {...rest} />
      {help ? <span className="field__help">{help}</span> : null}
    </div>
  );
}
