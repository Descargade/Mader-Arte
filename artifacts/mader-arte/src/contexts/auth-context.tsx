import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useGetAdminMe, useAdminLogin, useAdminLogout, getGetAdminMeQueryKey } from "@workspace/api-client-react";
import type { AdminUser, LoginInput } from "@workspace/api-client-react";

type AuthContextType = {
  admin: AdminUser | null;
  isLoading: boolean;
  login: (data: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: adminData, isLoading: isGetMeLoading, refetch } = useGetAdminMe({
    query: {
      queryKey: getGetAdminMeQueryKey(),
      retry: false,
      refetchOnWindowFocus: false,
    }
  });

  const loginMutation = useAdminLogin();
  const logoutMutation = useAdminLogout();

  const [admin, setAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    if (adminData) {
      setAdmin(adminData);
    } else if (!isGetMeLoading) {
      setAdmin(null);
    }
  }, [adminData, isGetMeLoading]);

  const login = useCallback(async (data: LoginInput) => {
    await loginMutation.mutateAsync({ data });
    const me = await refetch();
    if (me.data) setAdmin(me.data);
  }, [loginMutation, refetch]);

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync();
    setAdmin(null);
  }, [logoutMutation]);

  return (
    <AuthContext.Provider value={{ admin, isLoading: isGetMeLoading || loginMutation.isPending || logoutMutation.isPending, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
