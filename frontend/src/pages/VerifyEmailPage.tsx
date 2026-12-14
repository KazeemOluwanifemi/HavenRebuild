import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '@/components/layout';
import { Alert, Button, TextField, apiErrorMessage } from '@/components/ui';
import { authService } from '@/lib/services';
import { isValidEmail } from '@/lib/validation';

export default function VerifyEmailPage() {
  const location = useLocation() as { state?: { email?: string } };
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [email, setEmail] = useState(location.state?.email ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!token.trim()) {
      setError('Paste the verification token from your email.');
      return;
    }
    if (email.trim() && !isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      const message = await authService.verifyEmail({ token: token.trim(), email: email.trim() || undefined });
      setSuccess(typeof message === 'string' ? message : 'Your email has been verified. You can sign in now.');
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
          <h1 className="font-headline text-headline-md text-light-on-surface">Verify your email</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Paste the verification token from the email we sent you. Adding your email is optional but helps match your account.
          </p>
        </header>
        {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
        {success && (
          <Alert variant="success" title="Email verified">
            {success} You can sign in now.
          </Alert>
        )}
        <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
          <TextField
            label="Verification token"
            placeholder="Paste the token from your email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <TextField
            label="Email address (optional)"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" loading={busy}>Verify email</Button>
        </form>
        <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <Button variant="secondary" onClick={() => navigate(success ? '/login' : '/login')} disabled={!success}>
            Continue to sign in
          </Button>
          <Link to="/login" className="font-label text-label-md text-light-primary hover:underline text-center">
            Back to sign in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
