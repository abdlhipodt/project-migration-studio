import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { authErrorMessage, ensureAccountProfile, type AccountProfile } from "@/lib/auth";
import { getSupabaseClient } from "@/lib/supabase";

type AuthStatus = "loading" | "signed_out" | "signed_in";
type RefreshResult = { profile: AccountProfile | null; error: string | null };

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  profile: AccountProfile | null;
  error: string | null;
  refresh: () => Promise<RefreshResult>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** One browser session and profile state for the header, account forms and dashboards. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refreshRequest = useRef<Promise<RefreshResult> | null>(null);

  const refresh = useCallback(() => {
    // The sign-in event and the form can request the same profile together. Share one read so
    // a first sign-in cannot try to insert the owner rows twice.
    if (refreshRequest.current) return refreshRequest.current;

    const request = (async (): Promise<RefreshResult> => {
      try {
        const supabase = getSupabaseClient();
        const { data, error: userError } = await supabase.auth.getUser();
        if (userError || !data.user) {
          setStatus("signed_out");
          setUser(null);
          setProfile(null);
          setError(null);
          return { profile: null, error: null };
        }

        setUser(data.user);
        setStatus("signed_in");
        const nextProfile = await ensureAccountProfile(data.user);
        setProfile(nextProfile);
        setError(null);
        return { profile: nextProfile, error: null };
      } catch (cause) {
        const message = authErrorMessage(
          cause,
          "تم تسجيل الدخول، لكن تعذر تجهيز بيانات الحساب. أعد المحاولة.",
        );
        setError(message);
        setProfile(null);
        return { profile: null, error: message };
      }
    })();

    refreshRequest.current = request;
    void request.finally(() => {
      if (refreshRequest.current === request) refreshRequest.current = null;
    });
    return request;
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    void refresh();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setStatus("signed_out");
        setUser(null);
        setProfile(null);
        setError(null);
        return;
      }
      if (["SIGNED_IN", "TOKEN_REFRESHED", "USER_UPDATED", "PASSWORD_RECOVERY"].includes(event)) {
        // Supabase asks callers not to await another auth method inside this callback.
        setTimeout(() => void refresh(), 0);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  const signOut = useCallback(async () => {
    const { error: signOutError } = await getSupabaseClient().auth.signOut();
    if (signOutError) throw signOutError;
    setStatus("signed_out");
    setUser(null);
    setProfile(null);
    setError(null);
  }, []);

  const value = useMemo(
    () => ({ status, user, profile, error, refresh, signOut }),
    [status, user, profile, error, refresh, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
