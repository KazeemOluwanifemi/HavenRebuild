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
  SelectField,
  StatusChip,
  TableWrap,
  Td,
  TextField,
  Th,
  apiErrorMessage,
} from '@/components/ui';
import { hospitalService, type EligibilityResult } from '@/lib/services';
import { useSession } from '@/lib/session';
import { entityId, displayName, getRecord, toList } from '@/lib/validation';

export default function HospitalPage() {
  const { workspace } = useSession();
  const hospitalId = workspace?.id ?? null;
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
          <h1 className="font-headline text-headline-lg text-light-on-surface">Hospital workspace</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {workspace ? `${workspace.name} · patient registry, HMO eligibility checks, and clinical actions.` : 'Select a hospital workspace to begin.'}
          </p>
        </div>
        {hospitalId === null ? (
          <Alert variant="warning" title="No workspace selected">
            Choose a hospital workspace from your workspaces screen to use the patient registry and clinical actions.
          </Alert>
        ) : (
          <>
            <PatientRegistry hospitalId={hospitalId} />
            <EligibilityCard hospitalId={hospitalId} />
            <ClinicalCard hospitalId={hospitalId} />
          </>
        )}
      </main>
    </div>
  );
}

function PatientRegistry({ hospitalId }: { hospitalId: number }) {
  const [patients, setPatients] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showOnboard, setShowOnboard] = useState(false);

  const load = async () => {
    if (hospitalId === null) return;
    setLoading(true);
    setError('');
    try {
      const data = await hospitalService.listPatients(hospitalId, search || undefined);
      setPatients(toList(data));
    } catch (err) {
      setError(apiErrorMessage(err));
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hospitalId]);

  return (
    <SectionCard
      title="Patient registry"
      description="People registered at this hospital. Search by name, email, or hospital number."
      actions={
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <TextField
            label="Search"
            placeholder="Search patients…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void load();
              }
            }}
          />
          <Button variant="secondary" onClick={load} loading={loading}>Search</Button>
          <Button onClick={() => setShowOnboard((v) => !v)}>Onboard patient</Button>
        </div>
      }
    >
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {showOnboard && (
        <OnboardForm
          hospitalId={hospitalId}
          onDone={() => {
            setShowOnboard(false);
            void load();
          }}
        />
      )}
      {loading ? (
        <LoadingState label="Loading patients…" />
      ) : patients.length === 0 && !error ? (
        <EmptyState title="No patients found" description={search ? 'Try a different search.' : 'Onboard your first patient to get started.'} />
      ) : patients.length > 0 ? (
        <TableWrap>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Hospital number</Th>
              <Th>Phone</Th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p, i) => (
              <tr key={entityId(p) ?? i} className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change">
                <Td>{displayName(p)}</Td>
                <Td>{String(p.email ?? '—')}</Td>
                <Td>{p.hospitalNumber ? <span className="font-mono text-mono-md">{String(p.hospitalNumber)}</span> : '—'}</Td>
                <Td>{String(p.phone ?? '—')}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      ) : null}
    </SectionCard>
  );
}

function OnboardForm({ hospitalId, onDone }: { hospitalId: number; onDone: () => void }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    hospitalNumber: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setErrors({});
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = 'Enter a first name.';
    if (!form.lastName.trim()) next.lastName = 'Enter a last name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setBusy(true);
    try {
      await hospitalService.onboardPatient(hospitalId, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        dateOfBirth: form.dateOfBirth || undefined,
        gender: form.gender || undefined,
        hospitalNumber: form.hospitalNumber.trim() || undefined,
      });
      onDone();
    } catch (err) {
      setApiError(apiErrorMessage(err));
      if (err && typeof err === 'object' && 'fieldErrors' in err) {
        setErrors((err as { fieldErrors: Record<string, string> }).fieldErrors);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40" noValidate>
      {apiError && <Alert variant="error" onClose={() => setApiError('')}>{apiError}</Alert>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <TextField label="First name" value={form.firstName} onChange={set('firstName')} error={errors.firstName} />
        <TextField label="Last name" value={form.lastName} onChange={set('lastName')} error={errors.lastName} />
        <TextField label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} />
        <TextField label="Phone (optional)" value={form.phone} onChange={set('phone')} error={errors.phone} />
        <TextField label="Date of birth (optional)" type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} error={errors.dateOfBirth} />
        <SelectField
          label="Gender (optional)"
          value={form.gender}
          onChange={set('gender') as never}
          options={[
            { value: '', label: 'Prefer not to say' },
            { value: 'MALE', label: 'Male' },
            { value: 'FEMALE', label: 'Female' },
          ]}
        />
        <TextField label="Hospital number (optional)" value={form.hospitalNumber} onChange={set('hospitalNumber')} error={errors.hospitalNumber} />
      </div>
      <div className="flex justify-end gap-gutter-sm">
        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={busy}>Add patient</Button>
      </div>
    </form>
  );
}

