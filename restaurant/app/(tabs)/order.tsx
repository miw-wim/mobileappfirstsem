import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, Modal, ScrollView, StatusBar, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MenuItem } from './index';
import { supabase } from '../../lib/supabase';

const C = {
  brown: '#4A2C2A', brownLight: '#7A4F3A', orange: '#E07B39',
  orangeLight: '#F5A462', cream: '#FDF6EC', creamDark: '#F0E0C8',
  white: '#FFFFFF', text: '#2D1B14', textLight: '#7A5C4E',
};

interface CartItem { item: MenuItem; qty: number; }

function useMenuItems() {
  const [items, setItems] = useState<MenuItem[]>(global.__menuStore?.items ?? []);
  useEffect(() => {
    if (!global.__menuStore) return;
    const update = () => setItems([...(global.__menuStore?.items ?? [])]);
    global.__menuStore.listeners.push(update);
    setItems([...(global.__menuStore.items)]);
    return () => {
      if (global.__menuStore) {
        global.__menuStore.listeners = global.__menuStore.listeners.filter(l => l !== update);
      }
    };
  }, []);
  return items;
}

export default function OrderScreen() {
  const allItems = useMenuItems();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [tab, setTab] = useState<'menu' | 'cart'>('menu');

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id);
      if (existing) return prev.map(c => c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { item, qty: 1 }];
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart(prev =>
      prev.map(c => c.item.id === id ? { ...c, qty: c.qty + delta } : c)
        .filter(c => c.qty > 0)
    );
  };

  const total = cart.reduce((sum, c) => sum + c.item.price * c.qty, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  const [saving, setSaving] = useState(false);
  const receiptNo = `RCP-${Date.now().toString().slice(-6)}`;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const saveToSupabase = async () => {
    setSaving(true);
    const tax = parseFloat((total * 0.1).toFixed(2));
    const grandTotal = parseFloat((total + tax).toFixed(2));

    // 1. Insert into orders table
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({ receipt_no: receiptNo, subtotal: total, tax, total: grandTotal })
      .select()
      .single();

    if (orderError) {
      setSaving(false);
      Alert.alert('Error', 'Failed to save order: ' + orderError.message);
      return;
    }

    // 2. Insert into order_items table linked to the order
    const rows = cart.map(c => ({
      order_id: orderData.id,
      item_name: c.item.name,
      category: c.item.category,
      unit_price: c.item.price,
      quantity: c.qty,
      subtotal: parseFloat((c.item.price * c.qty).toFixed(2)),
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(rows);
    setSaving(false);

    if (itemsError) {
      Alert.alert('Error', 'Failed to save order items: ' + itemsError.message);
    } else {
      setShowReceipt(true);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.brown} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order</Text>
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'menu' && styles.tabBtnActive]}
            onPress={() => setTab('menu')}
          >
            <Text style={[styles.tabBtnText, tab === 'menu' && styles.tabBtnTextActive]}>Menu</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'cart' && styles.tabBtnActive]}
            onPress={() => setTab('cart')}
          >
            <Text style={[styles.tabBtnText, tab === 'cart' && styles.tabBtnTextActive]}>
              Cart {cartCount > 0 ? `(${cartCount})` : ''}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {tab === 'menu' ? (
        <FlatList
          data={allItems}
          keyExtractor={i => i.id}
          renderItem={({ item }) => {
            const inCart = cart.find(c => c.item.id === item.id);
            return (
              <View style={styles.menuCard}>
                <Image source={typeof item.image === 'string' ? { uri: item.image } : item.image} style={styles.menuCardImage} />
                <View style={styles.menuCardBody}>
                  <Text style={styles.menuCardName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.menuCardPrice}>${item.price.toFixed(2)}</Text>
                  {inCart ? (
                    <View style={styles.qtyRow}>
                      <TouchableOpacity style={styles.qtyBtn} onPress={() => changeQty(item.id, -1)}>
                        <Ionicons name="remove" size={16} color={C.white} />
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{inCart.qty}</Text>
                      <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnAdd]} onPress={() => changeQty(item.id, 1)}>
                        <Ionicons name="add" size={16} color={C.white} />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
                      <Ionicons name="add" size={14} color={C.white} />
                      <Text style={styles.addBtnText}>Add</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
          numColumns={2}
          columnWrapperStyle={styles.menuRow}
          contentContainerStyle={styles.menuList}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={{ flex: 1 }}>
          {cart.length === 0 ? (
            <View style={styles.emptyCart}>
              <Ionicons name="cart-outline" size={70} color={C.creamDark} />
              <Text style={styles.emptyCartText}>Your cart is empty</Text>
              <TouchableOpacity style={styles.browseBtn} onPress={() => setTab('menu')}>
                <Text style={styles.browseBtnText}>Browse Menu</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <FlatList
                data={cart}
                keyExtractor={c => c.item.id}
                renderItem={({ item: c }) => (
                  <View style={styles.cartCard}>
                    <Image source={typeof c.item.image === 'string' ? { uri: c.item.image } : c.item.image} style={styles.cartImage} />
                    <View style={styles.cartBody}>
                      <Text style={styles.cartName} numberOfLines={1}>{c.item.name}</Text>
                      <Text style={styles.cartUnitPrice}>${c.item.price.toFixed(2)} each</Text>
                      <View style={styles.qtyRow}>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => changeQty(c.item.id, -1)}>
                          <Ionicons name="remove" size={16} color={C.white} />
                        </TouchableOpacity>
                        <Text style={styles.qtyText}>{c.qty}</Text>
                        <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnAdd]} onPress={() => changeQty(c.item.id, 1)}>
                          <Ionicons name="add" size={16} color={C.white} />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View style={styles.cartRight}>
                      <Text style={styles.cartSubtotal}>${(c.item.price * c.qty).toFixed(2)}</Text>
                      <TouchableOpacity onPress={() => changeQty(c.item.id, -c.qty)}>
                        <Ionicons name="trash-outline" size={20} color="#C0392B" />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
                contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 160 }}
                showsVerticalScrollIndicator={false}
              />
              <View style={styles.orderSummary}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal ({cartCount} items)</Text>
                  <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Tax (10%)</Text>
                  <Text style={styles.summaryValue}>${(total * 0.1).toFixed(2)}</Text>
                </View>
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>${(total * 1.1).toFixed(2)}</Text>
                </View>
                <TouchableOpacity style={styles.receiptBtn} onPress={saveToSupabase} disabled={saving}>
                  <Ionicons name="receipt-outline" size={18} color={C.white} />
                  <Text style={styles.receiptBtnText}>{saving ? 'Saving...' : 'Generate Receipt'}</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      )}

      {/* Receipt Modal */}
      <Modal visible={showReceipt} animationType="slide" transparent onRequestClose={() => setShowReceipt(false)}>
        <View style={styles.receiptOverlay}>
          <View style={styles.receiptCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.receiptHeader}>
                <Text style={styles.receiptRestaurant}>🍽 Wim Kitchen</Text>
                <Text style={styles.receiptTagline}>Fine Dining Experience</Text>
                <View style={styles.receiptDivider} />
                <Text style={styles.receiptMeta}>Receipt No: {receiptNo}</Text>
                <Text style={styles.receiptMeta}>Date: {dateStr}</Text>
                <Text style={styles.receiptMeta}>Time: {timeStr}</Text>
              </View>
              <View style={styles.receiptDivider} />
              <View style={styles.receiptItemHeader}>
                <Text style={[styles.receiptItemCol, { flex: 3 }]}>Item</Text>
                <Text style={styles.receiptItemCol}>Qty</Text>
                <Text style={[styles.receiptItemCol, { textAlign: 'right' }]}>Price</Text>
              </View>
              <View style={styles.receiptDivider} />
              {cart.map(c => (
                <View key={c.item.id} style={styles.receiptItemRow}>
                  <Text style={[styles.receiptItemText, { flex: 3 }]} numberOfLines={1}>{c.item.name}</Text>
                  <Text style={styles.receiptItemText}>{c.qty}</Text>
                  <Text style={[styles.receiptItemText, { textAlign: 'right' }]}>${(c.item.price * c.qty).toFixed(2)}</Text>
                </View>
              ))}
              <View style={styles.receiptDivider} />
              <View style={styles.receiptTotalRow}>
                <Text style={styles.receiptTotalLabel}>Subtotal</Text>
                <Text style={styles.receiptTotalValue}>${total.toFixed(2)}</Text>
              </View>
              <View style={styles.receiptTotalRow}>
                <Text style={styles.receiptTotalLabel}>Tax (10%)</Text>
                <Text style={styles.receiptTotalValue}>${(total * 0.1).toFixed(2)}</Text>
              </View>
              <View style={[styles.receiptTotalRow, styles.receiptGrandTotal]}>
                <Text style={styles.receiptGrandLabel}>TOTAL</Text>
                <Text style={styles.receiptGrandValue}>${(total * 1.1).toFixed(2)}</Text>
              </View>
              <View style={styles.receiptDivider} />
              <Text style={styles.receiptFooter}>Thank you for dining with us!</Text>
              <Text style={styles.receiptFooterSub}>Please come again 😊</Text>
            </ScrollView>
            <TouchableOpacity style={styles.closeReceiptBtn} onPress={() => setShowReceipt(false)}>
              <Text style={styles.closeReceiptBtnText}>Close Receipt</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  header: { backgroundColor: C.brown, paddingTop: 48, paddingBottom: 12, paddingHorizontal: 16 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: C.white, marginBottom: 10 },
  tabRow: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    flex: 1, paddingVertical: 8, borderRadius: 10,
    backgroundColor: C.brownLight, alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: C.orange },
  tabBtnText: { fontSize: 14, fontWeight: '600', color: '#D4B8A8' },
  tabBtnTextActive: { color: C.white },

  // Menu grid
  menuList: { padding: 8, paddingBottom: 80 },
  menuRow: { justifyContent: 'space-between', paddingHorizontal: 4 },
  menuCard: {
    width: '48%', backgroundColor: C.white, borderRadius: 14,
    marginBottom: 10, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  menuCardImage: { width: '100%', height: 110 },
  menuCardBody: { padding: 8 },
  menuCardName: { fontSize: 13, fontWeight: '700', color: C.text, marginBottom: 2 },
  menuCardPrice: { fontSize: 15, fontWeight: '800', color: C.orange, marginBottom: 6 },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.orange, borderRadius: 8, paddingVertical: 6, gap: 4,
  },
  addBtnText: { color: C.white, fontSize: 12, fontWeight: '700' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: '#C0392B', alignItems: 'center', justifyContent: 'center',
  },
  qtyBtnAdd: { backgroundColor: C.orange },
  qtyText: { fontSize: 15, fontWeight: '700', color: C.text, minWidth: 20, textAlign: 'center' },

  // Cart
  emptyCart: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyCartText: { fontSize: 16, color: C.textLight, marginTop: 12, marginBottom: 20 },
  browseBtn: { backgroundColor: C.orange, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  browseBtnText: { color: C.white, fontWeight: '700', fontSize: 15 },
  cartCard: {
    backgroundColor: C.white, borderRadius: 14, marginBottom: 10,
    flexDirection: 'row', overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  cartImage: { width: 80, height: 80 },
  cartBody: { flex: 1, padding: 8, justifyContent: 'space-between' },
  cartName: { fontSize: 14, fontWeight: '700', color: C.text },
  cartUnitPrice: { fontSize: 12, color: C.textLight },
  cartRight: { padding: 8, alignItems: 'flex-end', justifyContent: 'space-between' },
  cartSubtotal: { fontSize: 15, fontWeight: '800', color: C.orange },

  // Summary
  orderSummary: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: C.white, padding: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1, shadowRadius: 6, elevation: 8,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  summaryLabel: { fontSize: 14, color: C.textLight },
  summaryValue: { fontSize: 14, color: C.text, fontWeight: '600' },
  totalRow: { borderTopWidth: 1, borderTopColor: C.creamDark, paddingTop: 8, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '700', color: C.text },
  totalValue: { fontSize: 16, fontWeight: '800', color: C.orange },
  receiptBtn: {
    backgroundColor: C.brown, borderRadius: 12, paddingVertical: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginTop: 10,
  },
  receiptBtnText: { color: C.white, fontSize: 16, fontWeight: '700' },

  // Receipt
  receiptOverlay: { flex: 1, backgroundColor: '#00000080', justifyContent: 'center', padding: 20 },
  receiptCard: {
    backgroundColor: C.white, borderRadius: 20, padding: 20,
    maxHeight: '85%',
  },
  receiptHeader: { alignItems: 'center', marginBottom: 8 },
  receiptRestaurant: { fontSize: 22, fontWeight: '800', color: C.brown },
  receiptTagline: { fontSize: 13, color: C.textLight, marginTop: 2 },
  receiptMeta: { fontSize: 13, color: C.text, marginTop: 3 },
  receiptDivider: { borderBottomWidth: 1, borderBottomColor: C.creamDark, marginVertical: 10 },
  receiptItemHeader: { flexDirection: 'row', marginBottom: 4 },
  receiptItemCol: { flex: 1, fontSize: 12, fontWeight: '700', color: C.brownLight },
  receiptItemRow: { flexDirection: 'row', marginBottom: 6 },
  receiptItemText: { flex: 1, fontSize: 13, color: C.text },
  receiptTotalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  receiptTotalLabel: { fontSize: 14, color: C.textLight },
  receiptTotalValue: { fontSize: 14, color: C.text, fontWeight: '600' },
  receiptGrandTotal: {
    borderTopWidth: 1.5, borderTopColor: C.brown,
    paddingTop: 8, marginTop: 4,
  },
  receiptGrandLabel: { fontSize: 16, fontWeight: '800', color: C.brown },
  receiptGrandValue: { fontSize: 16, fontWeight: '800', color: C.orange },
  receiptFooter: { textAlign: 'center', fontSize: 14, fontWeight: '700', color: C.brown, marginTop: 8 },
  receiptFooterSub: { textAlign: 'center', fontSize: 12, color: C.textLight, marginTop: 2, marginBottom: 8 },
  closeReceiptBtn: {
    backgroundColor: C.brown, borderRadius: 12, paddingVertical: 14,
    alignItems: 'center', marginTop: 12,
  },
  closeReceiptBtnText: { color: C.white, fontSize: 15, fontWeight: '700' },
});
