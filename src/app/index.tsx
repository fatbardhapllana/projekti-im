import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { dil } from '../lib/hyrja';
import { supabase } from '../lib/supabase';

type Rreshti = { id: number; emri: string; kartelat: { count: number }[] | null };
type Lende = { id: number; emri: string; numri: number };

export default function Lendet() {
  const [lendet, setLendet] = useState<Lende[]>([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [gabimi, setGabimi] = useState<string | null>(null);

  const ngarko = useCallback(async () => {
    const { data, error } = await supabase
      .from('lendet')
      .select('id, emri, kartelat(count)')
      .order('id', { ascending: true });
    if (error) {
      setGabimi(error.message);
    } else {
      setGabimi(null);
      const rreshtat = (data ?? []) as unknown as Rreshti[];
      setLendet(
        rreshtat.map((r) => ({ id: r.id, emri: r.emri, numri: r.kartelat?.[0]?.count ?? 0 }))
      );
    }
    setDukeNgarkuar(false);
  }, []);

  useEffect(() => {
    ngarko();
  }, [ngarko]);

  async function dalje() {
    try {
      await dil();
    } catch (e) {
      Alert.alert('Gabim', e instanceof Error ? e.message : 'Nuk u dil dot.');
    }
  }

  return (
    <View style={stilet.faqja}>
      <StatusBar barStyle="light-content" />
      <View style={stilet.drita} />

      <View style={stilet.koka}>
        <View style={stilet.marka}>
          <View style={stilet.logo}>
            <Text style={stilet.logoTekst}>L</Text>
          </View>
          <Text style={stilet.emri}>
            Learn<Text style={stilet.ari}>Up</Text>
          </Text>
        </View>
        <Pressable style={stilet.dil} onPress={dalje}>
          <Text style={stilet.dilTekst}>Dil</Text>
        </Pressable>
      </View>

      <Text style={stilet.pershendetje}>Përshëndetje! 👋</Text>
      <Text style={stilet.pyetja}>Çfarë përsërisim sot?</Text>

      {dukeNgarkuar ? (
        <ActivityIndicator size="large" color={ARI} style={{ marginTop: 32 }} />
      ) : gabimi ? (
        <Text style={stilet.gabim}>Gabim: {gabimi}</Text>
      ) : (
        <FlatList
          data={lendet}
          keyExtractor={(l) => String(l.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          ListEmptyComponent={<Text style={stilet.bosh}>Nuk ka lëndë ende.</Text>}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [stilet.karta, pressed && stilet.kartaShtypur]}
              onPress={() => router.push({ pathname: '/lenda/[id]', params: { id: String(item.id) } })}
            >
              <Text style={stilet.etiketa}>LËNDA</Text>
              <Text style={stilet.kartaTitulli}>{item.emri}</Text>
              <View style={stilet.kartaFundi}>
                <Text style={stilet.kartaNentitulli}>{item.numri + ' kartela'}</Text>
                <View style={stilet.fillo}>
                  <Text style={stilet.filloTekst}>Fillo  →</Text>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const SFONDI = '#0b1430';
const KARTA = '#152247';
const KUFIRI = '#2a3a68';
const ARI = '#f2c14e';
const BARDHE = '#ffffff';
const ZBEHTE = '#aab4d4';

const stilet = StyleSheet.create({
  faqja: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 16 : 64,
    paddingHorizontal: 22,
    backgroundColor: SFONDI,
    overflow: 'hidden',
  },
  drita: {
    position: 'absolute', top: -120, right: -100, width: 320, height: 320,
    borderRadius: 160, backgroundColor: '#3457d5', opacity: 0.25,
  },
  koka: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 },
  marka: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: {
    width: 42, height: 42, borderRadius: 13, backgroundColor: ARI,
    alignItems: 'center', justifyContent: 'center',
  },
  logoTekst: { fontSize: 24, fontWeight: '900', color: SFONDI },
  emri: { fontSize: 22, fontWeight: '800', color: BARDHE },
  ari: { color: ARI },
  dil: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99, borderWidth: 1, borderColor: KUFIRI },
  dilTekst: { color: BARDHE, fontWeight: '700' },
  pershendetje: { fontSize: 32, fontWeight: '900', color: BARDHE, letterSpacing: -0.6 },
  pyetja: { fontSize: 17, color: ZBEHTE, marginTop: 6, marginBottom: 24 },
  karta: {
    backgroundColor: KARTA,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: KUFIRI,
    padding: 24,
    marginBottom: 14,
    minHeight: 190,
  },
  kartaShtypur: { borderColor: ARI, transform: [{ scale: 0.98 }] },
  etiketa: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, color: ARI, marginBottom: 8 },
  kartaTitulli: { fontSize: 30, fontWeight: '900', color: BARDHE },
  kartaFundi: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 'auto', paddingTop: 24,
  },
  kartaNentitulli: { fontSize: 15, color: ZBEHTE, fontWeight: '600' },
  fillo: { backgroundColor: ARI, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 20 },
  filloTekst: { color: SFONDI, fontWeight: '800', fontSize: 16 },
  bosh: { color: ZBEHTE, marginTop: 24, textAlign: 'center' },
  gabim: { color: '#b42318', backgroundColor: '#fef3f2', padding: 12, borderRadius: 10 },
});