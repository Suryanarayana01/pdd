import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'IntelliResume | NLP Resume Analyzer',
  description: 'AI-powered resume analysis and job recommendation system.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="main-layout">
          <Navbar />
          <main className="content animate-fade-in">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
