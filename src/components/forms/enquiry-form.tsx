"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sileo } from "sileo";
import { contact, whatsappLink } from "@/config/contact.config";
import {
  enquirySchema,
  interestedOptions,
  touristTypes,
  type EnquiryInput,
} from "@/lib/validators/schemas";
import { formatPhoneForTel } from "@/lib/validators/phone";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import { getTrips } from "@/services/trips.service";
import { getStays } from "@/services/stays.service";
import { getRentals } from "@/services/rentals.service";

const labels: Record<string, string> = {
  trip: "A trip",
  stay: "A stay",
  rental: "A car or cab",
  custom: "A custom plan",
};

type InterestOption = {
  category: "trip" | "stay" | "rental";
  slug: string;
  label: string;
};

const interestValue = (category: string, slug: string): string => `${category}:${slug}`;

const parseInterestValue = (value: string): { category: string; slug: string } => {
  const [category = "", ...rest] = value.split(":");
  return { category, slug: rest.join(":") };
};

const makeSubmissionId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const EnquiryForm = ({
  defaults = {},
  onSuccess,
}: {
  defaults?: Partial<EnquiryInput>;
  onSuccess?: (reference: string) => void;
}) => {
  const [reference, setReference] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [interestOptions, setInterestOptions] = useState<InterestOption[]>([]);
  const submittingRef = useRef(false);
  const submissionRef = useRef("");
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof enquirySchema>, unknown, z.output<typeof enquirySchema>>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      fullName: "",
      mobile: "",
      email: "",
      touristType: "indian",
      interestedIn: "custom",
      interestedId: "",
      interestedLabel: "",
      aadhaarNumber: "",
      preferredLocation: "",
      checkIn: "",
      checkOut: "",
      adults: 2,
      children: 0,
      rooms: 1,
      activities: "",
      foodPreference: "",
      transportRequired: false,
      budgetPerPerson: undefined,
      specialRequirements: "",
      ...defaults,
    },
  });

  const interestedIn = useWatch({ control, name: "interestedIn" });
  const interestedId = useWatch({ control, name: "interestedId" });
  const interestedLabel = useWatch({ control, name: "interestedLabel" });
  const touristType = useWatch({ control, name: "touristType" });
  const transportRequired = useWatch({ control, name: "transportRequired" });

  useEffect(() => {
    let active = true;
    void Promise.all([getTrips(), getStays(), getRentals()])
      .then(([trips, stays, rentals]) => {
        if (!active) return;
        setInterestOptions([
          ...trips.map((trip) => ({ category: "trip" as const, slug: trip.slug, label: trip.title })),
          ...stays.map((stay) => ({ category: "stay" as const, slug: stay.slug, label: stay.name })),
          ...rentals.map((rental) => ({ category: "rental" as const, slug: rental.slug, label: rental.name })),
        ]);
      })
      .catch(() => {
        // The manual name field remains available if published items cannot load.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!interestOptions.length || !interestedId || interestedLabel) return;
    const match = interestOptions.find(
      (option) => option.category === interestedIn && option.slug === interestedId,
    );
    if (match) setValue("interestedLabel", match.label);
  }, [interestOptions, interestedId, interestedIn, interestedLabel, setValue]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      await handleSubmit(async (values) => {
        if (!submissionRef.current) submissionRef.current = makeSubmissionId();
        const response = await fetch("/api/enquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...values, honeypot, submissionId: submissionRef.current }),
        });
        const body = (await response.json()) as { reference?: string; error?: string };
        if (!response.ok || !body.reference) throw new Error(body.error ?? "Could not submit enquiry.");
        setReference(body.reference);
        onSuccess?.(body.reference);
        sileo.success({ title: "Enquiry sent", description: `Reference ${body.reference}` });
      })(event);
    } catch (error) {
      sileo.error({
        title: "Could not send",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      submittingRef.current = false;
    }
  };

  if (reference) {
    return (
      <div className="flex flex-col items-center gap-6 py-8 text-center">
        <span className="grid size-16 place-items-center rounded-md bg-success/10 text-success">
          <Icon name="RiCheckLine" size={32} />
        </span>
        <div>
          <h2 className="text-title-3">Thanks — we&apos;ll be in touch</h2>
          <p className="mt-2 text-callout text-label-secondary">
            Your reference is <strong className="tabular text-label">{reference}</strong>. Our team replies
            within one working day.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={formatPhoneForTel(contact.phone)}
            className="inline-flex h-11 items-center gap-2 rounded-md bg-bg-tertiary px-5 text-callout font-semibold"
          >
            <Icon name="RiPhoneLine" size={18} />
            Call us
          </a>
          <a
            href={whatsappLink(`Hi StepMark, my enquiry reference is ${reference}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-label px-5 text-callout font-semibold text-bg"
          >
            <Icon name="RiWhatsappLine" size={18} />
            Chat on WhatsApp
          </a>
        </div>
        <Link href="/trips" className="text-callout text-label hover:underline">
          Explore trips →
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      {interestedLabel && (
        <div className="flex items-start gap-3 rounded-md border border-separator bg-bg-secondary p-4">
          <Icon
            name={interestedIn === "rental" ? "RiCarLine" : interestedIn === "stay" ? "RiHotelBedLine" : "RiLandscapeLine"}
            size={18}
            className="mt-0.5 shrink-0 text-label"
          />
          <div>
            <p className="text-caption font-semibold uppercase tracking-wide text-label-tertiary">
              You are enquiring about · {labels[interestedIn] ?? interestedIn}
            </p>
            <p className="mt-0.5 text-headline text-label">{interestedLabel}</p>
          </div>
        </div>
      )}
      <fieldset className="grouped-list flex flex-col gap-5 p-5">
        <legend className="mb-1 text-headline">Your details</legend>
        <Input label="Full name" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Mobile / WhatsApp"
            inputMode="tel"
            autoComplete="tel"
            error={errors.mobile?.message}
            {...register("mobile")}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>
        <Select
          label="You are"
          options={touristTypes.map((value) => ({ label: value === "indian" ? "Indian tourist" : "International tourist", value }))}
          error={errors.touristType?.message}
          {...register("touristType")}
        />
        <Input
          label={touristType === "indian" ? "Aadhaar number *" : "Aadhaar number (if available)"}
          inputMode="numeric"
          autoComplete="off"
          placeholder="1234 5678 9012"
          helper={touristType === "indian" ? "Required for Indian tourists. Used only for your enquiry record." : "Optional for international tourists."}
          error={errors.aadhaarNumber?.message}
          {...register("aadhaarNumber")}
        />
      </fieldset>

      <fieldset className="grouped-list flex flex-col gap-5 p-5">
        <legend className="mb-1 text-headline">What are you planning?</legend>
        <Select
          label="Interested in"
          options={interestedOptions.map((value) => ({ label: labels[value] ?? value, value }))}
          error={errors.interestedIn?.message}
          {...register("interestedIn", {
            onChange: () => {
              setValue("interestedId", "");
              setValue("interestedLabel", "");
            },
          })}
        />
        <Input
          label="Preferred location"
          placeholder="e.g. Sahyadri, Ladakh, Goa"
          error={errors.preferredLocation?.message}
          {...register("preferredLocation")}
        />
        {interestedIn !== "custom" && (
          <>
            <Select
              label={`Choose the specific ${interestedIn === "rental" ? "car or cab" : interestedIn}`}
              value={
                interestOptions.some(
                  (option) => option.category === interestedIn && option.slug === interestedId,
                )
                  ? interestValue(interestedIn, interestedId ?? "")
                  : ""
              }
              onChange={(event) => {
                const { category, slug } = parseInterestValue(event.target.value);
                if (!slug) {
                  setValue("interestedId", "");
                  setValue("interestedLabel", "");
                  return;
                }
                const match = interestOptions.find(
                  (option) => option.category === category && option.slug === slug,
                );
                setValue("interestedIn", category as EnquiryInput["interestedIn"]);
                setValue("interestedId", slug);
                setValue("interestedLabel", match?.label ?? "");
              }}
              options={interestOptions
                .filter((option) => option.category === interestedIn)
                .map((option) => ({
                  label: option.label,
                  value: interestValue(option.category, option.slug),
                }))}
              placeholder="Select a published option"
              helper="We’ll attach this exact trip, stay or cab to your enquiry."
              error={errors.interestedId?.message}
            />
            <Input
              label="Or enter the name (if not listed)"
              value={interestedId ?? ""}
              onChange={(event) => {
                setValue("interestedId", event.target.value);
                setValue("interestedLabel", "");
              }}
              placeholder="e.g. Ladakh trek, Swift Dzire"
              error={errors.interestedId?.message}
            />
          </>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Check-in" type="date" error={errors.checkIn?.message} {...register("checkIn")} />
          <Input label="Check-out" type="date" error={errors.checkOut?.message} {...register("checkOut")} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Adults" type="number" min={1} error={errors.adults?.message} {...register("adults")} />
          <Input label="Children" type="number" min={0} error={errors.children?.message} {...register("children")} />
          <Input label="Rooms" type="number" min={0} error={errors.rooms?.message} {...register("rooms")} />
        </div>
        <Input
          label="Activities"
          placeholder="Trekking, safari, food tour…"
          error={errors.activities?.message}
          {...register("activities")}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Food preference"
            placeholder="Vegetarian, Jain, non-veg…"
            error={errors.foodPreference?.message}
            {...register("foodPreference")}
          />
          <Input
            label={`Budget per person${touristType === "international" ? " (USD)" : " (INR)"}`}
            type="number"
            min={0}
            error={errors.budgetPerPerson?.message}
            {...register("budgetPerPerson")}
          />
        </div>
        <Checkbox
          label="I need transport arranged"
          checked={Boolean(transportRequired)}
          onChange={(value) => setValue("transportRequired", value)}
          id="transport-required-checkbox"
        />
        <Textarea
          label="Special requirements"
          placeholder="Accessibility, medical needs, celebrations…"
          error={errors.specialRequirements?.message}
          {...register("specialRequirements")}
        />
      </fieldset>

      <div className="hidden" aria-hidden>
        <label htmlFor="enquiry-honeypot">Leave this empty</label>
        <input
          id="enquiry-honeypot"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <Button type="submit" size="lg" loading={isSubmitting} iconRight="RiArrowRightLine" className="w-full sm:w-auto">
        Send enquiry
      </Button>
    </form>
  );
};
