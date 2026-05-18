import { useEffect, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useAuthStore } from '@/store';
import { View, ActivityIndicator } from 'react-native';

export default function MainLayout() {
  const { user, accessToken, refreshTokens } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      if (accessToken && !user) {
        try {
          await refreshTokens();
        } catch (error) {
          // Token refresh failed, user is logged out
          console.error('Refresh token failed on mount:', error);
        }
      }
      setLoading(false);
    }
    checkAuth();
  }, [accessToken]);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Use router.replace to avoid back-navigation to main when not logged in
        router.replace('/(auth)/login');
      }
    }
  }, [user, loading]);

  if (loading || !user) {
    return (
      <View style={{ flex: 1, backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
