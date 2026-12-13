import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '@/components/layout';
import { Alert, Button, PasswordRuleList, TextField, apiErrorMessage } from '@/components/ui';
import { authService } from '@/lib/services';
import { isPasswordValid } from '@/lib/validation';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(params.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!token.trim()) {
      setError('Paste the reset token from your email.');
      return;
    }
    if (!isPasswordValid(password)) {
      setError('Password does not meet all requirements below.');
      return;
    }
    setBusy(true);
    try {
      await authService.resetPassword({ token: token.trim(), password });
      setDone(true);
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
          <h1 className="font-headline text-headline-md text-light-on-surface">Reset your password</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Paste the reset token from your email and choose a new password.
          </p>
        </header>
        {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
        {done && (
          <Alert variant="success" title="Password updated">
            Your password has been changed. Sign in with your new password.
          </Alert>
        )}
        <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
          <TextField
            label="Reset token"
            placeholder="Paste the token from your email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">New password</span>
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field-input"
            />
            <PasswordRuleList password={password} />
          </label>
          <Button type="submit" loading={busy} disabled={done}>
            {done ? 'Password updated' : 'Reset password'}
          </Button>
        </form>
        <div className="pt-gutter-sm border-t border-light-outline-variant text-center">
          <Link to="/login" className="font-label text-label-md text-light-primary hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
