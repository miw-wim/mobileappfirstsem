import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image,
  Modal, TextInput, Alert, ScrollView, StatusBar,
  KeyboardAvoidingView, Platform, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

// ─── Theme ───────────────────────────────────────────────────────────────────
const C = {
  brown: '#4A2C2A',
  brownLight: '#7A4F3A',
  orange: '#E07B39',
  orangeLight: '#F5A462',
  cream: '#FDF6EC',
  creamDark: '#F0E0C8',
  white: '#FFFFFF',
  text: '#2D1B14',
  textLight: '#7A5C4E',
  shadow: '#00000020',
};

// ─── Types ────────────────────────────────────────────────────────────────────
export type Category = 'Food' | 'Drink';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string | number;
}

// ─── Initial Menu Data ────────────────────────────────────────────────────────
const INITIAL_MENU: MenuItem[] = [
  { id: '1', name: 'Adobo', category: 'Food', price: 120,
    description: 'Classic Filipino braised pork or chicken in vinegar, soy sauce, garlic, and bay leaves.',
    image: require('../../assets/images/adobo.jpg') as any,
  },
  { id: '2', name: 'Sinigang na Baboy', category: 'Food', price: 150,
    description: 'Sour tamarind-based soup with tender pork ribs and fresh vegetables.',
    image: require('../../assets/images/sinigang.jpg') as any,
  },
  { id: '3', name: 'Lechon Kawali', category: 'Food', price: 180,
    description: 'Deep-fried crispy pork belly served with liver sauce and steamed rice.',
    image: require('../../assets/images/kawali.jpg') as any,
  },
  { id: '4', name: 'Kare-Kare', category: 'Food', price: 200,
    description: 'Rich oxtail stew in creamy peanut sauce, served with bagoong (shrimp paste).',
    image: require('../../assets/images/karekare.jpg') as any,
  },
  { id: '5', name: 'Bistek Tagalog', category: 'Food', price: 160,
    description: 'Tender beef sirloin marinated in soy sauce and calamansi, topped with caramelized onions.',
    image: require('../../assets/images/bistek.jpg') as any,
  },
  { id: '6', name: 'Pancit Canton', category: 'Food', price: 110,
    description: 'Stir-fried egg noodles with pork, shrimp, vegetables, and soy-calamansi sauce.',
    image: require('../../assets/images/pansitcantoon.jpg') as any,
  },
  { id: '7', name: 'Tinolang Manok', category: 'Food', price: 130,
    description: 'Light ginger-based chicken soup with green papaya and malunggay leaves.',
    image: require('../../assets/images/tinulang manok.jpg') as any,
  },
  { id: '8', name: 'Crispy Pata', category: 'Food', price: 350,
    description: 'Whole deep-fried pork leg, crispy on the outside and tender inside, with vinegar dip.',
    image: require('../../assets/images/crispiypata.jpg') as any,
  },
  { id: '9', name: 'Pinakbet', category: 'Food', price: 100,
    description: 'Mixed vegetables like ampalaya, eggplant, and squash sauteed with bagoong and pork.',
    image: require('../../assets/images/pinakbet.jpg') as any,
  },
  { id: '10', name: 'Halo-Halo', category: 'Food', price: 85,
    description: 'Popular Filipino dessert with shaved ice, sweet beans, leche flan, ube, and evaporated milk.',
    image: require('../../assets/images/halohalo.jpg') as any,
  },
  { id: '11', name: 'Calamansi Juice', category: 'Drink', price: 45,
    description: 'Freshly squeezed Filipino calamansi with sugar and water, served chilled.',
    image: require('../../assets/images/kalamansijuice.jpg') as any,
  },
  { id: '12', name: "Sago't Gulaman", category: 'Drink', price: 40,
    description: 'Sweet brown sugar drink with tapioca pearls and jelly cubes, a classic Filipino refreshment.',
    image: require('../../assets/images/sagotgulaman.jpg') as any,
  },
  { id: '13', name: 'Buko Juice', category: 'Drink', price: 55,
    description: 'Fresh young coconut water with tender coconut meat strips, naturally sweet and refreshing.',
    image: require('../../assets/images/bukojuice.jpg') as any,
  },
  { id: '14', name: 'Mango Float Shake', category: 'Drink', price: 75,
    description: 'Creamy blended shake made from ripe Philippine mangoes with cream and condensed milk.',
    image: require('../../assets/images/mangoshake.jpg') as any,
  },
  { id: '15', name: 'Salabat', category: 'Drink', price: 35,
    description: 'Traditional Filipino ginger tea, warm and soothing with a hint of honey.',
    image: require('../../assets/images/salabat.jpg') as any,
  },
];

