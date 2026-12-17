import { brand } from "@/config/brand.config";
import { contact } from "@/config/contact.config";
import type { Trip } from "@/types/trip";
import type { Review } from "@/types/review";
import { formatCurrency } from "@/lib/utils";

export const organizationJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: brand.name,
  url: brand.domain,
  slogan: brand.tagline,
  logo: {
    "@type": "ImageObject",
    url: `${brand.domain}${brand.logo.light}`,
  },
  telephone: contact.phone,
  email: contact.email,
  address: contact.address,
  sameAs: Object.values(brand.social).filter(Boolean),
});

export const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: brand.name,
  url: brand.domain,
  potentialAction: {
    "@type": "SearchAction",
    target: `${brand.domain}/trips?search={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});

export const breadcrumbJsonLd = (items: { name: string; href?: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    ...(item.href ? { item: `${brand.domain}${item.href}` } : {}),
  })),
});

export const tripJsonLd = (trip: Trip, typeLabel: string) => {
  const start = trip.batches.map((batch) => batch.start).sort()[0];
  const end = trip.batches.map((batch) => batch.end).sort().at(-1);
  const rating = trip.ratingCount > 0
    ? {
        "@type": "AggregateRating",
        ratingValue: trip.ratingAvg,
        reviewCount: trip.ratingCount,
        bestRating: 5,
      }
    : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: trip.title,
    description: trip.summary,
    image: trip.images.map((image) => (image.startsWith("http") ? image : `${brand.domain}${image}`)),
    tourType: typeLabel,
    provider: organizationJsonLd(),
    ...(start ? { startDate: start } : {}),
    ...(end ? { endDate: end } : {}),
    offers: {
      "@type": "Offer",
      price: trip.price,
      priceCurrency: trip.currency,
      availability: trip.seatsAvailable > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      url: `${brand.domain}/trip/${trip.slug}`,
      priceValidUntil: end,
    },
    ...(rating ? { aggregateRating: rating } : {}),
  };
};

export const faqJsonLd = (faqs: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
});

export const reviewsJsonLd = (reviews: Review[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: reviews.map((review, index) => ({
    "@type": "Review",
    position: index + 1,
    reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 },
    author: { "@type": "Person", name: review.name },
    reviewBody: review.text,
    datePublished: review.createdAt,
  })),
});

export const localBusinessJsonLd = (params: {
  name: string;
  description: string;
  image?: string;
  price?: number;
  url: string;
}) => ({
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: params.name,
  description: params.description,
  image: params.image,
  telephone: contact.phone,
  address: contact.address,
  url: `${brand.domain}${params.url}`,
  ...(params.price !== undefined
    ? { priceRange: formatCurrency(params.price) }
    : {}),
});
