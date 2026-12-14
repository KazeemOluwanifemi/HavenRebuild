import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { AlertTriangle, Check, Loader2, Info, X, XCircle } from 'lucide-react';
import { ApiError } from '@/lib/api';

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="font-body text-body-sm text-light-error">{message}</span>;
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextField({ label, error, hint, id, ...props }: TextFieldProps) {
  const inputId = id ?? props.name ?? label.replace(/\s+/g, '-').toLowerCase();
  return (
    <label htmlFor={inputId} className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-md text-light-on-surface">{label}</span>
      <input
        id={inputId}
        {...props}
        aria-invalid={!!error || undefined}
        className={`field-input ${error ? 'field-input-error' : ''}`}
      />
      {hint && !error && <span className="font-body text-body-sm text-light-on-surface-variant">{hint}</span>}
      <FieldError message={error} />
    </label>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  options: { value: string; label: string }[];
};

export function SelectField({ label, error, options, id, ...props }: SelectFieldProps) {
  const selectId = id ?? props.name ?? label.replace(/\s+/g, '-').toLowerCase();
  return (
    <label htmlFor={selectId} className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-md text-light-on-surface">{label}</span>
      <select
        id={selectId}
        {...props}
        className={`field-input appearance-none bg-[right_12px_center] ${error ? 'field-input-error' : ''}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FieldError message={error} />
    </label>
  );
}

type AlertVariant = 'error' | 'success' | 'info' | 'warning';

const alertStyles: Record<AlertVariant, string> = {
  error: 'bg-light-error-container text-light-on-error-container border-light-error/20',
  success: 'bg-success-container text-on-success-container border-success/20',
  info: 'bg-info-container text-on-info-container border-info/20',
  warning: 'bg-warning-container text-on-warning-container border-warning/20',
};

function alertIcon(variant: AlertVariant) {
  const cls = 'w-5 h-5 shrink-0 mt-0.5';
  switch (variant) {
    case 'error': return <XCircle className={cls} aria-hidden="true" />;
    case 'success': return <Check className={cls} aria-hidden="true" />;
    case 'warning': return <AlertTriangle className={cls} aria-hidden="true" />;
    default: return <Info className={cls} aria-hidden="true" />;
  }
}

export function Alert({
  variant = 'info',
  title,
  children,
  onClose,
}: {
  variant?: AlertVariant;
  title?: string;
  children?: ReactNode;
  onClose?: () => void;
}) {
  return (
    <div role="alert" className={`flex items-start gap-gutter-sm p-gutter-md rounded-md border ${alertStyles[variant]}`}>
      {alertIcon(variant)}
      <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
        {title && <span className="font-label text-label-lg">{title}</span>}
        {children && <div className="font-body text-body-sm break-words">{children}</div>}
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss" className="p-0.5 rounded hover:bg-black/5">
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function apiErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return 'Something went wrong. Please try again.';
}

export function Spinner({ className = 'w-5 h-5' }: { className?: string }) {
  return <Loader2 className={`${className} animate-spin`} aria-hidden="true" />;
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-gutter-sm py-section text-light-on-surface-variant">
      <Spinner />
      <span className="font-body text-body-md">{label}</span>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center gap-gutter-xs py-section px-gutter-lg text-center">
      <span className="font-label text-label-lg text-light-on-surface">{title}</span>
      {description && <span className="font-body text-body-sm text-light-on-surface-variant max-w-md">{description}</span>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-gutter-md py-section px-gutter-lg text-center">
      <Alert variant="error" title="Something went wrong">
        {message}
      </Alert>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary">
          Try again
        </button>
      )}
    </div>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
};

export function Button({ loading, variant = 'primary', children, className = '', disabled, ...props }: ButtonProps) {
  const variantCls =
    variant === 'primary' ? 'btn-primary' : variant === 'secondary' ? 'btn-secondary' : variant === 'danger' ? 'btn-danger' : 'btn-ghost';
  return (
    <button {...props} disabled={disabled || loading} className={`${variantCls} ${className}`}>
      {loading && <Spinner className="w-4 h-4" />}
      {children}
    </button>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger,
  onConfirm,
  onCancel,
  busy,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="absolute inset-0 bg-brand-navy/50" onClick={onCancel} aria-hidden="true" />
      <div className="relative card-elevated p-gutter-lg w-full max-w-md flex flex-col gap-gutter-md">
        <h2 id="confirm-title" className="font-headline text-headline-md text-light-on-surface">
          {title}
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">{description}</p>
        <div className="flex justify-end gap-gutter-sm mt-gutter-sm">
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={danger ? 'btn-danger' : 'btn-primary'}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy && <Spinner className="w-4 h-4" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SectionCard({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card-elevated p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-on-surface">{title}</h2>
          {description && <p className="font-body text-body-md text-light-on-surface-variant">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-gutter-sm">{actions}</div>}
      </header>
      {children}
    </section>
  );
}

export function StatusChip({ status }: { status?: string }) {
  if (!status) return <span className="chip border-light-outline-variant text-light-on-surface-variant">—</span>;
  const s = status.toUpperCase();
  const cls =
    s === 'ACTIVE' || s === 'ACCEPTED' || s === 'ELIGIBLE' || s === 'VERIFIED'
      ? 'border-success/30 bg-success-container text-on-success-container'
      : s === 'PENDING' || s === 'REQUESTED'
        ? 'border-warning/30 bg-warning-container text-on-warning-container'
        : s === 'REVOKED' || s === 'REJECTED' || s === 'EXPIRED' || s === 'CANCELLED'
          ? 'border-light-error/30 bg-light-error-container text-light-on-error-container'
          : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant';
  return <span className={`chip ${cls}`}>{s.replace(/_/g, ' ').toLowerCase()}</span>;
}

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded border border-light-outline-variant">
      <table className="w-full text-left border-collapse min-w-[640px]">{children}</table>
    </div>
  );
}

export function Th({ children }: { children: ReactNode }) {
  return (
    <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant border-b border-light-outline-variant bg-light-surface-container-low">
      {children}
    </th>
  );
}

export function Td({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <td className={`px-gutter-md py-gutter-sm font-body text-body-md border-b border-light-outline-variant/60 ${className}`}>{children}</td>;
}

export function LabeledIdField({
  label,
  value,
  onChange,
  placeholder = 'Numeric ID',
  hint,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
}) {
  return (
    <TextField
      label={label}
      type="number"
      min={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      hint={hint}
      error={error}
    />
  );
}

export function PasswordRuleList({ password }: { password: string }) {
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', ok: /[a-z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
    { label: 'Special character', ok: /[^A-Za-z0-9]/.test(password) },
  ];
  return (
    <ul className="grid grid-cols-2 gap-gutter-xs font-body text-body-sm">
      {checks.map((c) => (
        <li key={c.label} className={`flex items-center gap-gutter-xs ${c.ok ? 'text-success' : 'text-light-on-surface-variant'}`}>
          {c.ok ? <Check className="w-4 h-4" aria-hidden="true" /> : <span className="w-4 h-4 rounded-full border border-current inline-block" aria-hidden="true" />}
          {c.label}
        </li>
      ))}
    </ul>
  );
}
