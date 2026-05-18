import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { useCartStore } from '@/store';
import { api } from '@/lib/apiClient';
import { useRouter } from 'expo-router';

export default function CartScreen() {
  const { items, total, syncCart, removeItem } = useCartStore();
  const [checkingOut, setCheckingOut] = useState(false);
  const router = useRouter();

  useEffect(() => { syncCart(); }, []);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setCheckingOut(true);
    try {
      await api.post('/orders');
      await syncCart();
      alert('Order placed successfully! 🎉');
      router.back();
    } catch (error) {
      console.error('Checkout failed:', error);
      alert('Failed to place order.');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>Your Cart 🛒</Text>
        <Pressable onPress={() => router.back()} style={s.closeBtn}>
          <Text style={s.closeBtnText}>← Back</Text>
        </Pressable>
      </View>

      {items.length === 0 ? (
        <View style={s.emptyState}>
          <Text style={s.emptyIcon}>🍽️</Text>
          <Text style={s.emptyText}>Your cart is empty.</Text>
          <Text style={s.emptySubtext}>Add items from the menu!</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.menuItemId}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={s.cartItem}>
              <View style={s.cartItemInfo}>
                <Text style={s.cartItemName}>{item.menuItem?.name || 'Item'}</Text>
                <Text style={s.cartItemQty}>Qty: {item.quantity}</Text>
              </View>
              <View style={s.cartItemRight}>
                <Text style={s.cartItemPrice}>
                  ${((item.priceAtAddTime || item.menuItem?.price || 0) * item.quantity).toFixed(2)}
                </Text>
                <Pressable onPress={() => removeItem(item.menuItemId)}>
                  <Text style={s.removeText}>Remove</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}

      {items.length > 0 && (
        <View style={s.footer}>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Total</Text>
            <Text style={s.totalValue}>${total.toFixed(2)}</Text>
          </View>
          <Pressable
            onPress={handleCheckout}
            disabled={checkingOut}
            style={[s.checkoutBtn, checkingOut && s.checkoutBtnDisabled]}
          >
            {checkingOut
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.checkoutBtnText}>Checkout Now →</Text>
            }
          </Pressable>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 16,
    backgroundColor: '#0f172a', borderBottomWidth: 1, borderBottomColor: '#1e293b',
  },
  title: { fontSize: 24, fontWeight: '800', color: '#fff' },
  closeBtn: { paddingVertical: 8, paddingHorizontal: 12 },
  closeBtnText: { color: '#60a5fa', fontWeight: '600', fontSize: 15 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyIcon: { fontSize: 56, marginBottom: 8 },
  emptyText: { color: '#94a3b8', fontSize: 20, fontWeight: '700' },
  emptySubtext: { color: '#475569', fontSize: 14 },
  cartItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1e293b', padding: 16, borderRadius: 14, marginBottom: 12,
  },
  cartItemInfo: { flex: 1 },
  cartItemName: { color: '#fff', fontWeight: '700', fontSize: 16, marginBottom: 4 },
  cartItemQty: { color: '#94a3b8', fontSize: 13 },
  cartItemRight: { alignItems: 'flex-end', gap: 6 },
  cartItemPrice: { color: '#60a5fa', fontWeight: '700', fontSize: 17 },
  removeText: { color: '#f87171', fontSize: 13, fontWeight: '600' },
  footer: {
    padding: 24, backgroundColor: '#0f172a',
    borderTopWidth: 1, borderTopColor: '#1e293b',
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  totalLabel: { color: '#fff', fontSize: 18, fontWeight: '700' },
  totalValue: { color: '#fff', fontSize: 18, fontWeight: '700' },
  checkoutBtn: {
    backgroundColor: '#16a34a', paddingVertical: 16,
    borderRadius: 14, alignItems: 'center',
  },
  checkoutBtnDisabled: { backgroundColor: '#334155' },
  checkoutBtnText: { color: '#fff', fontWeight: '700', fontSize: 17 },
});
