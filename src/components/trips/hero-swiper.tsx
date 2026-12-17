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
        autoplay={{ delay: 4500, disableOnInteraction: false }}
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
              <div className="absolute inset-x-0 bottom-24 z-10">
                <div className="container-page">
                  <div className="ml-auto max-w-sm rounded-md border border-white/20 bg-black/35 p-4 text-white backdrop-blur-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">Pinned trip</p>
                    <p className="mt-1 text-[18px] font-semibold leading-tight">{trip.title}</p>
                    <p className="mt-1 text-[13px] text-white/80">{trip.location || "Adventure with StepMark"}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="text-[14px] font-medium">From {formatCurrency(trip.price)}</span>
                      <Link href={`/trip/${trip.slug}`} className="inline-flex items-center gap-1 text-[13px] font-medium text-white underline underline-offset-2">
                        View trip <Icon name="RiArrowRightLine" size={14} />
                      </Link>
                    </div>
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
