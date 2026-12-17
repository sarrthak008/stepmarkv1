"use client";

import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { homeCopy } from "@/constants/home";
import type { Trip } from "@/types/trip";
import { TripCard } from "./trip-card";

export const HeroStrip = ({ newlyAdded, upcoming }: { newlyAdded: Trip[]; upcoming: Trip[] }) => {
  const [tab, setTab] = useState<"new" | "upcoming">("new");
  const trips = tab === "new" ? newlyAdded : upcoming;

  return (
    <div className="mt-8">
      <div className="mb-4 flex justify-center gap-2">
        {([
          { label: homeCopy.newlyAdded, value: "new" as const },
          { label: homeCopy.upcoming, value: "upcoming" as const },
        ]).map((option) => {
          const active = tab === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setTab(option.value)}
              className={`rounded-md border px-4 py-2 text-[13px] font-medium transition-colors ${active ? "border-white bg-white text-black" : "border-white/30 bg-black/20 text-white hover:bg-black/35"}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {trips.length === 0 ? (
        <p className="text-center text-[14px] text-white/85">
          New departures are being added. Check back soon.
        </p>
      ) : (
        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={16}
          slidesPerView={1.1}
          pagination={{ clickable: true }}
          autoplay={{ delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
          breakpoints={{
            640: { slidesPerView: 2.1 },
            1024: { slidesPerView: 4 },
          }}
          className="!pb-10"
        >
          {trips.map((trip) => (
            <SwiperSlide key={trip.id} className="!h-auto">
              <TripCard trip={trip} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
};
