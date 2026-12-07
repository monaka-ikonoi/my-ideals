import { useState, type ComponentProps } from 'react';

type IntegerInputProps = Omit<
  ComponentProps<'input'>,
  'type' | 'min' | 'max' | 'value' | 'defaultValue' | 'onChange'
> & {
  value: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
  onCommit?: (value: number) => void;
};

export function IntegerInput({
  value,
  min,
  max,
  onChange,
  onCommit,
  onBlur,
  ...props
}: IntegerInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  const parseInteger = (text: string): number | null => {
    if (!/^-?\d+$/.test(text)) return null;
    const number = Number(text);
    if (!Number.isSafeInteger(number)) return null;
    if (min !== undefined && number < min) return null;
    if (max !== undefined && number > max) return null;
    return number;
  };

  return (
    <input
      {...props}
      type="number"
      min={min}
      max={max}
      value={draft ?? String(value)}
      onChange={event => {
        const text = event.currentTarget.value;
        const integer = parseInteger(text);
        if (integer !== null && onChange) {
          setDraft(null);
          onChange(integer);
        } else {
          setDraft(text);
        }
      }}
      onBlur={event => {
        const integer = parseInteger(event.currentTarget.value);
        setDraft(null);
        if (integer !== null) {
          onChange?.(integer);
          onCommit?.(integer);
        }
        onBlur?.(event);
      }}
    />
  );
}
