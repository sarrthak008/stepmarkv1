import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="section-padding">
      <div className="container-page max-w-[640px] py-10 text-center">
        <p className="text-caption font-semibold uppercase tracking-[0.14em] text-label">404</p>
        <h1 className="mt-3 text-title-1">This page wandered off.</h1>
        <p className="mt-4 text-callout text-label-secondary">
          The page you’re looking for doesn’t exist or has moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="primary">Go home</ButtonLink>
          <ButtonLink href="/trips" variant="secondary">Browse trips</ButtonLink>
        </div>
      </div>
    </div>
  );
}
