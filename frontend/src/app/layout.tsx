import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/Alert';
import ClientWrapper from '@/app/client-wrapper';

export const metadata: Metadata = {
  title: 'Education ERP',
  description: 'Modern Education Management System',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ClientWrapper>
          <Navbar />
          {children}
          <ToastContainer />
        </ClientWrapper>
      </body>
    </html>
  );
}
