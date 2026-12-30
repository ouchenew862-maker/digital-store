import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vendra — Digital Subscriptions Store',
  description: 'Original software, design, productivity, and streaming subscriptions delivered instantly.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <head>
        <meta name="theme-color" content="#07080D" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#07080D] text-[#F5F6FA] antialiased selection:bg-[#7C5CFF]/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
