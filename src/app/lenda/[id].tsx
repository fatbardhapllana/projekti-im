import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { supabase } from '../../lib/supabase';

type Kartela = { id: number; pyetja: string; pergjigja: string };

function KartelaItem({ kartela }: { kartela: Kartela }) {
  const [hapur, setHapur] = useState(false);

  return (
    <Pressable style={stilet.karta} onPress={() => setHapur(!hapur)}>
      <Text style={stilet.pyetja}>{kartela.pyetja}</Text>
      {hapur ? (
        <Text style={stilet.pergjigja}>{kartela.pergjigja}</Text>
      ) : (
        <Text style={stilet.udhezim}>Prek për të parë përgjigjen</Text>
      )}
    </Pressable>
  );
}

export default function LendaEkrani() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lendaId = Number(id);

  const [emriLendes, setEmriLendes] = useState('');
  const [kartelat, setKartelat] = useState<Kartela[]>([]);
  const [pyetja, setPyetja] = useState('');
  const [pergjigja, setPergjigja] = useState('');
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [gabimi, setGabimi] = useState<string | null>(null);

  const ngarko = useCallback(async () => {
    const [lenda, kartelatRez] = await Promise.all([
      supabase.from('lendet').select('emri').eq('id', lendaId).single(),
      supabase
        .from('kartelat')
        .select('id, pyetja, pergjigja')
        .eq('lenda_id', lendaId)
        .order('id', { ascending: false }),
    ]);

    if (lenda.error) {
      setGabimi(lenda.error.message);
    } else if (kartelatRez.error) {
      setGabimi(kartelatRez.error.message);
    } else {
      setGabimi(null);
      setEmriLendes(lenda.data.emri);
      setKartelat(kartelatRez.data ?? []);
    }
    setDukeNgarkuar(false);
  }, [lendaId]);

  useEffect(() => {
    ngarko();
  }, [ngarko]);

  async function shto() {
    if (!pyetja.trim() || !pergjigja.trim()) {
      Alert.alert('Kujdes', 'Shkruaj edhe pyetjen edhe përgjigjen.');
      return;
    }
    const { error } = await supabase
      .from('kartelat')
      .insert({ lenda_id: lendaId, pyetja: pyetja.trim(), pergjigja: pergjigja.trim() });
    if (error) {
      Alert.alert('Gabim', error.message);
      return;
    }
    setPyetja('');
    setPergjigja('');
    ngarko();
  }

  return (
    <View style={stilet.faqja}>
      <Pressable onPress={() => router.back()}>
        <Text style={stilet.mbrapa}>‹ Lëndët</Text>
      </Pressable>
      <Text style={stilet.titulli}>{emriLendes}</Text>
      <Text style={stilet.nentitulli}>{kartelat.length} kartela</Text>

      <TextInput
        style={stilet.fusha}
        placeholder="Pyetja"
        value={pyetja}
        onChangeText={setPyetja}
      />
      <TextInput
        style={stilet.fusha}
        placeholder="Përgjigjja"
        value={pergjigja}
        onChangeText={setPergjigja}
      />
      <Pressable style={stilet.shto} onPress={shto}>
        <Text style={stilet.shtoTekst}>Shto kartelë</Text>
      </Pressable>

      {dukeNgarkuar ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : gabimi ? (
        <Text style={stilet.gabim}>Gabim: {gabimi}</Text>
      ) : (
        <FlatList
          data={kartelat}
          keyExtractor={(k) => String(k.id)}
          ListEmptyComponent={<Text style={stilet.bosh}>Nuk ka kartela ende. Shto të parën.</Text>}
          renderItem={({ item }) => <KartelaItem kartela={item} />}
        />
      )}
    </View>
  );
}

const stilet = StyleSheet.create({
  faqja: { flex: 1, paddingTop: 64, paddingHorizontal: 20, backgroundColor: '#f6f7f9' },
  mbrapa: { fontSize: 16, color: '#1f3a6e', marginBottom: 8 },
  titulli: { fontSize: 26, fontWeight: '800', color: '#1f3a6e' },
  nentitulli: { fontSize: 13, color: '#666', marginBottom: 16 },
  fusha: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d0d5dd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  shto: { backgroundColor: '#1f3a6e', borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 16 },
  shtoTekst: { color: '#fff', fontWeight: '700', fontSize: 16 },
  karta: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e4e7ec',
  },
  pyetja: { fontSize: 17, fontWeight: '700' },
  pergjigja: { fontSize: 16, marginTop: 8, color: '#1f3a6e' },
  udhezim: { fontSize: 13, marginTop: 8, color: '#888' },
  bosh: { color: '#666', marginTop: 24, textAlign: 'center' },
  gabim: { color: '#b42318', marginTop: 24 },
});
