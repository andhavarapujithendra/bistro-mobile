import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { api } from '@/lib/apiClient';
import { useCartStore, useAuthStore } from '@/store';
import { useRouter } from 'expo-router';
import AIChatModal from '@/components/AIChatModal';

export default function MenuScreen() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem, items } = useCartStore();
  const { logout } = useAuthStore();
  const router = useRouter();
  const [chatVisible, setChatVisible] = useState(false);

  useEffect(() => { fetchMenu(); }, []);

  const fetchMenu = async () => {
    try {
      const response = await api.get('/menu');
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch menu:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={s.loader}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  const allItems = categories.flatMap(cat =>
    cat.menuItems.map((item: any) => ({ ...item, categoryName: cat.name }))
  );

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>Menu 🍽️</Text>
        <View style={s.headerActions}>
          <Pressable onPress={() => router.push('/(main)/cart')} style={s.cartBtn}>
            <Text style={s.cartBtnText}>Cart ({items.length})</Text>
          </Pressable>
          <Pressable onPress={logout} style={s.logoutBtn}>
            <Text style={s.logoutBtnText}>Log out</Text>
          </Pressable>
        </View>
      </View>

      {/* Menu List */}
      <FlatList
        data={allItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={s.card}>
            <View style={s.cardInfo}>
              <Text style={s.cardCategory}>{item.categoryName}</Text>
              <Text style={s.cardName}>{item.name}</Text>
              <Text style={s.cardDesc} numberOfLines={2}>{item.description}</Text>
              <View style={s.cardFooter}>
                <Text style={s.cardPrice}>${item.price.toFixed(2)}</Text>
                <Pressable onPress={() => addItem(item.id, 1)} style={s.addBtn}>
                  <Text style={s.addBtnText}>+ Add</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      {/* AI FAB */}
      <Pressable style={s.fab} onPress={() => setChatVisible(true)}>
        <Text style={s.fabIcon}>✨</Text>
      </Pressable>

      <AIChatModal visible={chatVisible} onClose={() => setChatVisible(false)} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  loader: { flex: 1, backgroundColor: '#020617', alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 16,
    backgroundColor: '#0f172a', borderBottomWidth: 1, borderBottomColor: '#1e293b',
  },
  title: { fontSize: 24, fontWeight: '800', color: '#fff' },
  headerActions: { flexDirection: 'row', gap: 8 },
  cartBtn: { backgroundColor: '#1e293b', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  cartBtnText: { color: '#fff', fontWeight: '600' },
  logoutBtn: { backgroundColor: '#dc2626', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  logoutBtnText: { color: '#fff', fontWeight: '600' },
  card: {
    backgroundColor: '#1e293b', borderRadius: 16, marginBottom: 14,
    overflow: 'hidden', padding: 16,
  },
  cardInfo: { flex: 1 },
  cardCategory: { fontSize: 11, color: '#64748b', fontWeight: '600', textTransform: 'uppercase', marginBottom: 4 },
  cardName: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },
  cardDesc: { fontSize: 13, color: '#94a3b8', marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPrice: { fontSize: 18, fontWeight: '700', color: '#60a5fa' },
  addBtn: { backgroundColor: '#3b82f6', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  fab: {
    position: 'absolute', bottom: 32, right: 24,
    backgroundColor: '#7c3aed', width: 60, height: 60,
    borderRadius: 30, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
  },
  fabIcon: { fontSize: 26 },
});
