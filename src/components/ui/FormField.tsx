import React from 'react';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
}) => {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-[11px] font-bold uppercase tracking-[0.06em] text-charcoal-muted"
      >
        {label}
        {required && <span className="text-semantic-error ml-0.5">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-semantic-error">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-charcoal-muted">{hint}</p>
      ) : null}
    </div>
  );
};

interface AmountInputProps {
  id?: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  min?: number;
  autoFocus?: boolean;
}

export const AmountInput: React.FC<AmountInputProps> = ({
  id,
  value,
  onChange,
  placeholder = '0',
  required = true,
  min = 1,
  autoFocus = false,
}) => {
  return (
    <div className="relative flex items-center">
      <span className="absolute left-3.5 text-xl font-bold text-forest select-none pointer-events-none">
        ₹
      </span>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        step="1"
        required={required}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-4 py-3 rounded-xl border border-borderline bg-white text-2xl font-bold text-charcoal tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald focus:border-forest transition min-h-[52px]"
      />
    </div>
  );
};
