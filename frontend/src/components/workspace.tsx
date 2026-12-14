import { useState } from 'react';
import { Button, ConfirmDialog } from '@/components/ui';
import { orgService, orgTypeLabel, type MemberRole } from '@/lib/services';

export function RefreshButton({ onClick, busy }: { onClick: () => void; busy?: boolean }) {
  return (
    <Button variant="secondary" onClick={onClick} loading={busy}>
      Refresh
    </Button>
  );
}

export function RevokeInvitationButton({
  orgId,
  invitationId,
  onRevoked,
}: {
  orgId: number;
  invitationId: number;
  onRevoked: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const revoke = async () => {
    setBusy(true);
    setError('');
    try {
      await orgService.revokeInvitation(orgId, invitationId);
      setOpen(false);
      onRevoked();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not revoke this invitation.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Revoke
      </Button>
      <ConfirmDialog
        open={open}
        title="Revoke invitation"
        description={`This will permanently cancel invitation #${invitationId}. The invited person will no longer be able to use its link.`}
        confirmLabel="Revoke invitation"
        danger
        busy={busy}
        onConfirm={revoke}
        onCancel={() => setOpen(false)}
      />
      {error && <span className="font-body text-body-sm text-light-error">{error}</span>}
    </>
  );
}

export function roleBadgeCls(role: MemberRole | string): string {
  switch (role) {
    case 'ORG_ADMIN':
    case 'PROVIDER_ADMIN':
      return 'border-light-primary/30 bg-light-primary-soft text-light-on-primary-soft';
    case 'DOCTOR':
      return 'border-info/30 bg-info-container text-on-info-container';
    case 'HMO_ADMIN':
    case 'HMO_OFFICER':
      return 'border-success/30 bg-success-container text-on-success-container';
    default:
      return 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant';
  }
}

export { orgTypeLabel };
