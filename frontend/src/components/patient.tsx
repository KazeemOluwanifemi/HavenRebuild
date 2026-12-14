import { useState } from 'react';
import { Alert, Button, LabeledIdField, SelectField, TextField, apiErrorMessage } from '@/components/ui';
import { ConfirmDialog } from '@/components/ui';
import { patientService } from '@/lib/services';
import { isFutureDate } from '@/lib/validation';

const SERVICES = [
  { value: 'CONSULTATION', label: 'Consultation' },
  { value: 'IMMUNIZATION', label: 'Immunization' },
  { value: 'MEDICATION', label: 'Medication' },
];

export function AppointmentForm({ userId }: { userId: number }) {
  const [hospitalId, setHospitalId] = useState('');
  const [hmoId, setHmoId] = useState('');
  const [service, setService] = useState('CONSULTATION');
  const [scheduledAt, setScheduledAt] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setSuccess('');
    const next: Record<string, string> = {};
    if (!hospitalId || Number(hospitalId) < 1) next.hospitalId = 'Enter the hospital’s numeric ID.';
    if (!hmoId || Number(hmoId) < 1) next.hmoId = 'Enter your HMO’s numeric ID.';
    if (!isFutureDate(scheduledAt)) next.scheduledAt = 'Pick a date and time in the future.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setBusy(true);
    try {
      await patientService.requestAppointment({
        hospitalId: Number(hospitalId),
        hmoId: Number(hmoId),
        scheduledAt: new Date(scheduledAt).toISOString(),
        type: 'REQUEST',
        service: service as 'CONSULTATION' | 'IMMUNIZATION' | 'MEDICATION',
        userId,
      });
      setSuccess('Your appointment request was sent. The hospital will confirm it; this screen does not keep a list of past requests.');
      setScheduledAt('');
    } catch (err) {
      setApiError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
      {apiError && <Alert variant="error" onClose={() => setApiError('')}>{apiError}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <LabeledIdField
          label="Hospital ID"
          value={hospitalId}
          onChange={setHospitalId}
          hint="Haven has no hospital directory yet, so ask the hospital for its numeric ID."
          error={errors.hospitalId}
        />
        <LabeledIdField
          label="HMO ID"
          value={hmoId}
          onChange={setHmoId}
          hint="Your HMO’s numeric ID — check with your employer or HMO if unsure."
          error={errors.hmoId}
        />
        <SelectField label="Service" value={service} onChange={(e) => setService(e.target.value)} options={SERVICES} />
        <TextField
          label="Date and time"
          type="datetime-local"
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
          error={errors.scheduledAt}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={busy}>Send request</Button>
      </div>
    </form>
  );
}

export function AppointmentActionForm({
  userId,
  action,
}: {
  userId: number;
  action: 'CANCEL' | 'RESCHEDULE';
}) {
  const [hospitalId, setHospitalId] = useState('');
  const [hmoId, setHmoId] = useState('');
  const [service, setService] = useState('CONSULTATION');
  const [scheduledAt, setScheduledAt] = useState('');
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const label = action === 'CANCEL' ? 'cancel' : 'reschedule';

  const submit = async () => {
    setApiError('');
    const next: Record<string, string> = {};
    if (!hospitalId || Number(hospitalId) < 1) next.hospitalId = 'Enter the hospital’s numeric ID.';
    if (!hmoId || Number(hmoId) < 1) next.hmoId = 'Enter your HMO’s numeric ID.';
    if (action === 'RESCHEDULE' && !isFutureDate(scheduledAt)) next.scheduledAt = 'Pick a future date and time.';
    if (Object.keys(next).length) {
      setErrors(next);
      setOpen(false);
      return;
    }
    setBusy(true);
    try {
      await patientService.requestAppointment({
        hospitalId: Number(hospitalId),
        hmoId: Number(hmoId),
        scheduledAt: action === 'RESCHEDULE' ? new Date(scheduledAt).toISOString() : new Date().toISOString(),
        type: action,
        service: service as 'CONSULTATION' | 'IMMUNIZATION' | 'MEDICATION',
        userId,
      });
      setSuccess(
        action === 'CANCEL'
          ? 'Your cancellation request was recorded as a new request with the hospital.'
          : 'Your reschedule request was recorded as a new request with the hospital.'
      );
      setOpen(false);
    } catch (err) {
      setApiError(apiErrorMessage(err));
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
      className="flex flex-col gap-gutter-md"
      noValidate
    >
      {apiError && <Alert variant="error" onClose={() => setApiError('')}>{apiError}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <LabeledIdField label="Hospital ID" value={hospitalId} onChange={setHospitalId} error={errors.hospitalId} />
        <LabeledIdField label="HMO ID" value={hmoId} onChange={setHmoId} error={errors.hmoId} />
        <SelectField label="Service" value={service} onChange={(e) => setService(e.target.value)} options={SERVICES} />
        {action === 'RESCHEDULE' && (
          <TextField
            label="New date and time"
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            error={errors.scheduledAt}
          />
        )}
      </div>
      <div className="flex justify-end">
        <Button type="submit" variant={action === 'CANCEL' ? 'danger' : 'primary'}>
          {action === 'CANCEL' ? 'Request cancellation' : 'Request reschedule'}
        </Button>
      </div>
      <ConfirmDialog
        open={open}
        title={action === 'CANCEL' ? 'Send cancellation request?' : 'Send reschedule request?'}
        description={
          action === 'CANCEL'
            ? 'The backend records this as a new request record — it does not cancel an existing appointment directly. Send it?'
            : 'The backend records this as a new request record — it does not change an existing appointment directly. Send it?'
        }
        confirmLabel={busy ? 'Sending…' : 'Send request'}
        busy={busy}
        onConfirm={submit}
        onCancel={() => setOpen(false)}
      />
    </form>
  );
}
