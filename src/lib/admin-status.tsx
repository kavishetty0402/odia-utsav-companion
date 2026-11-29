import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { checkIsAdmin } from "@/lib/festivals.functions";

const AdminStatusContext = createContext({
  sessionReady: false,
  hasSession: false,
  isAdmin: false,
  checkingAccess: false,
  email: null as string | null,
});

export function AdminStatusProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const runCheckAdmin = useServerFn(checkIsAdmin);
  const [sessionReady, setSessionReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let receivedEvent = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      receivedEvent = true;
      setUserId(session?.user.id ?? null);
      setSessionReady(true);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!active || receivedEvent) return;
      setUserId(data.session?.user.id ?? null);
      setSessionReady(true);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [queryClient, router]);

  const adminQuery = useQuery({
    queryKey: ["admin-status", userId],
    queryFn: () => runCheckAdmin(),
    enabled: sessionReady && Boolean(userId),
    retry: false,
  });

  return (
    <AdminStatusContext.Provider
      value={{
        sessionReady,
        hasSession: Boolean(userId),
        isAdmin: Boolean(userId) && adminQuery.data?.isAdmin === true && !adminQuery.isError,
        checkingAccess: Boolean(userId) && adminQuery.isPending,
        email: userId ? (adminQuery.data?.email ?? null) : null,
      }}
    >
      {children}
    </AdminStatusContext.Provider>
  );
}

export const useAdminStatus = () => useContext(AdminStatusContext);
