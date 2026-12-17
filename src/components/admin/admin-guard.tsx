"use client";

import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { isAdminEmail } from "@/config/admin.config";
import { useAuthUser } from "@/hooks/useAuthUser";
import { Icon } from "@/components/ui/icon";

export const AdminGuard = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const { user, loading } = useAuthUser();
  const allowed = isAdminEmail(user?.email);

  useEffect(() => {
    if (!loading && !allowed) router.replace("/admin");
  }, [allowed, loading, router]);

  if (loading || !allowed) {
    return (
      <div className="section-padding">
        <div className="container-page max-w-[560px]">
          <div className="surface-card flex flex-col items-center gap-4 p-10 text-center">
            <Icon name="RiShieldUserLine" size={28} className="text-label-tertiary" />
            <p className="text-callout text-label-secondary">
              {loading ? "Checking admin access…" : "Admin access required."}
            </p>
            {!loading && (
              <Link href="/admin" className="text-callout font-semibold text-label underline">
                Go to admin login
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
