"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { adminNav } from "@/config/admin.config";
import { useAuthUser } from "@/hooks/useAuthUser";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { AdminGuard } from "./admin-guard";

export const AdminShell = ({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuthUser();

  return (
    <AdminGuard>
      <div className="min-h-[70dvh] bg-bg-secondary">
        <div className="container-admin grid gap-6 py-6 pb-24 lg:grid-cols-[220px_1fr] lg:pb-8">
          <aside className="surface-card hidden h-fit p-3 lg:block">
            <div className="px-3 pb-3 pt-2">
              <p className="text-[13px] font-semibold tracking-tight text-label">StepMark</p>
              <p className="text-[12px] text-label-tertiary">Admin console</p>
            </div>
            <nav className="flex flex-col gap-1" aria-label="Admin navigation">
              {adminNav.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-[14px] transition-colors",
                      active ? "bg-label text-bg" : "text-label-secondary hover:bg-bg-tertiary hover:text-label",
                    )}
                  >
                    <Icon name={item.icon} size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 border-t border-separator pt-4">
              <p className="truncate px-3 text-[12px] text-label-tertiary" title={user?.email ?? ""}>
                {user?.email}
              </p>
              <div className="mt-3 flex gap-2">
                <Link href="/" className="flex-1 rounded-md border border-separator bg-bg px-3 py-2 text-center text-[13px] font-medium text-label hover:bg-bg-secondary">
                  View site
                </Link>
                <Button
                  variant="plain"
                  size="sm"
                  className="flex-1"
                  onClick={async () => {
                    await signOut();
                    router.replace("/admin");
                  }}
                >
                  Sign out
                </Button>
              </div>
            </div>
          </aside>

          <main className="min-w-0">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-title-3">{title}</h1>
                {subtitle && <p className="mt-1 text-[14px] text-label-secondary">{subtitle}</p>}
              </div>
              {action ? <div className="shrink-0">{action}</div> : null}
            </div>
            {children}
          </main>
        </div>

        <nav
          className="fixed inset-x-0 bottom-0 z-[90] border-t border-separator bg-bg/95 backdrop-blur lg:hidden"
          aria-label="Admin navigation"
          style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 pt-2">
            {adminNav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-1 rounded-md px-1 py-2 text-[11px] font-medium",
                    active ? "bg-bg-tertiary text-label" : "text-label-tertiary",
                  )}
                >
                  <Icon name={item.icon} size={20} className={active ? "text-label" : "text-label-secondary"} />
                  <span className="truncate w-full text-center">{item.label.replace("Cars & cabs", "Cars")}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </AdminGuard>
  );
};
