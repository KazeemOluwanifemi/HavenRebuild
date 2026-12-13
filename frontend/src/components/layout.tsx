import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useSession } from '@/lib/session';
import { authService } from '@/lib/services';
import { Button } from '@/components/ui';

export function BrandMark({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-gutter-sm text-light-on-surface rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
      <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center">
        <ShieldCheck className="w-5 h-5" aria-hidden="true" />
      </span>
      <span className="font-headline text-title-lg text-light-on-surface">Haven</span>
    </Link>
  );
}

export function AuthLayout({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-between px-gutter-md py-gutter-lg sm:px-gutter-xl">
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between gap-gutter-md">
        <BrandMark />
        <nav aria-label="Authentication helpers" className="flex items-center gap-gutter-md">
          <Link to="/invitation" className="font-label text-label-lg text-light-primary hover:underline">
            Have an invitation?
          </Link>
        </nav>
      </header>
      <main className="w-full max-w-md mx-auto my-gutter-xl w-full">{children}</main>
      <footer className="w-full max-w-5xl mx-auto text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Haven Healthcare Platform · Protected patient and clinical access
        </p>
        {footer}
      </footer>
    </div>
  );
}

export function SignOutButton({ className = '' }: { className?: string }) {
  const { signOut } = useSession();
  const navigate = useNavigate();
  return (
    <Button
      variant="ghost"
      className={className}
      onClick={async () => {
        try {
          await authService.logout();
        } catch {
          signOut();
        } finally {
          navigate('/login', { replace: true });
        }
      }}
    >
      Sign out
    </Button>
  );
}
