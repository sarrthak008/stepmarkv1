"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import { brand } from "@/config/brand.config";
import { navItems, primaryCta } from "@/config/nav.config";
import { getNavTripTypes } from "@/config/trip-types.config";
import { useTheme } from "@/hooks/useTheme";
import { useUiStore } from "@/store/ui.store";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "./theme-toggle";

const navTripTypes = getNavTripTypes();

export const Navbar = () => {
  const pathname = usePathname();
  const { theme } = useTheme();
  const { setSearchOpen, openEnquiry, mobileMenuOpen, setMobileMenuOpen } = useUiStore();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileActiveType, setMobileActiveType] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // GSAP stagger animation for columns when the desktop mega menu opens
  useEffect(() => {
    if (megaOpen && dropdownRef.current) {
      const items = dropdownRef.current.querySelectorAll(".dropdown-col");
      gsap.fromTo(
        items,
        { y: -15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.08, ease: "power2.out" }
      );
    }
  }, [megaOpen]);

  // GSAP mobile menu slide-in animation
  useEffect(() => {
    if (mobileMenuOpen && mobileMenuRef.current) {
      gsap.fromTo(
        mobileMenuRef.current,
        { x: "100%", opacity: 0 },
        { x: "0%", opacity: 1, duration: 0.4, ease: "power3.out" }
      );
    }
  }, [mobileMenuOpen]);

  // Close mega menu on Escape key
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [megaOpen]);

  return (
    <>
      {/* Backdrop blur overlay for the rest of the page when desktop mega menu is open */}
      {megaOpen && (
        <div
          className="fixed inset-0 top-14 bg-black/30 backdrop-blur-sm z-[90] transition-all hidden lg:block"
          onClick={() => setMegaOpen(false)}
        />
      )}

      {/* Expanding Navbar Container using your theme's material-blur & separator tokens */}
      <header
        onMouseLeave={() => setMegaOpen(false)}
        className={cn(
          "material-blur w-screen fixed top-0 z-[100] transition-all duration-300 ease-in-out border-b border-separator",
          megaOpen ? "lg:h-[420px] h-14 shadow-2" : "h-14"
        )}
      >
        {/* Top Header Row */}
        <div className="container-page h-14 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            aria-label={`${brand.name} home`}
            onClick={() => setMegaOpen(false)}
            className="flex shrink-0 items-center gap-2 cursor-pointer"
          >
            <Image
              src={theme === "dark" ? brand.logo.dark : brand.logo.light}
              alt={brand.logo.alt}
              width={132}
              height={32}
              priority
              className="h-8 w-auto"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary" className="hidden lg:flex gap-7 relative items-center h-full">
            {navItems.map((item) => {
              const isTrips = item.href === "/trips";
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const isOpen = isTrips && megaOpen;

              return (
                <div
                  key={item.href}
                  onMouseEnter={() => setMegaOpen(isTrips)}
                  className="h-full flex items-center"
                >
                  <Link
                    href={item.href}
                    onClick={() => setMegaOpen(false)}
                    className={cn(
                      "text-sm cursor-pointer font-medium transition-colors flex items-center gap-1",
                      isOpen || active
                        ? "text-label font-semibold"
                        : "text-label-secondary hover:text-label"
                    )}
                  >
                    {item.label}
                    {isTrips && (
                      <Icon
                        name="RiArrowDownSLine"
                        size={16}
                        className={cn("transition-transform duration-200", isOpen && "rotate-180")}
                      />
                    )}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search trips, stays and cabs"
              className="grid size-10 place-items-center rounded-md text-label-secondary hover:bg-bg-tertiary hover:text-label transition-colors cursor-pointer"
            >
              <Icon name="RiSearchLine" size={20} />
            </button>

            {/* Theme Toggle */}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            {/* Account Link */}
            <Link
              href="/login"
              aria-label="Account"
              className="hidden sm:grid size-10 place-items-center rounded-md text-label-secondary hover:bg-bg-tertiary hover:text-label transition-colors"
            >
              <Icon name="RiUser3Line" size={20} />
            </Link>

            {/* Primary CTA Pill (Adapts automatically to light & dark theme) */}
            <Link
              href={primaryCta.href}
              className="hidden md:inline-flex items-center cursor-pointer text-sm font-medium bg-label text-bg px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
            >
              {primaryCta.label}
            </Link>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setMegaOpen(false);
              }}
              className="lg:hidden grid size-10 place-items-center rounded-md z-[1001] text-label hover:bg-bg-tertiary cursor-pointer"
            >
              <Icon name={mobileMenuOpen ? "RiCloseLine" : "RiMenuLine"} size={24} />
            </button>
          </div>
        </div>

        {/* Mega Menu Content Expanded Inside the Navbar (Desktop Only) */}
        {megaOpen && (
          <div
            ref={dropdownRef}
            className="container-page pt-6 hidden lg:flex flex-col justify-between h-[350px] text-label overflow-hidden"
          >
            {/* 4-Column Trip Types Grid */}
            <div className="grid grid-cols-4 gap-8">
              {navTripTypes.map((type) => (
                <div key={type.id} className="dropdown-col flex flex-col gap-2">
                  <Link
                    href={`/trips/${type.slug}`}
                    onClick={() => setMegaOpen(false)}
                    className="flex items-center gap-2 text-xs font-semibold text-label-tertiary uppercase tracking-wider mb-1 hover:text-label transition-colors"
                  >
                    <Icon name={type.icon} size={16} className="text-label-secondary" />
                    {type.label}
                  </Link>

                  <div className="flex flex-col gap-2">
                    {type.subTypes.map((subType) => (
                      <Link
                        key={subType.id}
                        href={`/trips/${type.slug}/${subType.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="text-sm font-semibold cursor-pointer text-label-secondary hover:text-label transition-colors"
                      >
                        {subType.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Quick Action Bar inside Mega Menu */}
            <div className="dropdown-col flex items-center justify-between border-t border-separator pt-4 pb-6">
              <Link
                href="/trips"
                onClick={() => setMegaOpen(false)}
                className="text-sm font-semibold text-label hover:underline"
              >
                View all trips →
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMegaOpen(false);
                  openEnquiry();
                }}
                className="text-sm font-medium text-label-secondary hover:text-label cursor-pointer"
              >
                Plan a custom trip
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-[110] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Slide-in Drawer */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="fixed top-0 right-0 h-screen w-[82%] max-w-sm bg-bg text-label shadow-2xl flex flex-col pt-20 px-6 lg:hidden overflow-y-auto z-[120] border-l border-separator"
        >
          {/* Primary Nav Links */}
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-3.5 border-b border-separator flex items-center gap-3 text-base font-semibold text-label"
            >
              <Icon name={item.icon} size={20} className="text-label-secondary" />
              <span>{item.label}</span>
            </Link>
          ))}

          {/* Explore Trips Section Header */}
          <span className="text-xs font-bold text-label-tertiary uppercase tracking-wider mt-6 mb-2">
            Explore Trips
          </span>

          {/* Trip Types Accordion */}
          {navTripTypes.map((type) => {
            const isMobileOpen = mobileActiveType === type.id;

            return (
              <div key={type.id} className="py-3 border-b border-separator">
                <div
                  onClick={() => setMobileActiveType(isMobileOpen ? null : type.id)}
                  className="flex justify-between items-center text-base font-semibold text-label cursor-pointer py-1"
                >
                  <span className="flex items-center gap-3">
                    <Icon name={type.icon} size={20} className="text-label-secondary" />
                    {type.label}
                  </span>
                  <Icon
                    name="RiArrowDownSLine"
                    size={20}
                    className={cn("transition-transform text-label-secondary", isMobileOpen && "rotate-180")}
                  />
                </div>

                {/* Mobile Subsections Accordion */}
                {isMobileOpen && (
                  <div className="pl-4 mt-2 flex flex-col gap-2 bg-bg-secondary py-3 px-3 rounded-lg">
                    <Link
                      href={`/trips/${type.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs font-bold text-label uppercase py-1"
                    >
                      All {type.label} →
                    </Link>
                    {type.subTypes.map((subType) => (
                      <Link
                        key={subType.id}
                        href={`/trips/${type.slug}/${subType.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-sm text-label-secondary py-1 cursor-pointer hover:text-label font-medium"
                      >
                        {subType.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Bottom Actions */}
          <div className="mt-8 mb-8 flex flex-col gap-3">
            <div className="flex items-center justify-between py-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm font-medium text-label-secondary hover:text-label"
              >
                <Icon name="RiUser3Line" size={18} />
                Account
              </Link>
              <ThemeToggle />
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openEnquiry();
              }}
              className="w-full bg-label text-bg py-3 rounded-lg font-medium text-sm cursor-pointer hover:opacity-90 transition-opacity"
            >
              {primaryCta.label}
            </button>
          </div>
        </div>
      )}
    </>
  );
};