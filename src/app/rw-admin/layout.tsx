import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/hooks/useAuth';
import AdminShell from './AdminShell';

// Kept out of search engines via metadata, not robots.txt (which would publish the URL)
export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const firebaseReady = !!(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && process.env.NEXT_PUBLIC_FIREBASE_API_KEY);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const shell = <div className="min-h-svh bg-pine-950 text-neutral-200"><AdminShell>{children}</AdminShell></div>;
  return (
    <>
      {firebaseReady ? <AuthProvider>{shell}</AuthProvider> : shell}
      <Toaster position="top-center" toastOptions={{ style: { background: '#153c1d', color: '#fff', border: '1px solid rgba(255,255,255,.1)' } }} />
    </>
  );
}
