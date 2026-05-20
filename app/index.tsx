import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/use-auth';

export default function RootIndex() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        // Usuário autenticado, vai para home
        router.replace('/(tabs)');
      } else {
        // Usuário não autenticado, vai para login
        router.replace('/(auth)/login');
      }
    }
  }, [user, isLoading]);

  return null;
}
