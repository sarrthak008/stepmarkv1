"use client";

import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import type { Trip } from "@/types/trip";
import { formatCurrency } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { EnquiryTrigger } from "@/components/forms/enquiry-trigger";

export const HeroSwiper = ({ trips }: { trips: Trip[] }) => {
  if (trips.length === 0) {
    return (
      <>
        <Image src="/images/hero.jpg" alt="StepMark adventure" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="hero-scrim -z-10 absolute inset-0" />
      </>
    );
  }

  return (
    <div className="absolute inset-0 -z-10">
      <Swiper
        modules={[Autoplay, EffectFade, Pagination]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={900}
        autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
        pagination={{ clickable: true }}
        loop={trips.length > 1}
        className="h-full w-full"
      >
        {trips.map((trip, index) => (
          <SwiperSlide key={trip.id}>
            <div className="relative h-full w-full">
              <Image
                src={trip.images[0] ?? "/images/hero.jpg"}
                alt={trip.title}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
              />
              <div className="hero-scrim absolute inset-0" />
              <div className="absolute inset-x-0 bottom-28 z-10">
                <div className="container-page">
                  <div className="animate-hero-card w-full max-w-xl rounded-md border border-white/20 bg-black/45 p-5 text-white shadow-2xl backdrop-blur-md sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-md border border-white/25 bg-white/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85">
                        Pinned by StepMark
                      </span>
                      <span className="text-[11px] tabular text-white/65">
                        {String(index + 1).padStart(2, "0")} / {String(trips.length).padStart(2, "0")}
                      </span>
                    </div>
                    <h2 className="mt-3 text-[26px] font-semibold leading-tight sm:text-[32px]">{trip.title}</h2>
                    <p className="mt-1 text-[13px] text-white/80">{trip.location || "Adventure with StepMark"}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-white/85">
                      <span className="rounded-md border border-white/20 bg-white/10 px-2 py-1">From {formatCurrency(trip.price)}</span>
                      {trip.days.length > 0 && <span className="rounded-md border border-white/20 bg-white/10 px-2 py-1">{trip.days.length} days</span>}
                      {trip.difficulty && <span className="rounded-md border border-white/20 bg-white/10 px-2 py-1">{trip.difficulty}</span>}
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/trip/${trip.slug}`}
                        className="inline-flex h-10 items-center gap-2 rounded-md bg-white px-4 text-[13px] font-semibold text-black transition-transform hover:-translate-y-0.5"
                      >
                        View trip <Icon name="RiArrowRightLine" size={15} />
                      </Link>
                      <EnquiryTrigger
                        variant="plain"
                        size="sm"
                        className="border border-white/35 text-white hover:bg-white/10"
                        context={{ interestedIn: "trip", interestedId: trip.slug, name: trip.title }}
                      >
                        Enquire
                      </EnquiryTrigger>
                    </div>
                    <p className="mt-4 text-[11px] text-white/60">Swipe to explore pinned trips</p>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};
