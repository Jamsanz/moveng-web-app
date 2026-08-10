"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";

interface User {
  _id: string;
  email: string;
  phone: string;
  role: string;
  profile: { firstName: string; lastName: string; avatar?: string };
  wallet: { balance: number };
  loyaltyPoints: { balance: number; tier: string; lifetimeEarned: number };
  referralCode: string;
  isVerified: boolean;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  logout: () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() => {
    if (typeof window === "undefined") return true;
    return !!sessionStorage.getItem("moveng_access_token");
  });

  const fetchUser = useCallback(async () => {
    try {
      const res = await api.get<User>("/users/me");
      setUser(res.data);
    } catch {
      setUser(null);
      sessionStorage.removeItem("moveng_access_token");
      sessionStorage.removeItem("moveng_refresh_token");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const token = sessionStorage.getItem("moveng_access_token");
      if (token) await fetchUser();
      if (!cancelled) setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchUser]);

  const login = async (accessToken: string, refreshToken: string) => {
    sessionStorage.setItem("moveng_access_token", accessToken);
    sessionStorage.setItem("moveng_refresh_token", refreshToken);
    await fetchUser();
  };

  const logout = () => {
    sessionStorage.removeItem("moveng_access_token");
    sessionStorage.removeItem("moveng_refresh_token");
    setUser(null);
    window.location.href = "/auth/login";
  };

  const refreshUser = async () => {
    await fetchUser();
  };

  return (
    <AuthContext value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      refreshUser,
    }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
