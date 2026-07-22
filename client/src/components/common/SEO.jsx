import { Helmet } from "react-helmet-async";

const WEBSITE_URL = "https://www.somyalaya.com";
const DEFAULT_IMAGE = `${WEBSITE_URL}/somyalaya.jpeg`;

export default function SEO({
  title = "Somyalaya | Premium Interior Designs & Architecture",
  description = "Discover premium architectural design and luxury interior spaces tailored by Somyalaya.",
  keywords = "Interior Design, Architecture, Luxury Interiors, Home Design, Modern Interior, Somyalaya",
  image = DEFAULT_IMAGE,
  url = WEBSITE_URL,
  type = "website",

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

  if (organization) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Somyalaya",
      url: WEBSITE_URL,
      logo: `${WEBSITE_URL}/logo.png`,
      image: DEFAULT_IMAGE,
      email: "info@somyalaya.com",
      telephone: "+91-8922096699",
      sameAs: [
        "https://www.facebook.com/",
        "https://www.instagram.com/",
        "https://www.linkedin.com/company/"
      ]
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
        streetAddress: "Your Office Address",
        addressLocality: "Varanasi",
        addressRegion: "Uttar Pradesh",
        postalCode: "221001",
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
      url: service.url || url,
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
        url: product.url || url,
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

  if (schemaOnly) {
    return (
      <Helmet>
        {schemas.map((schema, index) => (
          <script key={index} type="application/ld+json">
            {JSON.stringify(schema)}
          </script>
        ))}
      </Helmet>
    );
  }

  return (
    <Helmet>
      {/* Basic SEO */}
      <title>{title}</title>

      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />

      <meta name="robots" content={noIndex ? "noindex, nofollow" : "index, follow"} />

      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="Somyalaya" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* JSON-LD */}
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}