import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage';
import type { CustomerUser, SavedAddress } from '../types';

interface StoredUser extends CustomerUser {
  passwordHash: string; // Demo-only local obfuscation; real apps use Supabase Auth
}

const DEMO_USERS: StoredUser[] = [
  {
    id: 'user-demo-aarav',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    mobile: '9820145678',
    role: 'customer',
    passwordHash: 'demo-seasonly',
    createdAt: '2026-10-12T08:00:00.000Z',
    addresses: [
      {
        id: 'addr-1',
        label: 'Home',
        fullName: 'Aarav Mehta',
        mobile: '9820145678',
        addressLine: '1402, Crest Residency, Linking Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400050',
        isDefault: true,
      },
      {
        id: 'addr-2',
        label: 'Studio',
        fullName: 'Aarav Mehta',
        mobile: '9820145678',
        addressLine: 'Unit 4B, Lower Parel Design District',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400013',
      },
    ],
  },
];

// Separate admin demo credentials clearly flagged as local demo access
const ADMIN_DEMO_EMAIL = 'admin@seasonly.in';
const ADMIN_DEMO_PASS = 'seasonly2026';

interface AuthContextValue {
  user: CustomerUser | null;
  isAdminAuthenticated: boolean;
  allDemoCustomers: CustomerUser[];
  loginCustomer: (email: string, password: string) => { ok: boolean; message: string };
  signupCustomer: (
    name: string,
    email: string,
    mobile: string,
    password: string
  ) => { ok: boolean; message: string };
  logoutCustomer: () => void;
  updateProfile: (patch: Pick<CustomerUser, 'name' | 'mobile'>) => void;
  addAddress: (address: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  loginAdmin: (email: string, password: string) => { ok: boolean; message: string };
  logoutAdmin: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<StoredUser[]>(() =>
    readStorage<StoredUser[]>(STORAGE_KEYS.USERS, DEMO_USERS)
  );
  const [activeUserId, setActiveUserId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.ACTIVE_USER, null)
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.ADMIN_SESSION, false)
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.USERS, users);
  }, [users]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ACTIVE_USER, activeUserId);
  }, [activeUserId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADMIN_SESSION, isAdminAuthenticated);
  }, [isAdminAuthenticated]);

  const user = useMemo<CustomerUser | null>(() => {
    if (!activeUserId) return null;
    const found = users.find((u) => u.id === activeUserId);
    if (!found) return null;
    const { passwordHash: _omit, ...safe } = found;
    return safe;
  }, [activeUserId, users]);

  const allDemoCustomers = useMemo<CustomerUser[]>(
    () =>
      users.map(({ passwordHash: _omit, ...safe }) => safe),
    [users]
  );

  const loginCustomer = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found || found.passwordHash !== password) {
        return { ok: false, message: 'Invalid email or password.' };
      }
      setActiveUserId(found.id);
      return { ok: true, message: `Welcome back, ${found.name}.` };
    },
    [users]
  );

  const signupCustomer = useCallback(
    (name: string, email: string, mobile: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, message: 'An account with this email already exists.' };
      }
      const newUser: StoredUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        mobile: mobile.trim(),
        role: 'customer',
        passwordHash: password,
        addresses: [],
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, newUser]);
      setActiveUserId(newUser.id);
      return { ok: true, message: `Account created. Welcome to SEASONLY, ${newUser.name}!` };
    },
    [users]
  );

  const logoutCustomer = useCallback(() => {
    setActiveUserId(null);
  }, []);

  const updateProfile = useCallback(
    (patch: Pick<CustomerUser, 'name' | 'mobile'>) => {
      if (!activeUserId) return;
      setUsers((prev) =>
        prev.map((u) => (u.id === activeUserId ? { ...u, ...patch } : u))
      );
    },
    [activeUserId]
  );

  const addAddress = useCallback(
    (address: Omit<SavedAddress, 'id'>) => {
      if (!activeUserId) return;
      const newAddr: SavedAddress = { ...address, id: `addr-${Date.now()}` };
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== activeUserId) return u;
          const existing = address.isDefault
            ? u.addresses.map((a) => ({ ...a, isDefault: false }))
            : u.addresses;
          return {
            ...u,
            addresses: [newAddr, ...existing],
          };
        })
      );
    },
    [activeUserId]
  );

  const removeAddress = useCallback(
    (id: string) => {
      if (!activeUserId) return;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === activeUserId
            ? { ...u, addresses: u.addresses.filter((a) => a.id !== id) }
            : u
        )
      );
    },
    [activeUserId]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      if (!activeUserId) return;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === activeUserId
            ? {
                ...u,
                addresses: u.addresses.map((a) => ({
                  ...a,
                  isDefault: a.id === id,
                })),
              }
            : u
        )
      );
    },
    [activeUserId]
  );

  const loginAdmin = useCallback((email: string, password: string) => {
    if (
      email.trim().toLowerCase() === ADMIN_DEMO_EMAIL &&
      password === ADMIN_DEMO_PASS
    ) {
      setIsAdminAuthenticated(true);
      return { ok: true, message: 'Signed in to SEASONLY Admin.' };
    }
    return {
      ok: false,
      message: 'Invalid admin credentials. (Demo: admin@seasonly.in / seasonly2026)',
    };
  }, []);

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdminAuthenticated,
      allDemoCustomers,
      loginCustomer,
      signupCustomer,
      logoutCustomer,
      updateProfile,
      addAddress,
      removeAddress,
      setDefaultAddress,
      loginAdmin,
      logoutAdmin,
    }),
    [
      user,
      isAdminAuthenticated,
      allDemoCustomers,
      loginCustomer,
      signupCustomer,
      logoutCustomer,
      updateProfile,
      addAddress,
      removeAddress,
      setDefaultAddress,
      loginAdmin,
      logoutAdmin,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
