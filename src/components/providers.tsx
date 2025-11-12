'use client';

import { AuthProvider } from '@/components/auth/auth-context';

type Props = {
  children: React.ReactNode;
};

export function Providers({ children }: Props) {
  return <AuthProvider>{children}</AuthProvider>;
}

