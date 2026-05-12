"use client";

import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import type { Role, UserProfile } from "@/types";

type AuthContextValue = {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string, role?: Role) => Promise<void>;
  register: (email: string, password: string, role: Role, linkedChildUID?: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const demoProfileKey = "trustledger-demo-profile";

function demoProfile(email: string, role: Role, linkedChildUID?: string): UserProfile {
  return {
    uid: role === "student" ? "demo-student" : "demo-parent",
    email,
    role,
    linkedChildUID: role === "parent" ? linkedChildUID || "demo-student" : undefined,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      const savedProfile = window.localStorage.getItem(demoProfileKey);
      if (savedProfile) setProfile(JSON.parse(savedProfile) as UserProfile);
      setLoading(false);
      return;
    }

    return onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const profileRef = doc(db, "users", currentUser.uid);
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        setProfile({ uid: currentUser.uid, email: currentUser.email ?? "", ...profileSnap.data() } as UserProfile);
      } else {
        const fallback: UserProfile = { uid: currentUser.uid, email: currentUser.email ?? "", role: "student" };
        await setDoc(profileRef, { ...fallback, createdAt: serverTimestamp() }, { merge: true });
        setProfile(fallback);
      }
      setLoading(false);
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      login: async (email, password, role = "student") => {
        if (!isFirebaseConfigured) {
          const nextProfile = demoProfile(email, role);
          window.localStorage.setItem(demoProfileKey, JSON.stringify(nextProfile));
          setProfile(nextProfile);
          return;
        }
        await signInWithEmailAndPassword(auth, email, password);
      },
      register: async (email, password, role, linkedChildUID) => {
        if (!isFirebaseConfigured) {
          const nextProfile = demoProfile(email, role, linkedChildUID);
          window.localStorage.setItem(demoProfileKey, JSON.stringify(nextProfile));
          setProfile(nextProfile);
          return;
        }
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const nextProfile: UserProfile = {
          uid: credential.user.uid,
          email,
          role,
          linkedChildUID: linkedChildUID || undefined,
        };
        await setDoc(doc(db, "users", credential.user.uid), {
          ...nextProfile,
          createdAt: serverTimestamp(),
        });
        setProfile(nextProfile);
      },
      logout: async () => {
        if (!isFirebaseConfigured) {
          window.localStorage.removeItem(demoProfileKey);
          setProfile(null);
          return;
        }
        await signOut(auth);
      },
    }),
    [loading, profile, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
