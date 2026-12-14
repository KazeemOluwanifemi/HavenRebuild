import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  clearSession,
  getStoredUser,
  getStoredWorkspace,
  getToken,
  setStoredWorkspace,
} from './api';
import type { AuthUser, Workspace } from './services';

type SessionState = {
  token: string | null;
  user: AuthUser | null;
  workspace: Workspace | null;
  signIn: (token: string, user?: AuthUser) => void;
  signOut: () => void;
  setUser: (user: AuthUser | null) => void;
  selectWorkspace: (workspace: Workspace | null) => void;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getToken());
  const [user, setUserState] = useState<AuthUser | null>(() => getStoredUser<AuthUser>());
  const [workspace, setWorkspace] = useState<Workspace | null>(() => getStoredWorkspace<Workspace>());

  const signIn = useCallback((newToken: string, nextUser?: AuthUser) => {
    setToken(newToken);
    setUserState(nextUser ?? null);
    setWorkspace(null);
    setStoredWorkspace(null);
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setToken(null);
    setUserState(null);
    setWorkspace(null);
  }, []);

  const setUser = useCallback((next: AuthUser | null) => setUserState(next), []);
  const selectWorkspace = useCallback((next: Workspace | null) => {
    setWorkspace(next);
    setStoredWorkspace(next);
  }, []);

  const value = useMemo(
    () => ({ token, user, workspace, signIn, signOut, setUser, selectWorkspace }),
    [token, user, workspace, signIn, signOut, setUser, selectWorkspace]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
