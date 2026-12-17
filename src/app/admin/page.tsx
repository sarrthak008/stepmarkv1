"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { adminEmail, isAdminEmail } from "@/config/admin.config";
import { useAuthUser } from "@/hooks/useAuthUser";
import { getAuthClient } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, loading, signOut } = useAuthUser();
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (isAdminEmail(user.email)) {
      router.replace("/admin/dashboard");
    }
  }, [router, user]);

  const signIn = async () => {
    setError(null);
    if (!adminEmail) {
      setError("Admin email is not configured. Set NEXT_PUBLIC_ADMIN_EMAIL in .env.local and restart the dev server.");
      return;
    }
    const auth = getAuthClient();
    if (!auth) {
      setError("Firebase is not configured. Check .env.local and restart the dev server.");
      return;
    }
    setWorking(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const email = result.user.email?.toLowerCase() ?? "";
      if (!isAdminEmail(email)) {
        await signOut();
        setError("This Google account is not allowed for admin access.");
        return;
      }
      router.replace("/admin/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed.");
    } finally {
      setWorking(false);
    }
  };

  const blocked = user !== null && !isAdminEmail(user.email);

  return (
    <div className="section-padding">
      <div className="container-page max-w-[560px]">
        <div className="surface-card p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-md bg-bg-tertiary text-label">
            <Icon name="RiShieldUserLine" size={28} />
          </span>
          <p className="mt-5 text-caption font-semibold uppercase tracking-[0.14em] text-label">Admin</p>
          <h1 className="mt-2 text-title-2">Admin login</h1>
          <p className="mt-3 text-callout text-label-secondary">
            Sign in with the authorized Google account to access the StepMark dashboard.
          </p>

          {loading ? (
            <p className="mt-6 text-callout text-label-secondary">Checking sign-in…</p>
          ) : (
            <div className="mt-6 flex flex-col gap-3">
              <Button variant="primary" size="lg" onClick={signIn} loading={working} className="w-full">
                Continue with Google
              </Button>
              {blocked && (
                <Button variant="plain" onClick={() => void signOut()} className="w-full">
                  Sign out
                </Button>
              )}
            </div>
          )}

          {error && <p className="mt-4 text-footnote text-danger">{error}</p>}

          <div className="mt-6 flex justify-center gap-4 text-caption text-label-secondary">
            <Link href="/" className="hover:text-label">Back to site</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
