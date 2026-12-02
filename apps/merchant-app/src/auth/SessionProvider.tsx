import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import type { AccountRole } from "../roles/types";
import type { Session } from "./types";

type SessionContextValue = {
  session: Session | null;
  role: AccountRole | null;
  signIn: (session: Session) => void;
  /**
   * Temporary preview helper until the authentication API is connected.
   * Each account still resolves to exactly one role.
   */
  signInAs: (role: AccountRole) => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

const PREVIEW_USER = {
  id: "preview-user",
  firstName: "Muhammad",
  lastName: "User",
  email: "preview@xendbox.africa",
} as const;

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);

  const signIn = useCallback((nextSession: Session) => {
    setSession(nextSession);
  }, []);

  const signInAs = useCallback((role: AccountRole) => {
    setSession({ role, user: { ...PREVIEW_USER } });
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      session,
      role: session?.role ?? null,
      signIn,
      signInAs,
      signOut,
    }),
    [session, signIn, signInAs, signOut],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error("useSession must be used inside a SessionProvider.");
  }

  return context;
}
