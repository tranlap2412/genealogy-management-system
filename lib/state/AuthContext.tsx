"use client";

import {
    clearStoredAuth,
    getStoredToken,
    getStoredUser,
    setStoredAuth,
    type User
} from "@/lib/auth/session";
import { QUERY_KEY_AUTH, QUERY_KEY_AUTH_SESSION_ME, STALE_TIME_AUTH_ME_MS } from "@/lib/constants/index";
import { AuthService } from "@/lib/services/auth";
import type { LoginResult, RegisterResponse, VerifyLogin2FAPayload } from "@/lib/types/auth";
import { useMutation, useQuery, useQueryClient, type QueryObserverResult } from "@tanstack/react-query";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

type AuthContextType = {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  verifyLogin2FA: (payload: VerifyLogin2FAPayload) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, password: string, ref?: string) => Promise<RegisterResponse>;
  refetchUser: () => Promise<QueryObserverResult<User, Error>>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const hasToken = !!token;

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      AuthService.login({ email, password }),
    onSuccess: (result) => {
      if (!("token" in result)) return;
      setStoredAuth(result.token, result.user);
      setToken(result.token);
    },
  });

  const registerMutation = useMutation({
    mutationFn: ({ name, email, password, ref }: { name: string; email: string; password: string; ref?: string }) =>
      AuthService.register({ name, email, password, ref }),
  });

  const verifyLogin2FAMutation = useMutation({
    mutationFn: (payload: VerifyLogin2FAPayload) => AuthService.verifyLogin2FA(payload),
    onSuccess: (result) => {
      setStoredAuth(result.token, result.user);
      setToken(result.token);
    },
  });

  const {
    data: user,
    isLoading: isLoadingUser,
    refetch: refetchMe,
  } = useQuery({
    queryKey: QUERY_KEY_AUTH_SESSION_ME(token),
    queryFn: AuthService.me,
    enabled: hasToken,
    retry: false,
    staleTime: STALE_TIME_AUTH_ME_MS,
  });

  useEffect(() => {
    if (!token || !user) return;
    setStoredAuth(token, user);
  }, [token, user]);

  const logout = useCallback(() => {
    const prevToken = getStoredToken();
    clearStoredAuth();
    setToken(null);
    queryClient.setQueryData(QUERY_KEY_AUTH_SESSION_ME(prevToken), null);
    queryClient.removeQueries({ queryKey: QUERY_KEY_AUTH });
  }, [queryClient]);

  useEffect(() => {
    const onLogout = () => logout();
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, [logout]);

  const isLoading = hasToken && isLoadingUser && !getStoredUser();
  const currentUser = user ?? (hasToken ? getStoredUser() : null) ?? null;

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        isLoggedIn: !!currentUser,
        isLoading,
        login: (email, password) => loginMutation.mutateAsync({ email: email.trim(), password }),
        verifyLogin2FA: async (payload) => {
          await verifyLogin2FAMutation.mutateAsync(payload);
        },
        logout,
        register: (name, email, password, ref) =>
          registerMutation.mutateAsync({ name: name.trim(), email: email.trim(), password, ref }),
        refetchUser: () => refetchMe(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

