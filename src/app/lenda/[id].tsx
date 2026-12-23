import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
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
      <StatusBar barStyle="light-content" />
      <View style={stilet.drita} />
      <Pressable style={stilet.butoniMbrapa} hitSlop={8} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <Text style={stilet.mbrapa}>‹ Lëndët</Text>
      </Pressable>
      <Text style={stilet.titulli}>{emriLendes}</Text>

      {dukeNgarkuar ? (
        <ActivityIndicator size="large" color={ARI} style={{ marginTop: 40 }} />
      ) : gabimi ? (
        <Text style={stilet.gabim}>Gabim: {gabimi}</Text>
      ) : pako.length === 0 ? (
        <Text style={stilet.bosh}>Nuk ka kartela për këtë lëndë ende.</Text>
      ) : mbaruar ? (
        <View style={stilet.fundi}>
          <Text style={stilet.trofeu}>🏆</Text>
          <Text style={stilet.fundiTitulli}>Mbarove!</Text>
          <Text style={stilet.fundiTekst}>
            {'E dije ' + (pako.length - nukIDija.length) + ' nga ' + pako.length + ' kartela.'}
          </Text>
          {nukIDija.length > 0 && (
            <Pressable style={stilet.butoniKryesor} onPress={() => nisPako(nukIDija)}>
              <Text style={stilet.butoniKryesorTekst}>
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

const SFONDI = '#0b1430';
const KARTA = '#152247';
const KUFIRI = '#2a3a68';
const ARI = '#f2c14e';
const BARDHE = '#ffffff';
const ZBEHTE = '#aab4d4';

const stilet = StyleSheet.create({
  faqja: {
    flex: 1,
    width: '100%',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 16 : 64,
    paddingHorizontal: 22,
    paddingBottom: 32,
    backgroundColor: SFONDI,
    overflow: 'hidden',
  },
  drita: {
    position: 'absolute', top: -120, right: -100, width: 320, height: 320,
    borderRadius: 160, backgroundColor: '#3457d5', opacity: 0.25,
  },
  butoniMbrapa: {
    alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99,
    borderWidth: 1, borderColor: KUFIRI, marginBottom: 20,
  },
  mbrapa: { fontSize: 15, fontWeight: '700', color: BARDHE },
  titulli: { fontSize: 32, fontWeight: '900', color: BARDHE, letterSpacing: -0.6, marginBottom: 16 },
  progresi: { fontSize: 14, fontWeight: '700', color: ZBEHTE, marginBottom: 8 },
  shiriti: { height: 8, backgroundColor: KARTA, borderRadius: 4, marginBottom: 20, overflow: 'hidden' },
  shiritiPlot: { height: 8, backgroundColor: ARI, borderRadius: 4 },
  karta: {
    flex: 1,
    backgroundColor: BARDHE,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: BARDHE,
    padding: 26,
    justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 24, shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  kartaPergjigje: { backgroundColor: KARTA, borderColor: ARI },
  etiketa: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5, color: '#3457d5', marginBottom: 14 },
  etiketaPergjigje: { color: ARI },
  kartaTekst: { fontSize: 24, lineHeight: 32, fontWeight: '800', color: SFONDI },
  kartaTekstPergjigje: { fontSize: 18, fontWeight: '500', color: BARDHE, lineHeight: 27 },
  udhezim: { textAlign: 'center', color: ZBEHTE, marginTop: 18, fontSize: 14 },
  rreshti: { flexDirection: 'row', gap: 12, marginTop: 16 },
  vendim: { flex: 1, borderRadius: 14, height: 54, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  vendimJo: { backgroundColor: '#8f2d3b', borderColor: '#f97083' },
  vendimPo: { backgroundColor: '#12805c', borderColor: '#32d3a0' },
  butoniTekst: { color: BARDHE, fontSize: 16, fontWeight: '800' },
  fundi: { flex: 1, justifyContent: 'center' },
  trofeu: { fontSize: 56, textAlign: 'center', marginBottom: 12 },
  fundiTitulli: { fontSize: 36, fontWeight: '900', color: ARI, textAlign: 'center' },
  fundiTekst: { fontSize: 18, textAlign: 'center', marginTop: 10, marginBottom: 32, color: ZBEHTE },
  butoniKryesor: { backgroundColor: ARI, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 12 },
  butoniKryesorTekst: { color: SFONDI, fontSize: 16, fontWeight: '800' },
  butoniDyte: { borderWidth: 1, borderColor: KUFIRI, borderRadius: 14, padding: 16, alignItems: 'center' },
  butoniDyteTekst: { color: BARDHE, fontSize: 16, fontWeight: '700' },
  bosh: { color: ZBEHTE, marginTop: 40, textAlign: 'center' },
  gabim: { color: '#b42318', backgroundColor: '#fef3f2', padding: 12, borderRadius: 10, marginTop: 40 },
});