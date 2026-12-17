import type { Metadata } from "next";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { brand } from "@/config/brand.config";
import { Reveal } from "@/components/motion/reveal";
import { Icon } from "@/components/ui/icon";
import { whyPoints } from "@/constants/home";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description: "Learn about StepMark — a travel team planning treks, rides, safaris, tours and getaways with care.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div>
      <section className="section-padding bg-bg-secondary">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">About {brand.name}</p>
            <h1 className="mt-3 text-title-1">Trips that feel personal.</h1>
            <p className="mt-5 max-w-xl text-body text-label-secondary">
              {brand.name} is an adventure travel partner based in Pune. We plan treks, bike expeditions, safaris,
              tours and custom getaways with a simple promise: clear plans, local knowledge, and people who care.
            </p>
            <p className="mt-4 max-w-xl text-body text-label-secondary">
              Whether it’s a one-day Sahyadri trek or a long Himalayan ride, we focus on the details that make travel
              safe, smooth and memorable.
            </p>
          </Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-md">
            <Image src="/images/hero.jpg" alt="StepMark travellers on an adventure" fill sizes="(max-width:1024px) 100vw, 50vw" className="theme-image object-cover" />
          </div>
        </div>
      </section>

      <section className="section-padding" aria-labelledby="values-title">
        <div className="container-page">
          <h2 id="values-title" className="text-title-2">What we stand for</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyPoints.map((point) => (
              <div key={point.title} className="surface-card p-6">
                <Icon name={point.icon} size={24} className="text-label" />
                <h3 className="mt-4 text-headline">{point.title}</h3>
                <p className="mt-2 text-callout text-label-secondary">{point.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="team" className="section-padding bg-bg-secondary" aria-labelledby="team-title">
        <div className="container-page">
          <h2 id="team-title" className="text-title-2">The team</h2>
          <p className="mt-3 max-w-2xl text-callout text-label-secondary">
            A small crew of planners, guides and travel nerds. We’re building this with the same care we put into every trip.
          </p>
          <div className="mt-8 surface-card p-8 text-center">
            <p className="text-callout text-label-secondary">Team profiles are being added soon.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
