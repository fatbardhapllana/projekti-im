import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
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
      <View style={stilet.koka}>
        <View style={{ flex: 1 }}>
          <Text style={stilet.pershendetje}>Përshëndetje!</Text>
          <Text style={stilet.pyetja}>Çfarë përsërisim sot?</Text>
        </View>
        <Pressable style={stilet.dil} onPress={dalje}>
          <Text style={stilet.dilTekst}>Dil</Text>
        </Pressable>
      </View>

      {dukeNgarkuar ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : gabimi ? (
        <Text style={stilet.gabim}>Gabim: {gabimi}</Text>
      ) : (
        <FlatList
          data={lendet}
          keyExtractor={(l) => String(l.id)}
          ListEmptyComponent={<Text style={stilet.bosh}>Nuk ka lëndë ende.</Text>}
          renderItem={({ item }) => (
            <Pressable
              style={stilet.karta}
              onPress={() => router.push({ pathname: '/lenda/[id]', params: { id: String(item.id) } })}
            >
              <Text style={stilet.kartaTitulli}>{item.emri}</Text>
              <View style={stilet.kartaFundi}>
                <Text style={stilet.kartaNentitulli}>{item.numri + ' kartela'}</Text>
                <View style={stilet.fillo}>
                  <Text style={stilet.filloTekst}>Fillo ›</Text>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const stilet = StyleSheet.create({
  faqja: { flex: 1, paddingTop: 64, paddingHorizontal: 20, backgroundColor: '#f6f7f9' },
  koka: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 28 },
  pershendetje: { fontSize: 32, fontWeight: '800', color: '#1f3a6e' },
  pyetja: { fontSize: 17, color: '#667085', marginTop: 4 },
  dil: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#e8ecf4' },
  dilTekst: { color: '#1f3a6e', fontWeight: '700', fontSize: 13 },
  karta: {
    backgroundColor: '#1f3a6e',
    borderRadius: 18,
    padding: 22,
    marginBottom: 14,
    minHeight: 150,
    justifyContent: 'space-between',
  },
  kartaTitulli: { fontSize: 26, fontWeight: '800', color: '#fff' },
  kartaFundi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24 },
  kartaNentitulli: { fontSize: 15, color: '#cbd5f0', fontWeight: '600' },
  fillo: { backgroundColor: '#ffe14d', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
  filloTekst: { color: '#1f3a6e', fontWeight: '800', fontSize: 15 },
  bosh: { color: '#667085', marginTop: 24, textAlign: 'center' },
  gabim: { color: '#b42318', marginTop: 24 },
});
