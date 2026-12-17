"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { getAuthClient } from "@/lib/firebase/client";

export const useAuthUser = () => {
  const [auth] = useState(() => getAuthClient());
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => auth !== null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setLoading(false);
    });
  }, [auth]);

  const getIdToken = async (): Promise<string | null> =>
    auth?.currentUser ? auth.currentUser.getIdToken() : null;

  const logout = async (): Promise<void> => {
    if (auth) await signOut(auth);
  };

  return { user, loading, getIdToken, signOut: logout };
};
