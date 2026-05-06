import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Education ERP',
  description: 'Education ERP frontend',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
