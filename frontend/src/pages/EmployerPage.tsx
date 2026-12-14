import { useState } from 'react';
import { BrandMark, SignOutButton } from '@/components/layout';
import {
  Alert,
  Button,
  LabeledIdField,
  SectionCard,
  apiErrorMessage,
} from '@/components/ui';
import { PartnershipsCard } from '@/pages/HmoPage';
import { useSession } from '@/lib/session';
import { hmoService } from '@/lib/services';

export default function EmployerPage() {
  const { workspace } = useSession();
  const employerId = workspace?.id ?? null;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-light-outline-variant bg-light-surface-container-lowest sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-md">
          <BrandMark to="/workspaces" />
          <SignOutButton />
        </div>
      </header>
      <main className="flex-1 w-full max-w-6xl mx-auto px-gutter-md py-gutter-xl flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Employer workspace</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {workspace
              ? `${workspace.name} · health coverage partnerships with HMOs.`
              : 'Select an employer workspace to begin.'}
          </p>
        </div>
        {employerId === null ? (
          <Alert variant="warning" title="No workspace selected">
            Choose an employer workspace from your workspaces screen to manage partnerships.
          </Alert>
        ) : (
          <>
            <PartnershipsCard orgId={employerId} mode="employer" />
            <ConnectHmoCard employerId={employerId} />
          </>
        )}
      </main>
    </div>
  );
}

function ConnectHmoCard({ employerId }: { employerId: number }) {
  const [hmoId, setHmoId] = useState('');
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setFieldError('');
    if (!hmoId || Number(hmoId) < 1) {
      setFieldError('Enter the HMO’s numeric ID.');
      return;
    }
    setBusy(true);
    try {
      await hmoService.connectEmployer(employerId, Number(hmoId));
      setSuccess('Connection request sent to the HMO.');
      setHmoId('');
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard
      title="Connect to an HMO"
      description="Start a coverage partnership by sending a connection request to an HMO."
    >
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-gutter-md items-end" noValidate>
        <LabeledIdField
          label="HMO ID"
          value={hmoId}
          onChange={setHmoId}
          hint="Haven has no HMO directory yet, so ask the HMO for its numeric ID."
          error={fieldError}
        />
        <Button type="submit" loading={busy}>Send request</Button>
      </form>
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}
    </SectionCard>
  );
}
