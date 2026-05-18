import type { SelectHTMLAttributes } from "react";

type Option = { value: string; label: string };

type SelectProps = {
  label: string;
  name: string;
  options: Option[];
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "name" | "className">;

export function Select({ label, name, options, ...rest }: SelectProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={name}>
        {label}
      </label>
      <select id={name} name={name} {...rest}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
