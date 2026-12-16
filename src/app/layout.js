import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://whatsappify.app';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Whatsappify — Free WhatsApp Chat Export Viewer & PDF Converter',
    template: '%s | Whatsappify',
  },
  description:
    'View exported WhatsApp .zip and .txt chats in an authentic WhatsApp chat interface with photos, voice notes, search, and accurate PDF export. 100% free, no login or server uploads.',
  keywords: [
    'whatsapp chat viewer',
    'whatsapp export to pdf',
    'whatsapp zip viewer',
    'convert whatsapp chat to pdf',
    'read exported whatsapp chat',
    'whatsapp txt viewer',
    'whatsapp chat archive pdf',
    'free whatsapp viewer no signup',
  ],
  authors: [{ name: 'Whatsappify' }],
  creator: 'Whatsappify',
  publisher: 'Whatsappify',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Whatsappify',
    title: 'Whatsappify — Read Exported WhatsApp Chats & Save Accurate PDFs',
    description:
      'Drop your WhatsApp .zip or .txt export to read messages in authentic WhatsApp bubbles with inline media, search, and clean multi-page PDF export. 100% private in your browser.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Whatsappify — Free WhatsApp Chat Export Viewer & PDF Converter',
    description:
      'Turn WhatsApp .zip and .txt exports into clean WhatsApp-style conversations and multi-page PDFs. Free, no sign-up, zero server uploads.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  category: 'Utilities',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#075E54',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

