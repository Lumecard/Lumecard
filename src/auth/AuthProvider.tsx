import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Provider } from "@beaconmcu/auth";
import { errorText } from "../chain/gift";
import { beacon } from "../lib/beacon";
import { useBeacon } from "../hooks/useBeacon";

interface AuthState {
  ready: boolean;
  authenticated: boolean;
  stellarAddress?: string;
  provider?: Provider;
  login: () => Promise<string | undefined>;
  logout: () => Promise<void>;
  backupKey: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  ready: false,
  authenticated: false,
  login: async () => undefined,
  logout: async () => {},
  backupKey: async () => {},
});

export const useAuth = () => useContext(AuthContext);

// Time to wait for Beacon to restore a previous sign-in.
const RESTORE_WAIT_MS = 2500;

export function AuthProvider({ children }: { children: ReactNode }) {
  const { address, login, logout, backupKey } = useBeacon();
  const [waited, setWaited] = useState(false);
  const [authError, setAuthError] = useState<string>();

  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), RESTORE_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  const signIn = useCallback(async () => {
    try {
      await login();
      setAuthError(undefined);
      return beacon.getAddress() ?? undefined;
    } catch (e) {
      console.error("Sign-in failed:", e);
      setAuthError(errorText(e) || "Could not sign you in");
      return undefined;
    }
  }, [login]);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } catch (e) {
      console.error("Sign-out failed:", e);
    }
  }, [logout]);

  const backup = useCallback(async () => {
    try {
      await backupKey();
    } catch (e) {
      setAuthError(errorText(e) || "Could not open the backup");
    }
  }, [backupKey]);

  return (
    <AuthContext.Provider
      value={{
        ready: waited || !!address,
        authenticated: !!address,
        stellarAddress: address ?? undefined,
        provider: address ? beacon.getProvider() : undefined,
        login: signIn,
        logout: signOut,
        backupKey: backup,
      }}
    >
      {children}
      {authError && (
        <div role="alert" className="fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-md items-start gap-3 rounded-2xl bg-ink p-4 text-sm text-white">
          <p className="flex-1 break-words">
            <span className="block font-semibold">Wallet problem</span>
            <span className="mt-0.5 block text-white/80">{authError}</span>
          </p>
          <button onClick={() => setAuthError(undefined)} className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold">
            Close
          </button>
        </div>
      )}
    </AuthContext.Provider>
  );
}
