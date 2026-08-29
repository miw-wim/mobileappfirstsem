import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const C = {
  brown: '#4A2C2A', brownLight: '#7A4F3A', orange: '#E07B39',
  cream: '#FDF6EC', creamDark: '#F0E0C8', white: '#FFFFFF',
  text: '#2D1B14', textLight: '#7A5C4E',
};

const INFO = [
  { icon: 'restaurant-outline', label: 'Application', value: 'Restaurant Menu Management System' },
  { icon: 'person-outline', label: 'Developer', value: 'Wim Ninoner Senara' },
  { icon: 'code-slash-outline', label: 'Framework', value: 'React Native (Expo) + TypeScript' },
  { icon: 'layers-outline', label: 'Version', value: '1.0.0' },
];

const FEATURES = [
  { icon: 'list-outline', text: 'Full Menu Management (CRUD)' },
  { icon: 'search-outline', text: 'Real-time Menu Search' },
  { icon: 'cart-outline', text: 'Customer Order Processing' },
  { icon: 'receipt-outline', text: 'Receipt Generation' },
  { icon: 'phone-portrait-outline', text: 'Mobile-first Responsive Design' },
];

export default function AboutScreen() {
  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.brown} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>About</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Logo & App Name */}
        <View style={styles.heroCard}>
          <Image source={require('../../assets/images/logo.jpg')} style={styles.logo} />
          <Text style={styles.appName}>Wim Kitchen</Text>
          <Text style={styles.appSub}>Restaurant Menu Management System</Text>
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>About This App</Text>
          <Text style={styles.description}>
            This Restaurant Menu Management System allows restaurant staff to manage food and drink menus,
            search available items, process customer orders, and generate receipts in a simple and
            user-friendly mobile application.
          </Text>
        </View>

        {/* App Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>App Information</Text>
          {INFO.map(item => (
            <View key={item.label} style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name={item.icon as any} size={18} color={C.orange} />
              </View>
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Features */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Features</Text>
          {FEATURES.map(f => (
            <View key={f.text} style={styles.featureRow}>
              <Ionicons name={f.icon as any} size={18} color={C.orange} />
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.footer}>Made with ❤️ for Restaurant Management</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  header: { backgroundColor: C.brown, paddingTop: 48, paddingBottom: 16, paddingHorizontal: 16 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: C.white },
  content: { padding: 16, paddingBottom: 40 },
  heroCard: {
    backgroundColor: C.brown, borderRadius: 20, padding: 24,
    alignItems: 'center', marginBottom: 14,
  },
  logo: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: C.orange, marginBottom: 12 },
  appName: { fontSize: 24, fontWeight: '800', color: C.white },
  appSub: { fontSize: 13, color: C.creamDark, marginTop: 4, textAlign: 'center' },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.brown, marginBottom: 12 },
  description: { fontSize: 14, color: C.textLight, lineHeight: 22 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  infoIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#FFF0E0', alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  infoText: { flex: 1 },
  infoLabel: { fontSize: 11, color: C.textLight, fontWeight: '600', textTransform: 'uppercase' },
  infoValue: { fontSize: 14, color: C.text, fontWeight: '600', marginTop: 1 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  featureText: { fontSize: 14, color: C.text },
  footer: { textAlign: 'center', fontSize: 13, color: C.textLight, marginTop: 8 },
});
