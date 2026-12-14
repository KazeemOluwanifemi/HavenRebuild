import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '@/components/layout';
import { Alert, Button, PasswordRuleList, TextField, apiErrorMessage } from '@/components/ui';
import { useSession } from '@/lib/session';
import { authService, orgService, type InvitationDetails } from '@/lib/services';
import { isPasswordValid, isValidEmail } from '@/lib/validation';

export default function InvitationPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') ?? '');
  const [details, setDetails] = useState<InvitationDetails | null>(null);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const { token: signedInToken } = useSession();

  const verify = async (value: string) => {
    setError('');
    setBusy(true);
    try {
      const d = await orgService.verifyInvitation(value);
      setDetails(d);
      setChecked(true);
    } catch (err) {
      setError(apiErrorMessage(err));
      setDetails(null);
      setChecked(true);
    } finally {
      setBusy(false);
    }
  };

  const accept = async (value: string) => {
    setError('');
    setBusy(true);
    try {
      await orgService.acceptInvitation(value.trim());
      setSuccess('Invitation accepted. You now have access to this organization’s workspace.');
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const urlToken = params.get('token');
    if (urlToken) void verify(urlToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return (
    <AuthLayout>
      <div className="card-elevated p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md text-light-on-surface">Join your organization</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Your invitation link pre-fills the token below. Verify it to see the invitation details.
          </p>
        </header>
        {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" title="Invitation accepted">{success}</Alert>}

        {details && (
          <div className="flex flex-col gap-gutter-md p-gutter-md rounded bg-light-primary-soft/50 border border-light-primary/20">
            <div className="flex items-center justify-between gap-gutter-md">
              <span className="font-label text-label-md text-light-on-surface-variant">Organization</span>
              <span className="font-label text-label-lg text-light-on-surface text-right">{details.organizationName ?? 'Your organization'}</span>
            </div>
            {details.role && (
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-label text-label-md text-light-on-surface-variant">Role</span>
                <span className="font-label text-label-lg text-light-on-surface">{details.role.replace(/_/g, ' ').toLowerCase()}</span>
              </div>
            )}
            {details.email && (
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-label text-label-md text-light-on-surface-variant">Invited email</span>
                <span className="font-body text-body-md text-light-on-surface text-right">{details.email}</span>
              </div>
            )}
          </div>
        )}
        {checked && !details && !success && (
          <Alert variant="warning">We could not verify this invitation token. Double-check it and try again.</Alert>
        )}

        {!success && !details && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (token.trim()) void verify(token.trim());
            }}
            className="flex flex-col gap-gutter-md"
            noValidate
          >
            <TextField
              label="Invitation token"
              placeholder="Paste the token from your invite link"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <Button type="submit" loading={busy}>Check invitation</Button>
          </form>
        )}

        {!success && details && (
          details.email ? (
            <InvitedSignup details={details} token={token} />
          ) : signedInToken ? (
            <Button onClick={() => void accept(token)}>Accept invitation</Button>
          ) : (
            <TokenOnlyNotice token={token} />
          )
        )}

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          {signedInToken ? (
            <Link to="/workspaces" className="font-label text-label-md text-light-primary hover:underline">
              Go to my workspaces
            </Link>
          ) : (
            <Link to="/login" className="font-label text-label-md text-light-primary hover:underline">
              Back to sign in
            </Link>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}

function TokenOnlyNotice({ token }: { token: string }) {
  return (
    <Alert variant="info" title="Already have a Haven account?">
      Sign in first, then return to this page with your invitation link to accept it. You can also register as an invited
      member from the sign-up screen using this token:{' '}
      <span className="font-mono text-mono-md break-all">{token}</span>
    </Alert>
  );
}

function InvitedSignup({ details, token }: { details: InvitationDetails; token: string }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState(details.email ?? '');
  const [password, setPassword] = useState('');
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
    if (!isValidEmail(email)) next.email = 'Enter the email your invitation was sent to.';
    if (!isPasswordValid(password)) next.password = 'Password does not meet all requirements below.';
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
        accountType: 'MEMBER',
        password,
        invitationToken: token.trim(),
      });
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err));
      setFieldErrors(err instanceof Error && 'fieldErrors' in err ? (err as { fieldErrors: Record<string, string> }).fieldErrors : {});
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col gap-gutter-md">
        <Alert variant="success" title="Verify your email to finish">
          We sent a verification code to {email.trim()}. Your member account and organization membership will be created after
          you verify your email.
        </Alert>
        <Link to="/verify-email" state={{ email: email.trim() }} className="btn-primary text-center">
          Enter verification code
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
      <Alert variant="info">
        Finish setting up your member account for {details.organizationName ?? 'your organization'}. Use the invited email
        shown above.
      </Alert>
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <TextField label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} error={fieldErrors.firstName} />
        <TextField label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} error={fieldErrors.lastName} />
      </div>
      <TextField
        label="Email address"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email}
        hint="Must match the invited email."
      />
      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-light-on-surface">Create password</span>
        <input
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`field-input ${fieldErrors.password ? 'field-input-error' : ''}`}
        />
        <PasswordRuleList password={password} />
        {fieldErrors.password && <span className="font-body text-body-sm text-light-error">{fieldErrors.password}</span>}
      </label>
      <Button type="submit" loading={busy}>Create member account</Button>
    </form>
  );
}
