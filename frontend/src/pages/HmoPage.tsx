import { useEffect, useState } from 'react';
import { BrandMark, SignOutButton } from '@/components/layout';
import {
  Alert,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LabeledIdField,
  LoadingState,
  SectionCard,
  StatusChip,
  TableWrap,
  Td,
  TextField,
  Th,
  apiErrorMessage,
} from '@/components/ui';
import { useSession } from '@/lib/session';
import { hmoService, type Partnership } from '@/lib/services';
import { entityId, displayName, toList } from '@/lib/validation';

export default function HmoPage() {
  const { workspace } = useSession();
  const hmoId = workspace?.id ?? null;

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
          <h1 className="font-headline text-headline-lg text-light-on-surface">HMO workspace</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {workspace ? `${workspace.name} · plans, employer partnerships, provider network, and enrollments.` : 'Select an HMO workspace to begin.'}
          </p>
        </div>
        {hmoId === null ? (
          <Alert variant="warning" title="No workspace selected">
            Choose an HMO workspace from your workspaces screen to manage plans and enrollments.
          </Alert>
        ) : (
          <>
            <PlansCard hmoId={hmoId} />
            <EnrollmentsCard hmoId={hmoId} />
            <ProviderNetworkCard hmoId={hmoId} />
            <PartnershipsCard orgId={hmoId} mode="hmo" />
          </>
        )}
      </main>
    </div>
  );
}

