"use client";

import { useEffect, useState } from "react";
import { sileo } from "sileo";
import { defaultAppSettings, type AppSettings } from "@/config/settings.config";
import { getAppSettingsClient, saveAppSettingsClient } from "@/services/settings-client.service";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Textarea } from "@/components/ui/input";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(defaultAppSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        setSettings(await getAppSettingsClient());
      } catch (e) {
        sileo.error({ title: "Could not load settings", description: e instanceof Error ? e.message : "Try again." });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = async () => {
    const errors: string[] = [];
    if (!settings.branding.siteName.trim()) errors.push("Site name is required.");
    if (!settings.contact.phone.trim()) errors.push("Phone is required.");
    if (!settings.contact.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.contact.email)) errors.push("A valid email is required.");
    if (settings.bookingRules.maxSeatsPerBooking < 1) errors.push("Max seats per booking must be at least 1.");
    if (settings.search.debounceMs < 100 || settings.search.debounceMs > 2000) errors.push("Typing delay must be between 100 and 2000 ms.");
    if (settings.search.maxResults < 1 || settings.search.maxResults > 12) errors.push("Results per section must be between 1 and 12.");
    if (errors.length) {
      sileo.error({ title: "Please fix settings", description: errors[0] });
      return;
    }
    setSaving(true);
    try {
      await saveAppSettingsClient(settings);
      sileo.success({ title: "Settings saved", description: "Your changes were saved." });
    } catch (e) {
      sileo.error({ title: "Could not save settings", description: e instanceof Error ? e.message : "Try again." });
    } finally {
      setSaving(false);
    }
  };

  const set = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => setSettings((prev) => ({ ...prev, [key]: value }));

  const sendTestNotification = async () => {
    if (!settings.notifications.master) {
      sileo.error({ title: "Notifications are off", description: "Turn on notifications first, then test." });
      return;
    }
    if (typeof window === "undefined" || !("Notification" in window)) {
      sileo.error({ title: "Notifications not supported", description: "This browser does not support notifications." });
      return;
    }

    try {
      const permission = Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;

      if (permission !== "granted") {
        sileo.error({ title: "Permission not granted", description: "Allow notifications in your browser settings and try again." });
        return;
      }

      const title = "StepMark test notification";
      const body = "Notifications are enabled and working on this device.";

      // Local browser notification (works as a practical test even without FCM backend).
      if ("serviceWorker" in navigator) {
        try {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.showNotification(title, { body, icon: "/brand/logo-dark.svg" });
          } else {
            new Notification(title, { body, icon: "/brand/logo-dark.svg" });
          }
        } catch {
          new Notification(title, { body, icon: "/brand/logo-dark.svg" });
        }
      } else {
        new Notification(title, { body, icon: "/brand/logo-dark.svg" });
      }

      sileo.success({ title: "Test notification sent", description: "If you didn't see it, check browser/system notification settings." });
    } catch (e) {
      sileo.error({ title: "Could not send test notification", description: e instanceof Error ? e.message : "Try again." });
    }
  };

  return (
    <AdminShell
      title="Settings"
      subtitle="Control site details, booking rules and homepage behaviour."
      action={<Button onClick={() => void save()} loading={saving}>Save settings</Button>}
    >
      {loading ? (
        <div className="surface-card p-6 text-[14px] text-label-secondary">Loading settings…</div>
      ) : (
        <div className="grid gap-4">
          <section className="surface-card p-5">
            <h2 className="text-[15px] font-semibold text-label">Brand & contact</h2>
            <p className="mt-1 text-[13px] text-label-secondary">These details are used across the website.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Site name *" value={settings.branding.siteName} onChange={(e) => set("branding", { ...settings.branding, siteName: e.target.value })} />
              <Input label="Tagline" value={settings.branding.tagline} onChange={(e) => set("branding", { ...settings.branding, tagline: e.target.value })} />
              <Input label="Phone *" value={settings.contact.phone} onChange={(e) => set("contact", { ...settings.contact, phone: e.target.value })} />
              <Input label="WhatsApp number" value={settings.contact.whatsappNumber} onChange={(e) => set("contact", { ...settings.contact, whatsappNumber: e.target.value })} />
              <Input label="Email *" type="email" value={settings.contact.email} onChange={(e) => set("contact", { ...settings.contact, email: e.target.value })} />
              <Input label="Working hours" value={settings.contact.hours} onChange={(e) => set("contact", { ...settings.contact, hours: e.target.value })} />
            </div>
            <div className="mt-4 grid gap-4">
              <Input label="Address" value={settings.contact.address} onChange={(e) => set("contact", { ...settings.contact, address: e.target.value })} />
              <Textarea label="Default WhatsApp message" rows={2} value={settings.contact.whatsappDefaultMessage} onChange={(e) => set("contact", { ...settings.contact, whatsappDefaultMessage: e.target.value })} />
            </div>
          </section>

          <section className="surface-card p-5">
            <h2 className="text-[15px] font-semibold text-label">Search</h2>
            <p className="mt-1 text-[13px] text-label-secondary">Fine-tune the search sheet used by visitors.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Typing delay (ms)" type="number" min={100} max={2000} value={settings.search.debounceMs} onChange={(e) => set("search", { ...settings.search, debounceMs: Number(e.target.value) })} helper="Search waits for this pause before fetching." />
              <Input label="Results per section" type="number" min={1} max={12} value={settings.search.maxResults} onChange={(e) => set("search", { ...settings.search, maxResults: Number(e.target.value) })} />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              <Checkbox id="search-close-select" label="Close after opening a result" checked={settings.search.closeOnSelect} onChange={(v) => set("search", { ...settings.search, closeOnSelect: v })} />
              <Checkbox id="search-trip-types" label="Show matching trip types" checked={settings.search.showTripTypes} onChange={(v) => set("search", { ...settings.search, showTripTypes: v })} />
            </div>
          </section>

          <section className="surface-card p-5">
            <h2 className="text-[15px] font-semibold text-label">Booking rules</h2>
            <p className="mt-1 text-[13px] text-label-secondary">Control how bookings and enquiries behave.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Input label="Max seats per booking" type="number" min={1} value={settings.bookingRules.maxSeatsPerBooking} onChange={(e) => set("bookingRules", { ...settings.bookingRules, maxSeatsPerBooking: Number(e.target.value) })} />
              <Input label="Hold time (minutes)" type="number" min={0} value={settings.bookingRules.holdTimeMinutes} onChange={(e) => set("bookingRules", { ...settings.bookingRules, holdTimeMinutes: Number(e.target.value) })} />
              <Input label="Free cancellation (hours)" type="number" min={0} value={settings.bookingRules.cancellationWindowHours} onChange={(e) => set("bookingRules", { ...settings.bookingRules, cancellationWindowHours: Number(e.target.value) })} />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              <Checkbox id="auto-confirm" label="Auto-confirm bookings" checked={settings.bookingRules.autoConfirm} onChange={(v) => set("bookingRules", { ...settings.bookingRules, autoConfirm: v })} />
              <Checkbox id="aadhaar-required" label="Require ID for Indian guests" checked={settings.bookingRules.aadhaarRequired} onChange={(v) => set("bookingRules", { ...settings.bookingRules, aadhaarRequired: v })} />
            </div>
          </section>

          <section className="surface-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-semibold text-label">Notifications</h2>
                <p className="mt-1 text-[13px] text-label-secondary">Turn browser notifications on/off and send a test notification.</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => void sendTestNotification()}>Send test notification</Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              <Checkbox
                id="notifications-master"
                label="Enable notifications"
                checked={settings.notifications.master}
                onChange={(v) => set("notifications", { ...settings.notifications, master: v })}
              />
              <Checkbox
                id="notifications-sound"
                label="Sound"
                checked={settings.notifications.sound}
                onChange={(v) => set("notifications", { ...settings.notifications, sound: v })}
              />
              <Checkbox
                id="notifications-email-copy"
                label="Email copy"
                checked={settings.notifications.emailCopy}
                onChange={(v) => set("notifications", { ...settings.notifications, emailCopy: v })}
              />
            </div>
            <p className="mt-3 text-[12px] text-label-tertiary">
              Test uses browser notifications on this device. Push/FCM backend delivery is still not fully wired.
            </p>
          </section>

          <section className="surface-card p-5">
            <h2 className="text-[15px] font-semibold text-label">Reviews & SEO</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Default SEO title" value={settings.seo.defaultTitle} onChange={(e) => set("seo", { ...settings.seo, defaultTitle: e.target.value })} />
              <Input label="Google Analytics ID" value={settings.seo.googleAnalyticsId} onChange={(e) => set("seo", { ...settings.seo, googleAnalyticsId: e.target.value })} placeholder="G-..." />
            </div>
            <div className="mt-4">
              <Textarea label="Default SEO description" rows={2} value={settings.seo.defaultDescription} onChange={(e) => set("seo", { ...settings.seo, defaultDescription: e.target.value })} />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              <Checkbox id="auto-approve-reviews" label="Auto-approve reviews" checked={settings.reviews.autoApprove} onChange={(v) => set("reviews", { ...settings.reviews, autoApprove: v })} />
              <Checkbox id="show-reviews-home" label="Show reviews on home page" checked={settings.reviews.showOnHome} onChange={(v) => set("reviews", { ...settings.reviews, showOnHome: v })} />
              <Checkbox id="robots-index" label="Allow search indexing" checked={settings.seo.robotsIndex} onChange={(v) => set("seo", { ...settings.seo, robotsIndex: v })} />
            </div>
          </section>

          <section className="surface-card p-5">
            <h2 className="text-[15px] font-semibold text-label">Homepage</h2>
            <p className="mt-1 text-[13px] text-label-secondary">Choose which sections appear on the home page.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(settings.homepage.sections).map(([key, value]) => (
                <Checkbox
                  key={key}
                  id={`home-${key}`}
                  label={key.charAt(0).toUpperCase() + key.slice(1)}
                  checked={Boolean(value)}
                  onChange={(v) => set("homepage", { ...settings.homepage, sections: { ...settings.homepage.sections, [key]: v } })}
                />
              ))}
            </div>
            <div className="mt-4 max-w-xs">
              <Input label="Trips in hero strip" type="number" min={1} max={12} value={settings.homepage.heroTipCount} onChange={(e) => set("homepage", { ...settings.homepage, heroTipCount: Number(e.target.value) })} />
            </div>
          </section>

          <div className="flex justify-end">
            <Button onClick={() => void save()} loading={saving}>Save settings</Button>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
