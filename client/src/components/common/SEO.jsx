import { useHead } from "../../lib/head";

const WEBSITE_URL = "https://www.somyalaya.com";
const DEFAULT_IMAGE = `${WEBSITE_URL}/somyalaya.jpeg`;

export default function SEO({
  title,
  description,
  keywords,
  image,
  url,
  type,

  organization = true,
  localBusiness = false,
  website = false,
  service = null,
  faq = [],
  breadcrumbs = [],
  product = null,
  person = null,
  customSchema = null,
  noIndex = false,

  schemaOnly = false,
}) {
  const schemas = [];
  const pageUrl = url || (typeof window !== "undefined" ? `${WEBSITE_URL}${window.location.pathname}` : WEBSITE_URL);

  if (organization) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Somyalaya",
      url: WEBSITE_URL,
      logo: `${WEBSITE_URL}/logo.png`,
      image: DEFAULT_IMAGE,
      email: "info@somyalaya.com",
      telephone: "+91-8922096699"
    });
  }

  if (localBusiness) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: "Somyalaya",
      image: DEFAULT_IMAGE,
      url: WEBSITE_URL,
      telephone: "+91-8922096699",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Varanasi",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN"
      }
    });
  }

  if (website) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Somyalaya",
      url: WEBSITE_URL,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${WEBSITE_URL}/decor-store?search={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      }
    });
  }

  if (service) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Service",
      serviceType: service.name,
      description: service.description,
      url: service.url || pageUrl,
      provider: {
        "@type": "Organization",
        name: "Somyalaya",
        url: WEBSITE_URL
      }
    });
  }

  if (faq.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  if (breadcrumbs.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: item.url,
      })),
    });
  }

  // Decor Store → ProductDetail.jsx
  if (product) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      image: product.image,
      sku: product.sku,
      brand: {
        "@type": "Brand",
        name: "Somyalaya"
      },
      offers: {
        "@type": "Offer",
        url: product.url || pageUrl,
        priceCurrency: product.currency || "INR",
        price: product.price,
        availability: `https://schema.org/${product.availability || "InStock"}`
      },
      ...(product.ratingValue && product.reviewCount
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: product.ratingValue,
              reviewCount: product.reviewCount
            }
          }
        : {})
    });
  }

  // DesignerProfile.jsx
  if (person) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Person",
      name: person.name,
      jobTitle: person.jobTitle,
      image: person.image,
      description: person.description,
      worksFor: {
        "@type": "Organization",
        name: "Somyalaya",
        url: WEBSITE_URL
      },
      sameAs: person.sameAs || []
    });
  }

  if (customSchema) {
    schemas.push(customSchema);
  }

  useHead(schemaOnly
    ? { schemas }
    : { title, description, keywords, image, url, type, noIndex: noIndex || undefined, schemas });
  return null;
}
