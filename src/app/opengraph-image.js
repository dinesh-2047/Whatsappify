import { ImageResponse } from 'next/og';

export const alt = 'Whatsappify — Free WhatsApp Chat Export Viewer & PDF Converter';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#F7F5F0',
          padding: '64px',
          fontFamily: 'sans-serif',
          color: '#121B17',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#075E54',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D9FDD3',
              fontSize: '24px',
              fontWeight: 700,
            }}
          >
            W
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700 }}>Whatsappify</div>
          <div
            style={{
              marginLeft: 'auto',
              backgroundColor: '#E5EFEA',
              color: '#075E54',
              padding: '8px 18px',
              borderRadius: '999px',
              fontSize: '18px',
              fontWeight: 600,
            }}
          >
            Free · No Sign-up · 100% Local
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '920px' }}>
          <div style={{ fontSize: '58px', fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.02em' }}>
            Read exported WhatsApp chats & save accurate PDFs.
          </div>
          <div style={{ fontSize: '26px', color: '#4A5952', lineHeight: 1.4 }}>
            Drop your .zip or .txt export to browse messages with inline photos and voice notes — right in your browser.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '18px' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #DDD6CB',
              borderRadius: '14px',
              padding: '16px 22px',
              fontSize: '20px',
              color: '#111B21',
            }}
          >
            Hey! Can you send the Kyoto PDF?
          </div>
          <div
            style={{
              backgroundColor: '#D9FDD3',
              border: '1px solid #BCE8B4',
              borderRadius: '14px',
              padding: '16px 22px',
              fontSize: '20px',
              color: '#111B21',
            }}
          >
            Just attached it — ready for PDF export
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