// ─── Shared Global Store (accessible by Search & Order screens) ──────────────
declare global {
  var __menuStore: { items: MenuItem[]; listeners: Array<() => void> } | undefined;
}

if (!global.__menuStore) {
  global.__menuStore = { items: [...INITIAL_MENU], listeners: [] };
}

function useMenuStore() {
  const [items, setItems] = useState<MenuItem[]>(global.__menuStore!.items);
  useEffect(() => {
    const update = () => setItems([...global.__menuStore!.items]);
    global.__menuStore!.listeners.push(update);
    return () => {
      global.__menuStore!.listeners = global.__menuStore!.listeners.filter(l => l !== update);
    };
  }, []);
  const commit = (next: MenuItem[]) => {
    global.__menuStore!.items = next;
    global.__menuStore!.listeners.forEach(l => l());
  };
  return { items, commit };
}

// ─── View Modal ───────────────────────────────────────────────────────────────
function ViewModal({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.viewModalCard}>
          <Image source={typeof item.image === 'string' ? { uri: item.image } : item.image} style={styles.viewModalImage} />
          <View style={styles.viewModalBody}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{item.category}</Text>
            </View>
            <Text style={styles.viewModalName}>{item.name}</Text>
            <Text style={styles.viewModalPrice}>${item.price.toFixed(2)}</Text>
            <Text style={styles.viewModalDesc}>{item.description}</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Add / Edit Modal ─────────────────────────────────────────────────────────
function EditModal({
  item, onSave, onClose,
}: {
  item: Partial<MenuItem> | null;
  onSave: (data: Omit<MenuItem, 'id'>) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(item?.name ?? '');
  const [desc, setDesc] = useState(item?.description ?? '');
  const [price, setPrice] = useState(item?.price?.toString() ?? '');
  const [category, setCategory] = useState<Category>(item?.category ?? 'Food');
  const [image, setImage] = useState<string | number>(item?.image ?? '');

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const save = () => {
    if (!name.trim() || !price.trim()) {
      Alert.alert('Validation', 'Name and price are required.');
      return;
    }
    const parsed = parseFloat(price);
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Validation', 'Enter a valid price.');
      return;
    }
    onSave({
      name: name.trim(),
      description: desc.trim(),
      price: parsed,
      category,
      image: image || require('../../assets/images/adobo.jpg'),
    });
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
        <View style={styles.editModalCard}>
          <Text style={styles.editModalTitle}>{item?.id ? 'Edit Menu Item' : 'Add Menu Item'}</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {[
              { label: 'Name *', value: name, set: setName, placeholder: 'e.g. Grilled Salmon' },
              { label: 'Description', value: desc, set: setDesc, placeholder: 'Short description...' },
              { label: 'Price *', value: price, set: setPrice, placeholder: '0.00', keyboard: 'decimal-pad' as const },
            ].map(f => (
              <View key={f.label} style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{f.label}</Text>
                <TextInput
                  style={styles.input}
                  value={f.value}
                  onChangeText={f.set}
                  placeholder={f.placeholder}
                  placeholderTextColor="#B0907A"
                  keyboardType={f.keyboard}
                />
              </View>
            ))}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Image</Text>
              <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                {image ? (
                  <Image source={typeof image === 'string' ? { uri: image } : image} style={styles.imagePreview} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Ionicons name="image-outline" size={32} color="#B0907A" />
                    <Text style={styles.imagePlaceholderText}>Tap to pick from gallery</Text>
                  </View>
                )}
              </TouchableOpacity>
              {image ? (
                <TouchableOpacity onPress={() => setImage('')} style={styles.removeImageBtn}>
                  <Text style={styles.removeImageText}>Remove Image</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.categoryRow}>
                {(['Food', 'Drink'] as Category[]).map(cat => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catBtn, category === cat && styles.catBtnActive]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[styles.catBtnText, category === cat && styles.catBtnTextActive]}>
                      {cat === 'Food' ? '🍽 Food' : '🥤 Drink'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>
          <View style={styles.editModalActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={save}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Menu Card ────────────────────────────────────────────────────────────────
function MenuCard({
  item, onView, onEdit, onDelete,
}: {
  item: MenuItem;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={styles.card}>
      <Image source={typeof item.image === 'string' ? { uri: item.image } : item.image} style={styles.cardImage} />
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <View style={[styles.catTag, item.category === 'Drink' && styles.catTagDrink]}>
            <Text style={styles.catTagText}>{item.category}</Text>
          </View>
        </View>
        <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
        <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
        <View style={styles.cardActions}>
          <TouchableOpacity style={[styles.actionBtn, styles.viewBtn]} onPress={onView}>
            <Ionicons name="eye" size={14} color={C.white} />
            <Text style={styles.actionBtnText}>View</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.editBtn]} onPress={onEdit}>
            <Ionicons name="pencil" size={14} color={C.white} />
            <Text style={styles.actionBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={onDelete}>
            <Ionicons name="trash" size={14} color={C.white} />
            <Text style={styles.actionBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ─── Home Screen ──────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { items, commit } = useMenuStore();
  const [viewItem, setViewItem] = useState<MenuItem | null>(null);
  const [editItem, setEditItem] = useState<Partial<MenuItem> | null | false>(false);

  const foodCount = items.filter(i => i.category === 'Food').length;
  const drinkCount = items.filter(i => i.category === 'Drink').length;

  const handleDelete = (id: string) => {
    Alert.alert('Delete Item', 'Are you sure you want to delete this menu item?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => commit(items.filter(i => i.id !== id)) },
    ]);
  };

  const handleSave = (data: Omit<MenuItem, 'id'>) => {
    if (editItem && (editItem as MenuItem).id) {
      commit(items.map(i => i.id === (editItem as MenuItem).id ? { ...i, ...data } : i));
    } else {
      commit([...items, { id: Date.now().toString(), ...data }]);
    }
    setEditItem(false);
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.brown} />

      {/* Header */}
      <View style={styles.header}>
        <Image source={require('../../assets/images/logo.jpg')} style={styles.headerLogo} />
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Wim Kitchen</Text>
          <Text style={styles.headerSub}>Welcome to our restaurant!</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{foodCount}</Text>
          <Text style={styles.statLabel}>🍽 Food Menus</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{drinkCount}</Text>
          <Text style={styles.statLabel}>🥤 Drink Menus</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{items.length}</Text>
          <Text style={styles.statLabel}>📋 Total Items</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Our Menu</Text>

      <FlatList
        data={items}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <MenuCard
            item={item}
            onView={() => setViewItem(item)}
            onEdit={() => setEditItem(item)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setEditItem({})}>
        <Ionicons name="add" size={30} color={C.white} />
      </TouchableOpacity>

      {viewItem && <ViewModal item={viewItem} onClose={() => setViewItem(null)} />}
      {editItem !== false && (
        <EditModal item={editItem} onSave={handleSave} onClose={() => setEditItem(false)} />
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },

  // Header
  header: {
    backgroundColor: C.brown, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 48, paddingBottom: 16,
  },
  headerLogo: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: C.orange },
  headerText: { marginLeft: 12 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: C.white },
  headerSub: { fontSize: 13, color: C.creamDark, marginTop: 2 },

  // Stats
  statsRow: {
    flexDirection: 'row', marginHorizontal: 12, marginTop: 12,
    marginBottom: 4, gap: 8,
  },
  statCard: {
    flex: 1, backgroundColor: C.white, borderRadius: 12,
    padding: 12, alignItems: 'center',
    shadowColor: C.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1, shadowRadius: 4, elevation: 3,
  },
  statNum: { fontSize: 22, fontWeight: '800', color: C.orange },
  statLabel: { fontSize: 11, color: C.textLight, marginTop: 2, textAlign: 'center' },

  sectionTitle: {
    fontSize: 18, fontWeight: '700', color: C.brown,
    marginHorizontal: 16, marginTop: 12, marginBottom: 4,
  },

  // List
  listContent: { paddingHorizontal: 12, paddingBottom: 100 },

  // Card
  card: {
    backgroundColor: C.white, borderRadius: 16, marginBottom: 14,
    overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
  },
  cardImage: { width: '100%', height: 160 },
  cardBody: { padding: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  cardName: { fontSize: 16, fontWeight: '700', color: C.text, flex: 1, marginRight: 8 },
  catTag: {
    backgroundColor: C.orange, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  catTagDrink: { backgroundColor: '#5B8DB8' },
  catTagText: { fontSize: 11, color: C.white, fontWeight: '600' },
  cardDesc: { fontSize: 13, color: C.textLight, marginBottom: 6, lineHeight: 18 },
  cardPrice: { fontSize: 18, fontWeight: '800', color: C.orange, marginBottom: 10 },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 7, borderRadius: 8, gap: 4,
  },
  viewBtn: { backgroundColor: C.brownLight },
  editBtn: { backgroundColor: C.orange },
  deleteBtn: { backgroundColor: '#C0392B' },
  actionBtnText: { color: C.white, fontSize: 12, fontWeight: '600' },

  // FAB
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 6, elevation: 8,
  },

  // View Modal
  modalOverlay: {
    flex: 1, backgroundColor: '#00000080',
    justifyContent: 'flex-end',
  },
  viewModalCard: {
    backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    overflow: 'hidden', maxHeight: '85%',
  },
  viewModalImage: { width: '100%', height: 220 },
  viewModalBody: { padding: 20 },
  categoryBadge: {
    alignSelf: 'flex-start', backgroundColor: C.orange,
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 8,
  },
  categoryBadgeText: { color: C.white, fontSize: 12, fontWeight: '700' },
  viewModalName: { fontSize: 22, fontWeight: '800', color: C.text, marginBottom: 4 },
  viewModalPrice: { fontSize: 20, fontWeight: '700', color: C.orange, marginBottom: 10 },
  viewModalDesc: { fontSize: 15, color: C.textLight, lineHeight: 22, marginBottom: 20 },
  closeBtn: {
    backgroundColor: C.brown, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center',
  },
  closeBtnText: { color: C.white, fontSize: 16, fontWeight: '700' },

  // Edit Modal
  editModalCard: {
    backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, maxHeight: '90%',
  },
  editModalTitle: { fontSize: 20, fontWeight: '800', color: C.brown, marginBottom: 16, textAlign: 'center' },
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: C.brownLight, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: C.creamDark, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 15, color: C.text, backgroundColor: C.cream,
  },
  categoryRow: { flexDirection: 'row', gap: 10 },
  catBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10,
    borderWidth: 1.5, borderColor: C.creamDark,
    alignItems: 'center', backgroundColor: C.cream,
  },
  catBtnActive: { backgroundColor: C.orange, borderColor: C.orange },
  catBtnText: { fontSize: 14, fontWeight: '600', color: C.textLight },
  catBtnTextActive: { color: C.white },
  editModalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: C.creamDark, alignItems: 'center',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: C.textLight },
  saveBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    backgroundColor: C.orange, alignItems: 'center',
  },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: C.white },
  imagePicker: {
    borderWidth: 1.5, borderColor: C.creamDark, borderRadius: 10,
    overflow: 'hidden', backgroundColor: C.cream,
  },
  imagePreview: { width: '100%', height: 160 },
  imagePlaceholder: {
    height: 120, alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  imagePlaceholderText: { fontSize: 13, color: '#B0907A' },
  removeImageBtn: { marginTop: 6, alignItems: 'center' },
  removeImageText: { fontSize: 13, color: '#C0392B', fontWeight: '600' },
});
