import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark, SignOutButton } from '@/components/layout';
import {
  Alert,
  Button,
  EmptyState,
  ErrorState,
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
import { RevokeInvitationButton, roleBadgeCls } from '@/components/workspace';
import { useSession } from '@/lib/session';
import { orgService, orgTypeLabel, roleLabel, type Invitation, type MemberRole, type Workspace } from '@/lib/services';
import { entityId, toList, isValidEmail } from '@/lib/validation';

const ROLES: { value: MemberRole; label: string }[] = [
  { value: 'ORG_ADMIN', label: 'Organization admin' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'HMO_ADMIN', label: 'HMO admin' },
  { value: 'HMO_OFFICER', label: 'HMO officer' },
  { value: 'PROVIDER_ADMIN', label: 'Provider admin' },
  { value: 'DOCTOR', label: 'Doctor' },
];

export default function OrganizationPage() {
  const { workspace, selectWorkspace } = useSession();
  const [org, setOrg] = useState<Workspace | null>(workspace);
  const [members, setMembers] = useState<Record<string, unknown>[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const orgId = org?.id ?? null;

  const load = async () => {
    if (orgId === null) return;
    setLoading(true);
    setError('');
    try {
      const [details, memberList, invitationList] = await Promise.all([
        orgService.orgDetails(orgId),
        orgService.members(orgId),
        orgService.listInvitations(orgId),
      ]);
      if (details && typeof details === 'object') setOrg(details as Workspace);
      setMembers(toList(memberList));
      setInvitations(
        toList<Invitation>(invitationList).filter((i) => (i.status ?? '').toUpperCase() !== 'REVOKED')
      );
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

  if (orgId === null) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 w-full max-w-6xl mx-auto px-gutter-md py-gutter-xl">
          <Alert variant="warning" title="No workspace selected">
            Open this screen from a workspace to see its details, members, and invitations.{' '}
            <Link to="/workspaces" className="underline">
              Choose a workspace
            </Link>
          </Alert>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-6xl mx-auto px-gutter-md py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">{org?.name ?? 'Organization'}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {orgTypeLabel(org?.orgType)} · {roleLabel(org?.role ?? org?.memberRole)}
            </p>
          </div>
          <Link to="/workspaces" className="btn-secondary">All workspaces</Link>
        </div>

        {error && <ErrorState message={error} onRetry={load} />}
        {loading ? (
          <LoadingState label="Loading organization…" />
        ) : (
          <>
            <SectionCard title="Details" description="Contact and location information for this workspace.">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {[
                  ['Email', org?.email],
                  ['Phone', org?.phone],
                  ['Address', org?.address],
                  ['City', org?.city],
                  ['State', org?.state],
                  ['Organization ID', String(orgId)],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-gutter-xs">
                    <dt className="font-label text-label-md text-light-on-surface-variant">{label}</dt>
                    <dd className="font-body text-body-md text-light-on-surface break-words">{value || '—'}</dd>
                  </div>
                ))}
              </dl>
            </SectionCard>

            <SectionCard title="Members" description="People with access to this workspace.">
              {members.length === 0 ? (
                <EmptyState title="No members yet" description="Invite staff to give them access." />
              ) : (
                <TableWrap>
                  <thead>
                    <tr>
                      <Th>Name</Th>
                      <Th>Email</Th>
                      <Th>Role</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((m, i) => {
                      const role = typeof m.role === 'string' ? m.role : typeof m.memberRole === 'string' ? m.memberRole : undefined;
                      return (
                        <tr key={entityId(m) ?? i} className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change">
                          <Td>{[m.firstName, m.lastName].filter((v) => typeof v === 'string').join(' ') || '—'}</Td>
                          <Td>{String(m.email ?? '—')}</Td>
                          <Td>
                            {role ? (
                              <span className={`chip ${roleBadgeCls(role)}`}>{roleLabel(role)}</span>
                            ) : (
                              '—'
                            )}
                          </Td>
                        </tr>
                      );
                    })}
                  </tbody>
                </TableWrap>
              )}
            </SectionCard>

            <SectionCard title="Staff invitations" description="Invite colleagues by email. They register as invited members using the invite link.">
              <InviteForm orgId={orgId} onInvited={load} />
              {invitations.length === 0 ? (
                <EmptyState title="No pending invitations" />
              ) : (
                <TableWrap>
                  <thead>
                    <tr>
                      <Th>Email</Th>
                      <Th>Role</Th>
                      <Th>Status</Th>
                      <Th>Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {invitations.map((inv) => (
                      <tr key={inv.id} className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change">
                        <Td>{inv.email}</Td>
                        <Td>{roleLabel(inv.role)}</Td>
                        <Td><StatusChip status={inv.status ?? 'PENDING'} /></Td>
                        <Td>
                          {(inv.status ?? 'PENDING').toUpperCase() === 'PENDING' ? (
                            <RevokeInvitationButton orgId={orgId} invitationId={inv.id} onRevoked={load} />
                          ) : (
                            <span className="text-light-on-surface-variant">—</span>
                          )}
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
              )}
            </SectionCard>
          </>
        )}
      </main>
    </div>
  );
}

function Header() {
  return (
    <header className="border-b border-light-outline-variant bg-light-surface-container-lowest sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-md">
        <BrandMark to="/workspaces" />
        <SignOutButton />
      </div>
    </header>
  );
}

function InviteForm({ orgId, onInvited }: { orgId: number; onInvited: () => void }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<MemberRole>('STAFF');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      await orgService.createInvitation(orgId, { email: email.trim(), role });
      setSuccess(`Invitation sent to ${email.trim()}. Share the invite link from your email if they need the token again.`);
      setEmail('');
      onInvited();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-gutter-md items-end" noValidate>
      <TextField label="Email" type="email" placeholder="colleague@org.org" value={email} onChange={(e) => setEmail(e.target.value)} />
      <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value as MemberRole)} options={ROLES.map((r) => ({ value: r.value, label: r.label }))} />
      <Button type="submit" loading={busy}>Send invite</Button>
      {(error || success) && (
        <div className="sm:col-span-3">
          {error && <Alert variant="error" onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert variant="success" onClose={() => setSuccess('')}>{success}</Alert>}
        </div>
      )}
    </form>
  );
}