function EligibilityCard({ hospitalId }: { hospitalId: number }) {
  const [hmoNumber, setHmoNumber] = useState('');
  const [providerId, setProviderId] = useState('');
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setFieldErrors({});
    const next: Record<string, string> = {};
    if (!hmoNumber.trim()) next.hmoNumber = 'Enter the patient’s HMO number.';
    if (!providerId || Number(providerId) < 1) next.providerId = 'Enter the HMO’s numeric ID.';
    if (Object.keys(next).length) {
      setFieldErrors(next);
      return;
    }
    setBusy(true);
    try {
      const res = await hospitalService.eligibilityCheck(hospitalId, { hmoNumber: hmoNumber.trim(), providerId: Number(providerId) });
      setResult(res ?? {});
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard
      title="HMO eligibility check"
      description="Confirm a patient’s coverage with their HMO before providing care."
    >
      <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <TextField
            label="HMO number"
            placeholder="e.g. HMO-000123"
            value={hmoNumber}
            onChange={(e) => setHmoNumber(e.target.value)}
            error={fieldErrors.hmoNumber}
          />
          <LabeledIdField
            label="HMO provider ID"
            value={providerId}
            onChange={setProviderId}
            hint="The HMO’s numeric organization ID — the HMO can share it with you."
            error={fieldErrors.providerId}
          />
        </div>
        {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
        {result && (
          <Alert variant={result.eligible ? 'success' : 'warning'} title={result.eligible ? 'Eligible' : 'Not eligible'}>
            {result.message ?? 'The HMO returned a response for this patient. Review the status below.'}
            {result.status && (
              <span className="block mt-gutter-xs">
                <StatusChip status={result.status} />
              </span>
            )}
          </Alert>
        )}
        <div className="flex justify-end">
          <Button type="submit" loading={busy}>Check eligibility</Button>
        </div>
      </form>
    </SectionCard>
  );
}

function ClinicalCard({ hospitalId }: { hospitalId: number }) {
  const [appointmentId, setAppointmentId] = useState('');
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadSummary = async () => {
    setError('');
    setSummary(null);
    const id = Number(appointmentId);
    if (!appointmentId || Number.isNaN(id) || id < 1) {
      setError('Enter a valid numeric appointment ID.');
      return;
    }
    setBusy(true);
    try {
      const data = await hospitalService.appointmentSummary(hospitalId, id);
      const rec = getRecord(data);
      setSummary(rec ?? {});
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard
      title="Clinical actions"
      description="Load an appointment by its ID to review the summary, then record a diagnosis or a prescription."
    >
      <div className="flex flex-wrap items-end gap-gutter-md">
        <TextField
          label="Appointment ID"
          type="number"
          min={1}
          placeholder="Numeric appointment ID"
          value={appointmentId}
          onChange={(e) => setAppointmentId(e.target.value)}
        />
        <Button onClick={loadSummary} loading={busy}>Load appointment</Button>
      </div>
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {summary && (
        <div className="flex flex-col gap-gutter-md">
          <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/50 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">Appointment summary</span>
            {Object.entries(summary).length === 0 ? (
              <span className="font-body text-body-md text-light-on-surface-variant">The server returned no summary details.</span>
            ) : (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm mt-gutter-xs">
                {Object.entries(summary)
                  .filter(([, v]) => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')
                  .map(([k, v]) => (
                    <div key={k} className="flex flex-col">
                      <dt className="font-label text-label-sm text-light-on-surface-variant">{k.replace(/([A-Z])/g, ' $1').toLowerCase()}</dt>
                      <dd className="font-body text-body-md text-light-on-surface break-words">{String(v)}</dd>
                    </div>
                  ))}
              </dl>
            )}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
            <DiagnosisForm hospitalId={hospitalId} appointmentId={Number(appointmentId)} />
            <PrescriptionForm hospitalId={hospitalId} appointmentId={Number(appointmentId)} />
          </div>
        </div>
      )}
    </SectionCard>
  );
}

function DiagnosisForm({ hospitalId, appointmentId }: { hospitalId: number; appointmentId: number }) {
  const [diagnosis, setDiagnosis] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!diagnosis.trim()) {
      setError('Enter a diagnosis.');
      return;
    }
    setBusy(true);
    try {
      await hospitalService.addDiagnosis(hospitalId, appointmentId, diagnosis.trim());
      setSuccess('Diagnosis recorded for this appointment.');
      setDiagnosis('');
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40" noValidate>
      <h3 className="font-headline text-title-lg text-light-on-surface">Record diagnosis</h3>
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}
      <TextField label="Diagnosis" placeholder="e.g. Uncomplicated malaria" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
      <div className="flex justify-end">
        <Button type="submit" loading={busy}>Save diagnosis</Button>
      </div>
    </form>
  );
}

function PrescriptionForm({ hospitalId, appointmentId }: { hospitalId: number; appointmentId: number }) {
  const [form, setForm] = useState({ medication: '', dosage: '', frequency: '', duration: '', confirmPassword: '' });
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async () => {
    setError('');
    setSuccess('');
    const next: Record<string, string> = {};
    for (const key of ['medication', 'dosage', 'frequency', 'duration', 'confirmPassword'] as const) {
      if (!form[key].trim()) next[key] = 'This field is required.';
    }
    if (Object.keys(next).length) {
      setError('Fill in every field, including your password to sign off.');
      setOpen(false);
      return;
    }
    setBusy(true);
    try {
      await hospitalService.addPrescription(hospitalId, appointmentId, {
        medication: form.medication.trim(),
        dosage: form.dosage.trim(),
        frequency: form.frequency.trim(),
        duration: form.duration.trim(),
        confirmPassword: form.confirmPassword,
      });
      setSuccess('Prescription saved.');
      setForm({ medication: '', dosage: '', frequency: '', duration: '', confirmPassword: '' });
      setOpen(false);
    } catch (err) {
      setError(apiErrorMessage(err));
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setOpen(true);
      }}
      className="flex flex-col gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/40"
      noValidate
    >
      <h3 className="font-headline text-title-lg text-light-on-surface">Prescribe medication</h3>
      {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <TextField label="Medication" value={form.medication} onChange={set('medication')} />
        <TextField label="Dosage" placeholder="e.g. 500 mg" value={form.dosage} onChange={set('dosage')} />
        <TextField label="Frequency" placeholder="e.g. Twice daily" value={form.frequency} onChange={set('frequency')} />
        <TextField label="Duration" placeholder="e.g. 5 days" value={form.duration} onChange={set('duration')} />
        <TextField label="Your password (to sign off)" type="password" autoComplete="current-password" value={form.confirmPassword} onChange={set('confirmPassword')} />
      </div>
      <div className="flex justify-end">
        <Button type="submit">Save prescription</Button>
      </div>
      <ConfirmDialog
        open={open}
        title="Save this prescription?"
        description="Prescriptions are signed off with your password. Haven uses your password only to complete this request and never stores it."
        confirmLabel={busy ? 'Saving…' : 'Save prescription'}
        busy={busy}
        onConfirm={submit}
        onCancel={() => setOpen(false)}
      />
    </form>
  );
}
