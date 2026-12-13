import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '@/components/layout';
import { Alert, Button, TextField, apiErrorMessage } from '@/components/ui';
import { authService } from '@/lib/services';
import { isValidEmail } from '@/lib/validation';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      await authService.forgotPassword({ email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <div className="card-elevated p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md text-light-on-surface">Forgot your password?</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Enter the email on your Haven account and we will send reset instructions.
          </p>
        </header>
        {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
        {sent && (
          <Alert variant="success" title="Check your inbox">
            If an account exists for {email.trim()}, we sent a reset token. Use it on the reset password screen.
          </Alert>
        )}
        <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
          <TextField
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" loading={busy} disabled={sent}>
            {sent ? 'Reset link sent' : 'Send reset instructions'}
          </Button>
        </form>
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <Link to="/reset-password" className="font-label text-label-md text-light-primary hover:underline">
            I already have a reset token
          </Link>
          <Link to="/login" className="font-label text-label-md text-light-primary hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
