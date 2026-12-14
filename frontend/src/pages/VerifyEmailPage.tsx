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
  const [resending, setResending] = useState(false);
  const [success, setSuccess] = useState('');
  const [resendMessage, setResendMessage] = useState('');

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

  const resend = async () => {
    setError('');
    setResendMessage('');
    if (!isValidEmail(email)) {
      setError('Enter the email address you used to sign up.');
      return;
    }

    setResending(true);
    try {
      await authService.resendVerificationEmail(email.trim());
      setResendMessage('If an account is awaiting verification for that email, a new code has been sent.');
      setToken('');
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout>
      <div className="card-elevated p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md text-light-on-surface">Verify your email</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Paste the verification token from your email. Enter your email address to resend the code if needed.
          </p>
        </header>
        {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
        {success && (
          <Alert variant="success" title="Email verified">
            {success} You can sign in now.
          </Alert>
        )}
        {resendMessage && <Alert variant="success">{resendMessage}</Alert>}
        <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
          <TextField
            label="Verification token"
            placeholder="Paste the token from your email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <TextField
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" loading={busy}>Verify email</Button>
        </form>
        <Button type="button" variant="secondary" loading={resending} onClick={resend}>
          Resend verification code
        </Button>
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
