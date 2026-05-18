import { useState } from 'react';
import { TextInput, Pressable, ScrollView, Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuthStore();
  const router = useRouter();

  const handleLogin = async () => {
    try {
      setError('');
      await login(email, password);
      router.replace('/(main)');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <View style={s.header}>
        <Text style={s.title}>Welcome Back 🍽️</Text>
        <Text style={s.subtitle}>Sign in to your account</Text>
      </View>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#94a3b8"
        style={s.input}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor="#94a3b8"
        style={s.input}
      />

      {error ? <Text style={s.errorText}>{error}</Text> : null}

      <Pressable
        onPress={handleLogin}
        disabled={isLoading || !email || !password}
        style={[s.btn, isLoading && s.btnDisabled]}
      >
        {isLoading
          ? <ActivityIndicator color="#fff" />
          : <Text style={s.btnText}>Sign In</Text>
        }
      </Pressable>

      <Pressable onPress={() => router.push('/(auth)/register')} style={s.link}>
        <Text style={s.linkText}>
          Don't have an account?{' '}
          <Text style={s.linkHighlight}>Sign up</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  content: { paddingHorizontal: 24, paddingTop: 80 },
  header: { marginBottom: 48 },
  title: { fontSize: 34, fontWeight: '800', color: '#fff', marginBottom: 6 },
  subtitle: { fontSize: 16, color: '#94a3b8' },
  input: {
    backgroundColor: '#1e293b',
    color: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  errorText: { color: '#f87171', marginBottom: 12, fontSize: 14 },
  btn: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  btnDisabled: { backgroundColor: '#334155' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  link: { marginTop: 8, alignItems: 'center' },
  linkText: { color: '#94a3b8', fontSize: 15 },
  linkHighlight: { color: '#60a5fa', fontWeight: '700' },
});
