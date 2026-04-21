import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type User = {
  id: string;
  email: string;
  ownerName: string;
  pharmacyName: string;
  phone: string;
};

type StoredUser = User & { password: string };

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: Omit<StoredUser, "id">) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_KEY = "@chifanova/session";
const USERS_KEY = "@chifanova/users";

const DEMO_USER: StoredUser = {
  id: "demo-1",
  email: "demo@chifanova.dz",
  password: "demo1234",
  ownerName: "Dr. Amine Belkacem",
  pharmacyName: "Pharmacie Centrale",
  phone: "+213 555 010 020",
};

async function getUsers(): Promise<StoredUser[]> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  if (!raw) {
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify([DEMO_USER]));
    return [DEMO_USER];
  }
  try {
    return JSON.parse(raw) as StoredUser[];
  } catch {
    return [DEMO_USER];
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      try {
        await getUsers();
        const session = await AsyncStorage.getItem(SESSION_KEY);
        if (session) setUser(JSON.parse(session) as User);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const users = await getUsers();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password,
    );
    if (!found) return false;
    const sessionUser: User = {
      id: found.id,
      email: found.email,
      ownerName: found.ownerName,
      pharmacyName: found.pharmacyName,
      phone: found.phone,
    };
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return true;
  }, []);

  const register = useCallback(async (data: Omit<StoredUser, "id">) => {
    const users = await getUsers();
    if (
      users.some(
        (u) => u.email.toLowerCase() === data.email.trim().toLowerCase(),
      )
    ) {
      return false;
    }
    const newUser: StoredUser = {
      ...data,
      email: data.email.trim(),
      id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
    };
    const next = [...users, newUser];
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(next));
    const sessionUser: User = {
      id: newUser.id,
      email: newUser.email,
      ownerName: newUser.ownerName,
      pharmacyName: newUser.pharmacyName,
      phone: newUser.phone,
    };
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return true;
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
