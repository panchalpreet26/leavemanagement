'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Spinner from '@/components/ui/Spinner';

// Root just redirects based on auth state
export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role === 'manager') {
        router.replace('/dashboard/manager');
      } else {
        router.replace('/dashboard/employee');
      }
    }
  }, [user, loading, router]);

  return <Spinner size="lg" />;
}
