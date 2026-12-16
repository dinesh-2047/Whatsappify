export default function manifest() {
  return {
    name: 'Whatsappify — WhatsApp Chat Viewer & PDF Converter',
    short_name: 'Whatsappify',
    description:
      'View exported WhatsApp .zip and .txt chats in an authentic WhatsApp interface and export accurate multi-page PDFs.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F5F0',
    theme_color: '#075E54',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}

