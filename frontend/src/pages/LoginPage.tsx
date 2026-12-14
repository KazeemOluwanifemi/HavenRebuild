import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '@/components/layout';
import { Alert, Button, PasswordRuleList, TextField, apiErrorMessage } from '@/components/ui';
import { ApiError } from '@/lib/api';
import { useSession } from '@/lib/session';
import { authService, type AccountType } from '@/lib/services';
import { isPasswordValid, isValidEmail } from '@/lib/validation';

type Mode = 'signin' | 'signup';

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>('signin');
  return (
    <AuthLayout>
      <div className="card-elevated p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <div role="tablist" aria-label="Authentication mode" className="grid grid-cols-2 p-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => setMode('signin')}
            className={`min-h-[40px] rounded font-label text-label-lg transition-colors duration-state-change ${
              mode === 'signin'
                ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => setMode('signup')}
            className={`min-h-[40px] rounded font-label text-label-lg transition-colors duration-state-change ${
              mode === 'signup'
                ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Create account
          </button>
        </div>
        {mode === 'signin' ? <SignInPanel /> : <SignUpPanel />}
      </div>
    </AuthLayout>
  );
}

function SignInPanel() {
  const { signIn } = useSession();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    const next: Record<string, string> = {};
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    if (Object.keys(next).length) {
      setFieldErrors(next);
      return;
    }
    setBusy(true);
    try {
      const data = await authService.login({ email: email.trim(), password });
      signIn(data.token, data.user);
      const from = location.state?.from;
      navigate(from && from !== '/login' ? from : '/workspaces', { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err));
      if (err instanceof ApiError) setFieldErrors(err.fieldErrors);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Sign in" className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-md text-light-on-surface">Welcome back to Haven</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Sign in to access your patient portal or organization workspace.
        </p>
      </header>
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@organization.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface">Password</span>
            <Link to="/forgot-password" className="font-label text-label-md text-light-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!fieldErrors.password || undefined}
            className={`field-input ${fieldErrors.password ? 'field-input-error' : ''}`}
          />
          {fieldErrors.password && <span className="font-body text-body-sm text-light-error">{fieldErrors.password}</span>}
        </div>
        <Button type="submit" loading={busy}>Sign in to Haven</Button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
        <Link to="/verify-email" className="font-label text-label-md text-light-primary hover:underline">
          Verify email address
        </Link>
        <Link to="/reset-password" className="font-label text-label-md text-light-primary hover:underline">
          I have a reset token
        </Link>
      </div>
    </section>
  );
}

function SignUpPanel() {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<AccountType>('PATIENT');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [invitationToken, setInvitationToken] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    const next: Record<string, string> = {};
    if (!firstName.trim()) next.firstName = 'Enter your first name.';
    if (!lastName.trim()) next.lastName = 'Enter your last name.';
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!isPasswordValid(password)) next.password = 'Password does not meet all requirements below.';
    if (accountType === 'MEMBER' && !invitationToken.trim())
      next.invitationToken = 'Invited members must provide their invitation token.';
    if (Object.keys(next).length) {
      setFieldErrors(next);
      return;
    }
    setBusy(true);
    try {
      await authService.signup({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        accountType,
        password,
        invitationToken: accountType === 'MEMBER' ? invitationToken.trim() : undefined,
      });
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err));
      if (err instanceof ApiError) setFieldErrors(err.fieldErrors);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <section aria-label="Verify your new account" className="flex flex-col gap-gutter-lg">
        <h1 className="font-headline text-headline-md text-light-on-surface">Check your inbox</h1>
        <Alert variant="success" title="Verification email sent">
          We sent a verification code to {email.trim()}. Your account will be created after you verify your email.
        </Alert>
        <div className="flex flex-col gap-gutter-sm">
          <Button onClick={() => navigate('/verify-email', { state: { email: email.trim() } })}>Enter verification code</Button>
          <Button variant="secondary" onClick={() => navigate('/login')}>Back to sign in</Button>
        </div>
      </section>
    );
  }

  const typeOptions: { value: AccountType; label: string; description: string }[] = [
    {
      value: 'PATIENT',
      label: 'Patient',
      description: 'View prescriptions, HMO coverage, and request appointments.',
    },
    {
      value: 'ORGANIZATION',
      label: 'Organization',
      description: 'Set up a Hospital, HMO, or Employer workspace.',
    },
    {
      value: 'MEMBER',
      label: 'Invited Member',
      description: 'Join an existing organization using your staff invitation.',
    },
  ];

  return (
    <section aria-label="Create account" className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-md text-light-on-surface">Create your Haven account</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Select how you are joining Haven to tailor your setup.
        </p>
      </header>
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
        <fieldset className="flex flex-col gap-gutter-xs">
          <legend className="font-label text-label-md text-light-on-surface mb-gutter-xs">Account type</legend>
          <div className="grid grid-cols-1 gap-gutter-sm">
            {typeOptions.map((t) => (
              <label
                key={t.value}
                className="flex items-start gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/50 cursor-pointer has-[:checked]:border-light-primary has-[:checked]:bg-light-primary-soft/60 transition-colors duration-state-change"
              >
                <input
                  type="radio"
                  name="accountType"
                  value={t.value}
                  checked={accountType === t.value}
                  onChange={() => setAccountType(t.value)}
                  className="mt-1 accent-[#005454]"
                />
                <span className="flex flex-col">
                  <span className="font-label text-label-lg text-light-on-surface">{t.label}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{t.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {accountType === 'MEMBER' && (
          <Alert variant="info">
            Invited members must register with the exact email their invitation was sent to, plus the invitation token from the
            invite link. You can also{' '}
            <Link to="/invitation" className="underline">
              accept an invitation directly
            </Link>
            .
          </Alert>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <TextField
            label="First name"
            placeholder="Amara"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            error={fieldErrors.firstName}
          />
          <TextField
            label="Last name"
            placeholder="Okafor"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            error={fieldErrors.lastName}
          />
        </div>
        <TextField
          label="Email address"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="amara.okafor@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />
        {accountType === 'MEMBER' && (
          <TextField
            label="Invitation token"
            placeholder="Paste the token from your invite link"
            value={invitationToken}
            onChange={(e) => setInvitationToken(e.target.value)}
            error={fieldErrors.invitationToken}
          />
        )}
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">Create password</span>
          <input
            type="password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!fieldErrors.password || undefined}
            className={`field-input ${fieldErrors.password ? 'field-input-error' : ''}`}
          />
          <span className="font-body text-body-sm text-light-on-surface-variant">
            At least 8 characters, including uppercase, lowercase, number, and special character.
          </span>
          <PasswordRuleList password={password} />
          {fieldErrors.password && <span className="font-body text-body-sm text-light-error">{fieldErrors.password}</span>}
        </label>
        <Button type="submit" loading={busy}>Create account</Button>
      </form>
    </section>
  );
}
