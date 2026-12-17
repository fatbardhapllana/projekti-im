import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../../lib/supabase';

type Kartela = { id: number; pyetja: string; pergjigja: string };

function perziej(lista: Kartela[]): Kartela[] {
  const kopja = [...lista];
  for (let i = kopja.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopja[i], kopja[j]] = [kopja[j], kopja[i]];
  }
  return kopja;
}

export default function LendaEkrani() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lendaId = Number(id);

  const [emriLendes, setEmriLendes] = useState('');
  const [tePlota, setTePlota] = useState<Kartela[]>([]);
  const [pako, setPako] = useState<Kartela[]>([]);
  const [indeksi, setIndeksi] = useState(0);
  const [hapur, setHapur] = useState(false);
  const [nukIDija, setNukIDija] = useState<Kartela[]>([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [gabimi, setGabimi] = useState<string | null>(null);

  const nisPako = useCallback((lista: Kartela[]) => {
    setPako(perziej(lista));
    setIndeksi(0);
    setHapur(false);
    setNukIDija([]);
  }, []);

  const ngarko = useCallback(async () => {
    setDukeNgarkuar(true);
    const [lenda, kartelatRez] = await Promise.all([
      supabase.from('lendet').select('emri').eq('id', lendaId).single(),
      supabase.from('kartelat').select('id, pyetja, pergjigja').eq('lenda_id', lendaId),
    ]);

    if (lenda.error) {
      setGabimi(lenda.error.message);
    } else if (kartelatRez.error) {
      setGabimi(kartelatRez.error.message);
    } else {
      setGabimi(null);
      setEmriLendes(lenda.data.emri);
      const lista: Kartela[] = kartelatRez.data ?? [];
      setTePlota(lista);
      nisPako(lista);
    }
    setDukeNgarkuar(false);
  }, [lendaId, nisPako]);

  useEffect(() => {
    ngarko();
  }, [ngarko]);

  function pergjigju(dija: boolean) {
    const aktuale = pako[indeksi];
    if (!aktuale) return;
    if (!dija) setNukIDija((m) => [...m, aktuale]);
    setHapur(false);
    setIndeksi(indeksi + 1);
  }

  const mbaruar = pako.length > 0 && indeksi >= pako.length;
  const kartela = pako[indeksi];
  const perqindja = pako.length > 0 ? Math.min(indeksi / pako.length, 1) * 100 : 0;

  return (
    <View style={stilet.faqja}>
      <Pressable onPress={() => router.back()}>
        <Text style={stilet.mbrapa}>‹ Lëndët</Text>
      </Pressable>
      <Text style={stilet.titulli}>{emriLendes}</Text>

      {dukeNgarkuar ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : gabimi ? (
        <Text style={stilet.gabim}>Gabim: {gabimi}</Text>
      ) : pako.length === 0 ? (
        <Text style={stilet.bosh}>Nuk ka kartela për këtë lëndë ende.</Text>
      ) : mbaruar ? (
        <View style={stilet.fundi}>
          <Text style={stilet.fundiTitulli}>Mbarove!</Text>
          <Text style={stilet.fundiTekst}>
            {'E dije ' + (pako.length - nukIDija.length) + ' nga ' + pako.length + ' kartela.'}
          </Text>
          {nukIDija.length > 0 && (
            <Pressable style={stilet.butoniKryesor} onPress={() => nisPako(nukIDija)}>
              <Text style={stilet.butoniTekst}>
                {"Përsërit ato që s'i dije (" + nukIDija.length + ')'}
              </Text>
            </Pressable>
          )}
          <Pressable style={stilet.butoniDyte} onPress={() => nisPako(tePlota)}>
            <Text style={stilet.butoniDyteTekst}>Fillo nga e para</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Text style={stilet.progresi}>{indeksi + 1 + ' / ' + pako.length}</Text>
          <View style={stilet.shiriti}>
            <View style={[stilet.shiritiPlot, { width: `${perqindja}%` }]} />
          </View>

          <Pressable
            style={[stilet.karta, hapur && stilet.kartaPergjigje]}
            onPress={() => setHapur(!hapur)}
          >
            <Text style={[stilet.etiketa, hapur && stilet.etiketaPergjigje]}>
              {hapur ? 'PËRGJIGJJA' : 'PYETJA'}
            </Text>
            <Text style={[stilet.kartaTekst, hapur && stilet.kartaTekstPergjigje]}>
              {hapur ? kartela?.pergjigja : kartela?.pyetja}
            </Text>
          </Pressable>

          {hapur ? (
            <View style={stilet.rreshti}>
              <Pressable style={[stilet.vendim, stilet.vendimJo]} onPress={() => pergjigju(false)}>
                <Text style={stilet.butoniTekst}>{"S'e dija"}</Text>
              </Pressable>
              <Pressable style={[stilet.vendim, stilet.vendimPo]} onPress={() => pergjigju(true)}>
                <Text style={stilet.butoniTekst}>E dija</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={stilet.udhezim}>Prek kartelën për të parë përgjigjen</Text>
          )}
        </>
      )}
    </View>
  );
}

const stilet = StyleSheet.create({
  faqja: { flex: 1, paddingTop: 64, paddingHorizontal: 20, paddingBottom: 32, backgroundColor: '#f6f7f9' },
  mbrapa: { fontSize: 16, color: '#1f3a6e', marginBottom: 8 },
  titulli: { fontSize: 24, fontWeight: '800', color: '#1f3a6e', marginBottom: 12 },
  progresi: { fontSize: 14, color: '#666', marginBottom: 6 },
  shiriti: { height: 6, backgroundColor: '#e4e7ec', borderRadius: 3, marginBottom: 16, overflow: 'hidden' },
  shiritiPlot: { height: 6, backgroundColor: '#1f3a6e' },
  karta: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#1f3a6e',
    padding: 24,
    justifyContent: 'center',
  },
  kartaPergjigje: { backgroundColor: '#1f3a6e' },
  etiketa: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5, color: '#1f3a6e', marginBottom: 12 },
  etiketaPergjigje: { color: '#cbd5f0' },
  kartaTekst: { fontSize: 22, fontWeight: '700', color: '#111' },
  kartaTekstPergjigje: { fontSize: 18, fontWeight: '500', color: '#fff', lineHeight: 26 },
  udhezim: { textAlign: 'center', color: '#888', marginTop: 16, fontSize: 14 },
  rreshti: { flexDirection: 'row', gap: 12, marginTop: 16 },
  vendim: { flex: 1, borderRadius: 12, padding: 16, alignItems: 'center' },
  vendimJo: { backgroundColor: '#b42318' },
  vendimPo: { backgroundColor: '#1a7f4b' },
  butoniTekst: { color: '#fff', fontSize: 16, fontWeight: '700' },
  fundi: { flex: 1, justifyContent: 'center' },
  fundiTitulli: { fontSize: 32, fontWeight: '800', color: '#1f3a6e', textAlign: 'center' },
  fundiTekst: { fontSize: 18, textAlign: 'center', marginTop: 8, marginBottom: 32, color: '#333' },
  butoniKryesor: { backgroundColor: '#1f3a6e', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 12 },
  butoniDyte: { borderWidth: 1, borderColor: '#1f3a6e', borderRadius: 12, padding: 16, alignItems: 'center' },
  butoniDyteTekst: { color: '#1f3a6e', fontSize: 16, fontWeight: '700' },
  bosh: { color: '#666', marginTop: 40, textAlign: 'center' },
  gabim: { color: '#b42318', marginTop: 40 },
});
