import { useState } from 'react';
import { TextInput, Pressable, ScrollView, Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register, isLoading } = useAuthStore();
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    try {
      setError('');
      await register(name, email, password);
      router.replace('/(main)');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <View style={s.header}>
        <Text style={s.title}>Create Account 🍽️</Text>
        <Text style={s.subtitle}>Join The Intelligent Bistro</Text>
      </View>

      <TextInput
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#94a3b8"
        style={s.input}
      />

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
        placeholder="Password (min. 6 characters)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor="#94a3b8"
        style={s.input}
      />

      {error ? <Text style={s.errorText}>{error}</Text> : null}

      <Pressable
        onPress={handleRegister}
        disabled={isLoading || !name || !email || !password}
        style={[s.btn, isLoading && s.btnDisabled]}
      >
        {isLoading
          ? <ActivityIndicator color="#fff" />
          : <Text style={s.btnText}>Create Account</Text>
        }
      </Pressable>

      <Pressable onPress={() => router.back()} style={s.link}>
        <Text style={s.linkText}>
          Already have an account?{' '}
          <Text style={s.linkHighlight}>Sign in</Text>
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
