import { useEffect, useState } from 'react';
import { BrandMark, SignOutButton } from '@/components/layout';
import { Alert, Button, ErrorState, LoadingState, SectionCard } from '@/components/ui';
import { useSession } from '@/lib/session';
import { patientService, type PatientProfile } from '@/lib/services';
import { getNumber, getRecord } from '@/lib/validation';
import { AppointmentForm, AppointmentActionForm } from '@/components/patient';

export default function PatientPage() {
  const { user } = useSession();
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const me = await patientService.me();
      const rec = getRecord(me);
      // Some backends wrap the profile in a nested patient object.
      const inner = rec && getRecord(rec.patient);
      setProfile((inner as PatientProfile) ?? rec ?? {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const patientId = profile ? getNumber(profile.id) ?? getNumber(profile.userId) : null;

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
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            {profile?.firstName ? `Hello, ${profile.firstName}` : 'Your patient portal'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Your coverage at a glance, your prescriptions, and appointment requests.
          </p>
        </div>

        {loading ? (
          <LoadingState label="Loading your profile…" />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <div className="card-elevated p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">Name</span>
                <span className="font-headline text-title-lg text-light-on-surface">
                  {profile?.firstName || profile?.lastName
                    ? [profile?.firstName, profile?.lastName].filter(Boolean).join(' ')
                    : user?.email ?? '—'}
                </span>
              </div>
              <div className="card-elevated p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">HMO number</span>
                <span className="font-headline text-title-lg text-light-on-surface font-mono">
                  {profile?.hmoNumber ?? 'Not enrolled'}
                </span>
              </div>
              <div className="card-elevated p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">Email</span>
                <span className="font-headline text-title-lg text-light-on-surface break-all">
                  {profile?.email ?? user?.email ?? '—'}
                </span>
              </div>
            </div>

            <SectionCard
              title="Appointment requests"
              description="Request a new appointment. Cancel and reschedule are sent as request records — the backend does not maintain an appointment list or update existing appointments directly."
            >
              {patientId === null ? (
                <Alert variant="warning">
                  We could not determine your patient ID from your profile, so appointment requests are unavailable right now.
                </Alert>
              ) : (
                <div className="flex flex-col gap-gutter-md">
                  <AppointmentForm userId={patientId} />
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
                    <AppointmentActionForm userId={patientId} action="RESCHEDULE" />
                    <AppointmentActionForm userId={patientId} action="CANCEL" />
                  </div>
                </div>
              )}
            </SectionCard>

            <PrescriptionsCard />
          </>
        )}
      </main>
    </div>
  );
}

function PrescriptionsCard() {
  const [prescriptions, setPrescriptions] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await patientService.prescriptions();
      if (Array.isArray(data)) setPrescriptions(data as Record<string, unknown>[]);
      else if (data && typeof data === 'object') {
        const rec = data as Record<string, unknown>;
        const list =
          (Array.isArray(rec.prescriptions) && rec.prescriptions) ||
          (Array.isArray(rec.data) && rec.data) ||
          (Array.isArray(rec.items) && rec.items) ||
          [];
        setPrescriptions(Array.isArray(list) ? (list as Record<string, unknown>[]) : []);
      } else setPrescriptions([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your prescriptions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <SectionCard title="Prescription history" description="Medications prescribed to you through Haven.">
      {loading ? (
        <LoadingState label="Loading prescriptions…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : prescriptions.length === 0 ? (
        <Alert variant="info">No prescriptions on file yet. Prescriptions your doctor issues will appear here.</Alert>
      ) : (
        <ul className="flex flex-col gap-gutter-sm">
          {prescriptions.map((p, i) => (
            <li key={p.id ? String(p.id) : String(i)} className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low/50 flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="flex flex-col">
                <span className="font-label text-label-lg text-light-on-surface">{String(p.medication ?? 'Medication')}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {[p.dosage, p.frequency, p.duration].filter((v) => typeof v === 'string' && v).join(' · ')}
                </span>
              </span>
              {typeof p.createdAt === 'string' && (
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {new Date(p.createdAt).toLocaleDateString()}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
