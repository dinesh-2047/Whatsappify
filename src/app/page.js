import WhatsappifyApp from '@/components/WhatsappifyApp';
import { FAQ_ITEMS } from '@/lib/seoData';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://whatsappify.app';

export default function HomePage() {
  const webAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Whatsappify',
    url: siteUrl,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description:
      'Free browser-based WhatsApp chat export viewer and PDF converter. Upload a WhatsApp .zip or .txt export to view messages in an authentic WhatsApp layout with media and save multi-page PDFs with zero sign-up.',
    featureList: [
      'Read WhatsApp .zip and .txt exports in authentic WhatsApp chat bubbles',
      'Inline rendering for exported photos, stickers, voice messages, videos, and documents',
      '100% client-side privacy with zero server uploads or registration',
      'Search messages, filter by sender or date range, and switch chat perspective',
      'Export accurate multi-page A4 or US Letter PDFs and offline HTML archives',
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const howToJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to view a WhatsApp chat export and save it as a PDF',
    description:
      'Export your WhatsApp conversation as a .zip archive and convert it into an authentic chat view and multi-page PDF with Whatsappify.',
    step: [
      {
        '@type': 'HowToStep',
        name: 'Export your chat from WhatsApp',
        text: 'Open your WhatsApp conversation on iPhone or Android, open Chat Info or More, tap Export Chat, and choose Attach Media (or Include Media) to save a .zip file.',
      },
      {
        '@type': 'HowToStep',
        name: 'Drop the .zip or .txt file into Whatsappify',
        text: 'Upload your exported WhatsApp .zip or .txt file into Whatsappify. Your messages and attachments unpack locally inside your browser.',
      },
      {
        '@type': 'HowToStep',
        name: 'Filter and export as PDF',
        text: 'Pick your participant perspective, filter dates or search keywords if needed, click Export PDF, choose A4 or US Letter, and save your multi-page PDF.',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <WhatsappifyApp />
    </>
  );
}

