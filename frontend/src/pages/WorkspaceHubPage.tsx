import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ChevronRight, Plus } from 'lucide-react';
import { SignOutButton } from '@/components/layout';
import { Alert, Button, EmptyState, ErrorState, LoadingState, SectionCard, SelectField, TextField, apiErrorMessage } from '@/components/ui';
import { ApiError } from '@/lib/api';
import { useSession } from '@/lib/session';
import { authService, orgService, orgTypeLabel, roleLabel, workspaceKind, type OrgType, type Workspace } from '@/lib/services';
import { isValidEmail } from '@/lib/validation';

export default function WorkspaceHubPage() {
  const { user, workspace, selectWorkspace } = useSession();
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const data = await orgService.myWorkspaces();
        if (!active) return;
        const rec = (data && typeof data === 'object' && !Array.isArray(data) ? data : {}) as Record<string, unknown>;
        const list = Array.isArray(data) ? (data as Workspace[]) : Array.isArray(rec.organizations) ? (rec.organizations as Workspace[]) : [];
        setWorkspaces(list);
      } catch (err) {
        if (active) setError(apiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const open = (org: Workspace) => {
    selectWorkspace(org);
    const kind = workspaceKind(org);
    navigate(kind === 'PATIENT' ? '/patient' : kind === 'HOSPITAL' ? '/hospital' : kind === 'HMO' ? '/hmo' : '/employer');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="max-w-6xl mx-auto px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-md">
          <span className="inline-flex items-center gap-gutter-sm">
            <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center">
              <Building2 className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg">Your workspaces</span>
          </span>
          <SignOutButton />
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-gutter-md py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {user?.firstName ? `Hello, ${user.firstName}` : 'Welcome to Haven'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {user?.accountType === 'PATIENT'
                ? 'Open your patient portal below.'
                : 'Choose a workspace to open, or create a new one.'}
            </p>
          </div>
          {user?.accountType === 'ORGANIZATION' && (
            <Button onClick={() => setShowCreate((v) => !v)}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              Create workspace
            </Button>
          )}
        </div>
        </div>

        {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}

        {showCreate && (
          <CreateWorkspaceForm
            onCreated={(org) => {
              setShowCreate(false);
              setWorkspaces((prev) => [...prev, org]);
            }}
          />
        )}

        {loading ? (
          <LoadingState label="Loading your workspaces…" />
        ) : error ? (
          <ErrorState message={error} />
        ) : workspaces.length === 0 ? (
          <div className="card-elevated">
            <EmptyState
              title="No workspaces yet"
              description={
                user?.accountType === 'ORGANIZATION'
                  ? 'Create your first workspace to get started.'
                  : 'You have not been added to any organization yet. If you were invited, accept your invitation first.'
              }
            />
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {workspaces.map((org) => (
              <li key={org.id}>
                <button
                  type="button"
                  onClick={() => open(org)}
                  className="w-full text-left card-elevated p-gutter-lg flex flex-col gap-gutter-sm hover:border-light-primary/40 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <span className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-headline text-title-lg text-light-on-surface">{org.name}</span>
                    <ChevronRight className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
                  </span>
                  <span className="flex flex-wrap gap-gutter-sm">
                    <span className="chip border-light-primary/30 bg-light-primary-soft text-light-on-primary-soft">
                      {orgTypeLabel(org.orgType)}
                    </span>
                    <span className="chip border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant">
                      {roleLabel(org.role ?? org.memberRole)}
                    </span>
                  </span>
                  {(org.city || org.state) && (
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {[org.city, org.state].filter(Boolean).join(', ')}
                    </span>
                  )}
                  <span
                    role="link"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectWorkspace(org);
                      navigate('/organization');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.stopPropagation();
                        selectWorkspace(org);
                        navigate('/organization');
                      }
                    }}
                    className="font-label text-label-md text-light-primary underline self-start"
                  >
                    Manage members & invitations
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function CreateWorkspaceForm({ onCreated }: { onCreated: (org: Workspace) => void }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    orgType: 'HOSPITAL' as OrgType,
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
    if (!form.name.trim()) next.name = 'Enter the workspace name.';
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (!form.phone.trim()) next.phone = 'Enter a phone number.';
    if (!form.address.trim()) next.address = 'Enter a street address.';
    if (!form.city.trim()) next.city = 'Enter a city.';
    if (!form.state.trim()) next.state = 'Enter a state.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setBusy(true);
    try {
      await orgService.createWorkspace({ ...form, name: form.name.trim() });
      const data = await orgService.myWorkspaces();
      const rec = (data && typeof data === 'object' && !Array.isArray(data) ? data : {}) as Record<string, unknown>;
      const list = Array.isArray(data) ? (data as Workspace[]) : Array.isArray(rec.organizations) ? (rec.organizations as Workspace[]) : [];
      const created = [...list].sort((a, b) => b.id - a.id)[0];
      if (created) onCreated(created);
    } catch (err) {
      setApiError(apiErrorMessage(err));
      if (err instanceof ApiError) setErrors(err.fieldErrors);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard title="Create a workspace" description="Set up a Hospital, HMO, or Employer organization.">
      {apiError && <Alert variant="error" onClose={() => setApiError('')}>{apiError}</Alert>}
      <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <TextField label="Name" value={form.name} onChange={set('name')} error={errors.name} placeholder="Mercy General Hospital" />
          <SelectField
            label="Type"
            value={form.orgType}
            onChange={set('orgType') as never}
            options={[
              { value: 'HOSPITAL', label: 'Hospital' },
              { value: 'HMO', label: 'HMO' },
              { value: 'EMPLOYER', label: 'Employer' },
            ]}
          />
          <TextField label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="contact@org.org" />
          <TextField label="Phone" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="+234 800 000 0000" />
          <TextField label="Address" value={form.address} onChange={set('address')} error={errors.address} placeholder="12 Marina Road" />
          <TextField label="City" value={form.city} onChange={set('city')} error={errors.city} placeholder="Lagos" />
          <TextField label="State" value={form.state} onChange={set('state')} error={errors.state} placeholder="Lagos" />
        </div>
        <div className="flex justify-end">
          <Button type="submit" loading={busy}>Create workspace</Button>
        </div>
      </form>
    </SectionCard>
  );
}
