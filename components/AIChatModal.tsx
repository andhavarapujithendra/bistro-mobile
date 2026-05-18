import { useState } from 'react';
import { View, Text, Modal, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { api } from '@/lib/apiClient';
import { useCartStore } from '@/store';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function AIChatModal({ visible, onClose }: Props) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState('');
  const { syncCart } = useCartStore();

  const handleSend = async () => {
    if (!message.trim()) return;
    setLoading(true);
    setResponseMsg('');
    try {
      const res = await api.post('/ai/chat', { message });
      await syncCart();
      const actions = res.data.actions || [];
      if (actions.length > 0) {
        setResponseMsg(`✅ Applied ${actions.length} action(s) to your cart!`);
      } else {
        setResponseMsg("I couldn't understand that. Try: \"Add 1 burger\"");
      }
      setMessage('');
    } catch (error) {
      console.error(error);
      setResponseMsg("Oops, something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={s.overlay}>
        <Pressable style={s.backdrop} onPress={onClose} />
        <View style={s.sheet}>
          {/* Header */}
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>✨ AI Assistant</Text>
            <Pressable onPress={onClose}>
              <Text style={s.closeText}>Close</Text>
            </Pressable>
          </View>

          <Text style={s.hint}>
            Tell me what you'd like to order! e.g. "Add two burgers and one pasta"
          </Text>

          {responseMsg ? <Text style={s.response}>{responseMsg}</Text> : null}

          {/* Input Row */}
          <View style={s.inputRow}>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="What would you like?"
              placeholderTextColor="#64748b"
              style={s.input}
              multiline
            />
            <Pressable
              onPress={handleSend}
              disabled={loading || !message.trim()}
              style={[s.sendBtn, (loading || !message.trim()) && s.sendBtnDisabled]}
            >
              {loading
                ? <ActivityIndicator size="small" color="#fff" />
                : <Text style={s.sendBtnText}>Send</Text>
              }
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, minHeight: 320,
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  closeText: { color: '#94a3b8', fontSize: 15, fontWeight: '600' },
  hint: { color: '#94a3b8', fontSize: 14, marginBottom: 16, lineHeight: 20 },
  response: { color: '#4ade80', fontWeight: '700', marginBottom: 16, fontSize: 15 },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    backgroundColor: '#1e293b', borderRadius: 14,
    padding: 8, borderWidth: 1, borderColor: '#334155',
  },
  input: { flex: 1, color: '#fff', fontSize: 15, paddingHorizontal: 8, paddingVertical: 6, maxHeight: 100 },
  sendBtn: {
    backgroundColor: '#7c3aed', paddingHorizontal: 16,
    paddingVertical: 10, borderRadius: 10, marginLeft: 8,
  },
  sendBtnDisabled: { backgroundColor: '#4c1d95' },
  sendBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
