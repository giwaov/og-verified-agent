import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OG Verified Crypto Agent',
  description: 'TEE-verified AI agent for crypto portfolio analysis using OpenGradient',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
