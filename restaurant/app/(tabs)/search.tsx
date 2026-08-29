import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  Image, TouchableOpacity, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MenuItem } from './index';

// ─── Theme ────────────────────────────────────────────────────────────────────
const C = {
  brown: '#4A2C2A', brownLight: '#7A4F3A', orange: '#E07B39',
  cream: '#FDF6EC', creamDark: '#F0E0C8', white: '#FFFFFF',
  text: '#2D1B14', textLight: '#7A5C4E',
};

// Access shared store
let _menuItems: MenuItem[] = [];
let _listeners: Array<() => void> = [];

// Re-import the shared store reference from index
// Since we can't import module-level vars, we use a workaround:
// We read from the same module-level array via a global bridge
declare global {
  var __menuStore: { items: MenuItem[]; listeners: Array<() => void> } | undefined;
}

function useMenuItems() {
  const [items, setItems] = useState<MenuItem[]>(global.__menuStore?.items ?? []);
  useEffect(() => {
    if (!global.__menuStore) return;
    const update = () => setItems([...(global.__menuStore?.items ?? [])]);
    global.__menuStore.listeners.push(update);
    // Sync immediately
    setItems([...(global.__menuStore.items)]);
    return () => {
      if (global.__menuStore) {
        global.__menuStore.listeners = global.__menuStore.listeners.filter(l => l !== update);
      }
    };
  }, []);
  return items;
}

export default function SearchScreen() {
  const allItems = useMenuItems();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All' | 'Food' | 'Drink'>('All');

  const results = allItems.filter(item => {
    const matchQuery = item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase());
    const matchFilter = filter === 'All' || item.category === filter;
    return matchQuery && matchFilter;
  });

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.brown} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search Menu</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={C.textLight} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or category..."
          placeholderTextColor="#B0907A"
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={C.textLight} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterRow}>
        {(['All', 'Food', 'Drink'] as const).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterBtnText, filter === f && styles.filterBtnTextActive]}>
              {f === 'All' ? '📋 All' : f === 'Food' ? '🍽 Food' : '🥤 Drink'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.resultCount}>{results.length} result{results.length !== 1 ? 's' : ''} found</Text>

      <FlatList
        data={results}
        keyExtractor={i => i.id}
        renderItem={({ item }) => <SearchCard item={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={60} color={C.creamDark} />
            <Text style={styles.emptyText}>No items found</Text>
          </View>
        }
      />
    </View>
  );
}

function SearchCard({ item }: { item: MenuItem }) {
  return (
    <View style={styles.card}>
      <Image source={typeof item.image === 'string' ? { uri: item.image } : item.image} style={styles.cardImage} />
      <View style={styles.cardBody}>
        <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
          <View style={[styles.catTag, item.category === 'Drink' && styles.catTagDrink]}>
            <Text style={styles.catTagText}>{item.category}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  header: {
    backgroundColor: C.brown, paddingTop: 48, paddingBottom: 16, paddingHorizontal: 16,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: C.white },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.white, margin: 12, borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: C.text },
  filterRow: { flexDirection: 'row', marginHorizontal: 12, gap: 8, marginBottom: 8 },
  filterBtn: {
    flex: 1, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1.5, borderColor: C.creamDark,
    alignItems: 'center', backgroundColor: C.white,
  },
  filterBtnActive: { backgroundColor: C.orange, borderColor: C.orange },
  filterBtnText: { fontSize: 13, fontWeight: '600', color: C.textLight },
  filterBtnTextActive: { color: C.white },
  resultCount: { fontSize: 13, color: C.textLight, marginHorizontal: 16, marginBottom: 4 },
  list: { paddingHorizontal: 12, paddingBottom: 80 },
  card: {
    backgroundColor: C.white, borderRadius: 14, marginBottom: 12,
    flexDirection: 'row', overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  cardImage: { width: 100, height: 100 },
  cardBody: { flex: 1, padding: 10, justifyContent: 'space-between' },
  cardName: { fontSize: 15, fontWeight: '700', color: C.text },
  cardDesc: { fontSize: 12, color: C.textLight, lineHeight: 17, marginVertical: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardPrice: { fontSize: 16, fontWeight: '800', color: C.orange },
  catTag: { backgroundColor: C.orange, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  catTagDrink: { backgroundColor: '#5B8DB8' },
  catTagText: { fontSize: 11, color: C.white, fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16, color: C.textLight, marginTop: 12 },
});