function PlansCard({ hmoId }: { hmoId: number }) {
  const [plans, setPlans] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await hmoService.listPlans(hmoId);
      setPlans(toList(data));
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hmoId]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (!name.trim()) {
      setFieldErrors({ name: 'Enter a plan name.' });
      return;
    }
    setBusy(true);
    try {
      await hmoService.createPlan(hmoId, { name: name.trim(), description: description.trim() || undefined });
      setName('');
      setDescription('');
      await load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard title="Insurance plans" description="Coverage plans this HMO offers.">
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      <form onSubmit={create} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-gutter-md items-end" noValidate>
        <TextField label="Plan name" placeholder="e.g. Family Cover" value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} />
        <TextField label="Description (optional)" placeholder="What the plan covers" value={description} onChange={(e) => setDescription(e.target.value)} />
        <Button type="submit" loading={busy}>Create plan</Button>
      </form>
      {loading ? (
        <LoadingState label="Loading plans…" />
      ) : plans.length === 0 ? (
        <EmptyState title="No plans yet" description="Create your first plan above." />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Plan</Th>
              <Th>Description</Th>
              <Th>ID</Th>
            </tr>
          </thead>
          <tbody>
            {plans.map((p, i) => (
              <tr key={entityId(p) ?? i} className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change">
                <Td>{String(p.name ?? '—')}</Td>
                <Td>{String(p.description ?? '—')}</Td>
                <Td><span className="font-mono text-mono-md">{entityId(p) ?? '—'}</span></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </SectionCard>
  );
}

function EnrollmentsCard({ hmoId }: { hmoId: number }) {
  const [enrollments, setEnrollments] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await hmoService.listEnrollments(hmoId, search || undefined);
      setEnrollments(toList(data));
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hmoId]);

  return (
    <SectionCard
      title="Enrollments"
      description="Patients covered by this HMO, with their plan and employer."
      actions={
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <TextField label="Search" placeholder="Search enrollments…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button variant="secondary" onClick={load} loading={loading}>Search</Button>
          <Button onClick={() => setShowCreate((v) => !v)}>New enrollment</Button>
        </div>
      }
    >
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {showCreate && (
        <CreateEnrollmentForm
          hmoId={hmoId}
          onDone={() => {
            setShowCreate(false);
            void load();
          }}
        />
      )}
      {loading ? (
        <LoadingState label="Loading enrollments…" />
      ) : enrollments.length === 0 ? (
        <EmptyState title="No enrollments found" description={search ? 'Try a different search.' : 'Enroll a patient to get started.'} />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Patient</Th>
              <Th>HMO number</Th>
              <Th>Plan ID</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((en, i) => (
              <tr key={entityId(en) ?? i} className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change">
                <Td>{displayName(en)}</Td>
                <Td>{en.hmoNumber ? <span className="font-mono text-mono-md">{String(en.hmoNumber)}</span> : '—'}</Td>
                <Td>{String(en.planId ?? '—')}</Td>
                <Td><StatusChip status={typeof en.status === 'string' ? en.status : undefined} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </SectionCard>
  );
}

function CreateEnrollmentForm({ hmoId, onDone }: { hmoId: number; onDone: () => void }) {
  const [patientId, setPatientId] = useState('');
  const [employerHmoId, setEmployerHmoId] = useState('');
  const [planId, setPlanId] = useState('');
  const [hmoNumber, setHmoNumber] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setErrors({});
    const next: Record<string, string> = {};
    if (!patientId || Number(patientId) < 1) next.patientId = 'Enter the patient’s numeric ID.';
    if (!employerHmoId || Number(employerHmoId) < 1) next.employerHmoId = 'Enter the employer’s numeric ID.';
    if (!planId || Number(planId) < 1) next.planId = 'Enter the plan’s numeric ID.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setBusy(true);
    try {
      await hmoService.createEnrollment(hmoId, {
        patientId: Number(patientId),
        employerHmoId: Number(employerHmoId),
        planId: Number(planId),
        hmoNumber: hmoNumber.trim() || undefined,
      });
      onDone();
    } catch (err) {
      setApiError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40" noValidate>
      {apiError && <Alert variant="error" onClose={() => setApiError('')}>{apiError}</Alert>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <LabeledIdField label="Patient ID" value={patientId} onChange={setPatientId} hint="Numeric ID from the hospital’s patient registry." error={errors.patientId} />
        <LabeledIdField label="Employer ID" value={employerHmoId} onChange={setEmployerHmoId} hint="Numeric organization ID of the employer." error={errors.employerHmoId} />
        <LabeledIdField label="Plan ID" value={planId} onChange={setPlanId} hint="Numeric ID from your plans list above." error={errors.planId} />
        <TextField label="HMO number (optional)" value={hmoNumber} onChange={(e) => setHmoNumber(e.target.value)} />
      </div>
      <div className="flex justify-end gap-gutter-sm">
        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={busy}>Enroll patient</Button>
      </div>
    </form>
  );
}

function ProviderNetworkCard({ hmoId }: { hmoId: number }) {
  const [providers, setProviders] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [providerId, setProviderId] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await hmoService.listProviders(hmoId);
      setProviders(toList(data));
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hmoId]);

  const connect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setConnected('');
    if (!providerId || Number(providerId) < 1) {
      setFieldErrors({ providerId: 'Enter the hospital’s numeric ID.' });
      return;
    }
    setBusy(true);
    try {
      await hmoService.connectProvider(hmoId, Number(providerId));
      setConnected('Connection request sent to the hospital.');
      setProviderId('');
      await load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard title="Provider network" description="Hospitals and clinics connected to this HMO.">
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {connected && <Alert variant="success" onClose={() => setConnected('')}>{connected}</Alert>}
      <form onSubmit={connect} className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-gutter-md items-end" noValidate>
        <LabeledIdField
          label="Hospital ID"
          value={providerId}
          onChange={setProviderId}
          hint="Haven has no provider directory yet, so ask the hospital for its numeric ID."
          error={fieldErrors.providerId}
        />
        <Button type="submit" loading={busy}>Connect provider</Button>
      </form>
      {loading ? (
        <LoadingState label="Loading providers…" />
      ) : providers.length === 0 ? (
        <EmptyState title="No providers connected" description="Connect a hospital above to build your network." />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Provider</Th>
              <Th>ID</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {providers.map((pr, i) => (
              <tr key={entityId(pr) ?? i} className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change">
                <Td>{displayName(pr)}</Td>
                <Td><span className="font-mono text-mono-md">{entityId(pr) ?? '—'}</span></Td>
                <Td><StatusChip status={typeof pr.status === 'string' ? pr.status : undefined} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </SectionCard>
  );
}

export function PartnershipsCard({ orgId, mode }: { orgId: number; mode: 'hmo' | 'employer' }) {
  const [partnerships, setPartnerships] = useState<Partnership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await hmoService.listPartnerships(orgId);
      setPartnerships(toList<Partnership>(data));
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId]);

  return (
    <SectionCard
      title={mode === 'hmo' ? 'Employer partnerships' : 'HMO partnerships'}
      description={
        mode === 'hmo'
          ? 'Employers connected to this HMO. Pending requests wait for the employer to respond.'
          : 'HMOs you have a coverage partnership with. Respond to pending requests below.'
      }
      actions={<Button variant="secondary" onClick={load} loading={loading}>Refresh</Button>}
    >
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {loading ? (
        <LoadingState label="Loading partnerships…" />
      ) : partnerships.length === 0 ? (
        <EmptyState
          title="No partnerships yet"
          description={mode === 'hmo' ? 'Send a connection request to an employer to get started.' : 'When an HMO invites you, the request will appear here.'}
        />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Partner</Th>
              <Th>Status</Th>
              <Th>{mode === 'hmo' ? 'Actions' : 'Your response'}</Th>
            </tr>
          </thead>
          <tbody>
            {partnerships.map((ps, i) => {
              const pending = (ps.status ?? '').toUpperCase() === 'PENDING';
              return (
                <tr key={ps.id ?? i} className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change">
                  <Td>{displayName(ps)}</Td>
                  <Td><StatusChip status={ps.status} /></Td>
                  <Td>
                    {mode === 'employer' && pending ? (
                      <RespondButtons partnershipId={ps.id} onDone={load} />
                    ) : (
                      <span className="text-light-on-surface-variant">—</span>
                    )}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
    </SectionCard>
  );
}

function RespondButtons({ partnershipId, onDone }: { partnershipId: number; onDone: () => void }) {
  const { workspace } = useSession();
  const [confirm, setConfirm] = useState<'ACTIVE' | 'REJECTED' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const respond = async () => {
    if (!workspace) return;
    setBusy(true);
    setError('');
    try {
      await hmoService.respondPartnership(workspace.id, partnershipId, confirm!);
      setConfirm(null);
      onDone();
    } catch (err) {
      setError(apiErrorMessage(err));
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-gutter-sm">
      <Button variant="ghost" onClick={() => setConfirm('ACTIVE')}>Accept</Button>
      <Button variant="ghost" onClick={() => setConfirm('REJECTED')}>Reject</Button>
      {error && <span className="font-body text-body-sm text-light-error">{error}</span>}
      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'ACTIVE' ? 'Accept this partnership?' : 'Reject this partnership?'}
        description={
          confirm === 'ACTIVE'
            ? 'The HMO will be able to cover your employees.'
            : 'The HMO will be notified that you declined this partnership.'
        }
        confirmLabel={confirm === 'ACTIVE' ? 'Accept' : 'Reject'}
        danger={confirm === 'REJECTED'}
        busy={busy}
        onConfirm={respond}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
