import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { hyr, krijoLlogari } from '../lib/hyrja';

// Temat janë shembuj: përshtatni me ato që ka aplikacioni.
const TEMAT = ['5V-të e Big Data', 'Hadoop & HDFS', 'MapReduce', 'Apache Spark', 'NoSQL', 'Data Streaming'];

const HAPAT = [
  { titulli: 'Krijo llogarinë', teksti: 'Regjistrohu me email dhe fjalëkalim.' },
  { titulli: 'Zgjidh quizin', teksti: 'Përgjigju pyetjeve nga lënda Big Data.' },
  { titulli: 'Përsërit', teksti: 'Kthehu te pyetjet që të kanë mbetur të paqarta.' },
];

const VECORITE = [
  { ikona: '🎯', titulli: 'Quize për Big Data', teksti: 'Ushtro konceptet kryesore të lëndës.' },
  { ikona: '💡', titulli: 'Pyetje të ndryshme', teksti: 'Testo njohuritë dhe zbulo ku ke nevojë për më shumë punë.' },
  { ikona: '🚀', titulli: 'Mëso me ritmin tënd', teksti: 'Pak nga pak, kurdo që të kesh kohë.' },
];

const PERGJIGJET = ['HDFS', 'YARN', 'MapReduce'];
const E_SAKTA = 'HDFS';

type Menyra = 'hyr' | 'regjistrohu';

export default function Hyrja() {
  const [shfaqFormen, setShfaqFormen] = useState(false);
  const [menyra, setMenyra] = useState<Menyra>('hyr');
  const [email, setEmail] = useState('');
  const [fjalekalimi, setFjalekalimi] = useState('');
  const [shfaqFjalekalimin, setShfaqFjalekalimin] = useState(false);
  const [fusaAktive, setFusaAktive] = useState<'email' | 'fjalekalimi' | null>(null);
  const [gabimi, setGabimi] = useState('');
  const [dukePunuar, setDukePunuar] = useState(false);
  const [zgjedhja, setZgjedhja] = useState<string | null>(null);

  const hyrjaAnimuar = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(hyrjaAnimuar, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, [hyrjaAnimuar]);

  // Butoni "back" i Android-it e kthen nga forma te landing page.
  useEffect(() => {
    if (!shfaqFormen) return;
    const abonimi = BackHandler.addEventListener('hardwareBackPress', () => {
      setShfaqFormen(false);
      return true;
    });
    return () => abonimi.remove();
  }, [shfaqFormen]);

  function hapFormen(m: Menyra) {
    nderroMenyren(m);
    setShfaqFormen(true);
  }

  function nderroMenyren(e: Menyra) {
    setMenyra(e);
    setGabimi('');
  }

  async function dergo() {
    if (dukePunuar) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setGabimi('Shkruaj një email të vlefshëm.');
      return;
    }
    if (fjalekalimi.length < 6) {
      setGabimi('Fjalëkalimi duhet të ketë të paktën 6 karaktere.');
      return;
    }
    setGabimi('');
    setDukePunuar(true);
    try {
      const veprimi = menyra === 'hyr' ? hyr : krijoLlogari;
      await veprimi(email.trim(), fjalekalimi);
    } catch (e) {
      setGabimi(e instanceof Error ? e.message : 'Diçka shkoi keq. Provo përsëri.');
    } finally {
      setDukePunuar(false);
    }
  }

  return (
    <KeyboardAvoidingView style={stilet.faqja} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" />
      <View style={stilet.drita1} />
      <View style={stilet.drita2} />

      <ScrollView
        key={shfaqFormen ? 'forma' : 'landing'}
        contentContainerStyle={stilet.permbajtja}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: hyrjaAnimuar,
            transform: [
              { translateY: hyrjaAnimuar.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
            ],
          }}
        >
          {/* Koka */}
          <View style={stilet.koka}>
            <View style={stilet.marka}>
              <View style={stilet.logo}>
                <Text style={stilet.logoTekst}>L</Text>
              </View>
              <Text style={stilet.emri}>
                Learn<Text style={stilet.ari}>Up</Text>
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              style={stilet.butoniKoka}
              onPress={() => (shfaqFormen ? setShfaqFormen(false) : hapFormen('hyr'))}
              disabled={dukePunuar}
            >
              <Text style={stilet.butoniKokaTekst}>{shfaqFormen ? '← Kthehu' : 'Hyr'}</Text>
            </Pressable>
          </View>

          {!shfaqFormen && (
          <>
          {/* Prezantimi */}
          <Text style={stilet.titulli}>
            Zotëroje Big Data.{'\n'}
            <Text style={stilet.ari}>Quiz pas quizi.</Text>
          </Text>
          <Text style={stilet.pershkrimi}>
            LearnUp i ndihmon studentët të mësojnë lëndën Big Data përmes quizeve dhe pyetjeve të ndryshme.
          </Text>

          <Pressable accessibilityRole="button" style={stilet.butoni} onPress={() => hapFormen('regjistrohu')}>
            <Text style={stilet.butoniTekst}>Fillo tani  →</Text>
          </Pressable>

          {/* Shembull quizi */}
          <View style={stilet.quizi}>
            <Text style={stilet.etiketa}>PROVOJE TANI · BIG DATA</Text>
            <Text style={stilet.pyetja}>Cili komponent i Hadoop-it ruan të dhënat?</Text>
            <View style={stilet.pergjigjet}>
              {PERGJIGJET.map((p) => {
                const zgjedhur = zgjedhja === p;
                const sakte = zgjedhja !== null && p === E_SAKTA;
                return (
                  <Pressable
                    key={p}
                    accessibilityRole="button"
                    onPress={() => setZgjedhja(p)}
                    style={[stilet.pergjigja, zgjedhur && stilet.pergjigjaGabim, sakte && stilet.pergjigjaSakte]}
                  >
                    <Text style={stilet.pergjigjaTekst}>{p}</Text>
                  </Pressable>
                );
              })}
            </View>
            {zgjedhja !== null && (
              <Text style={stilet.rezultati}>
                {zgjedhja === E_SAKTA ? '🎉 Saktë! Vazhdo kështu.' : 'Jo tamam. Përgjigjja e saktë është HDFS.'}
              </Text>
            )}
          </View>

          {/* Temat */}
          <Text style={stilet.seksioni}>Çfarë do të mësosh</Text>
          <View style={stilet.temat}>
            {TEMAT.map((t) => (
              <View key={t} style={stilet.tema}>
                <Text style={stilet.temaTekst}>{t}</Text>
              </View>
            ))}
          </View>

          {/* Veçoritë */}
          <Text style={stilet.seksioni}>Pse LearnUp?</Text>
          {VECORITE.map((v) => (
            <View key={v.titulli} style={stilet.vecoria}>
              <View style={stilet.vecoriaIkona}>
                <Text style={{ fontSize: 22 }}>{v.ikona}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={stilet.vecoriaTitulli}>{v.titulli}</Text>
                <Text style={stilet.vecoriaTekst}>{v.teksti}</Text>
              </View>
            </View>
          ))}

          {/* Si funksionon */}
          <Text style={stilet.seksioni}>Si funksionon</Text>
          {HAPAT.map((h, i) => (
            <View key={h.titulli} style={stilet.vecoria}>
              <View style={stilet.vecoriaIkona}>
                <Text style={stilet.numri}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={stilet.vecoriaTitulli}>{h.titulli}</Text>
                <Text style={stilet.vecoriaTekst}>{h.teksti}</Text>
              </View>
            </View>
          ))}

          {/* Thirrja e fundit */}
          <View style={stilet.fundi}>
            <Text style={stilet.fundiTitulli}>Gati për Big Data?</Text>
            <Pressable accessibilityRole="button" style={stilet.butoni} onPress={() => hapFormen('regjistrohu')}>
              <Text style={stilet.butoniTekst}>Krijo llogari  →</Text>
            </Pressable>
          </View>
          </>
          )}

          {/* Forma */}
          {shfaqFormen && (
          <View style={stilet.karta}>
            <Text style={stilet.kartaTitulli}>
              {menyra === 'hyr' ? 'Mirë se u ktheve 👋' : 'Fillo udhëtimin tënd'}
            </Text>

            <View style={stilet.skedat}>
              {(['hyr', 'regjistrohu'] as const).map((m) => (
                <Pressable
                  key={m}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: menyra === m }}
                  disabled={dukePunuar}
                  onPress={() => nderroMenyren(m)}
                  style={[stilet.skeda, menyra === m && stilet.skedaAktive]}
                >
                  <Text style={[stilet.skedaTekst, menyra === m && stilet.skedaTekstAktiv]}>
                    {m === 'hyr' ? 'Hyr' : 'Krijo llogari'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={stilet.label}>Email</Text>
            <TextInput
              style={[stilet.fusha, fusaAktive === 'email' && stilet.fushaAktive]}
              placeholder="emri@shembull.com"
              placeholderTextColor="#98a2b3"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFusaAktive('email')}
              onBlur={() => setFusaAktive(null)}
            />

            <Text style={stilet.label}>Fjalëkalimi</Text>
            <View style={[stilet.fusha, stilet.rreshti, fusaAktive === 'fjalekalimi' && stilet.fushaAktive]}>
              <TextInput
                style={stilet.fushaBrenda}
                placeholder="Të paktën 6 karaktere"
                placeholderTextColor="#98a2b3"
                secureTextEntry={!shfaqFjalekalimin}
                autoCapitalize="none"
                autoCorrect={false}
                value={fjalekalimi}
                onChangeText={setFjalekalimi}
                onFocus={() => setFusaAktive('fjalekalimi')}
                onBlur={() => setFusaAktive(null)}
                onSubmitEditing={dergo}
                returnKeyType="go"
              />
              <Pressable hitSlop={12} onPress={() => setShfaqFjalekalimin((v) => !v)}>
                <Text style={stilet.shfaq}>{shfaqFjalekalimin ? 'Fshih' : 'Shfaq'}</Text>
              </Pressable>
            </View>

            {gabimi !== '' && (
              <Text accessibilityLiveRegion="polite" style={stilet.gabimi}>
                {gabimi}
              </Text>
            )}

            <Pressable
              accessibilityRole="button"
              disabled={dukePunuar}
              onPress={dergo}
              style={({ pressed }) => [stilet.butoni, pressed && stilet.butoniShtypur]}
            >
              {dukePunuar ? (
                <ActivityIndicator color={NGJYRAT.sfondi} />
              ) : (
                <Text style={stilet.butoniTekst}>{menyra === 'hyr' ? 'Hyr  →' : 'Krijo llogari  →'}</Text>
              )}
            </Pressable>
          </View>
          )}
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const NGJYRAT = {
  sfondi: '#0b1430',
  karta: '#152247',
  kufiri: '#2a3a68',
  ari: '#f2c14e',
  bardhe: '#ffffff',
  zbehte: '#aab4d4',
};

const stilet = StyleSheet.create({
  faqja: { flex: 1, backgroundColor: NGJYRAT.sfondi, overflow: 'hidden' },
  permbajtja: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 16 : 64,
    paddingBottom: 48,
  },
  drita1: {
    position: 'absolute', top: -120, right: -100, width: 320, height: 320,
    borderRadius: 160, backgroundColor: '#3457d5', opacity: 0.25,
  },
  drita2: {
    position: 'absolute', top: 260, left: -160, width: 300, height: 300,
    borderRadius: 150, backgroundColor: NGJYRAT.ari, opacity: 0.08,
  },

  koka: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 },
  marka: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  butoniKoka: {
    paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99,
    borderWidth: 1, borderColor: NGJYRAT.kufiri,
  },
  butoniKokaTekst: { color: NGJYRAT.bardhe, fontWeight: '700' },
  numri: { fontSize: 20, fontWeight: '900', color: NGJYRAT.ari },
  fundi: {
    marginTop: 28, padding: 22, borderRadius: 22, backgroundColor: NGJYRAT.karta,
    borderWidth: 1, borderColor: NGJYRAT.ari,
  },
  fundiTitulli: { fontSize: 22, fontWeight: '800', color: NGJYRAT.bardhe, textAlign: 'center', marginBottom: 12 },
  logo: {
    width: 42, height: 42, borderRadius: 13, backgroundColor: NGJYRAT.ari,
    alignItems: 'center', justifyContent: 'center',
  },
  logoTekst: { fontSize: 24, fontWeight: '900', color: NGJYRAT.sfondi },
  emri: { fontSize: 22, fontWeight: '800', color: NGJYRAT.bardhe },
  ari: { color: NGJYRAT.ari },

  titulli: { fontSize: 38, lineHeight: 46, fontWeight: '900', color: NGJYRAT.bardhe, letterSpacing: -0.8 },
  pershkrimi: { fontSize: 16, lineHeight: 24, color: NGJYRAT.zbehte, marginTop: 14, marginBottom: 20 },

  quizi: {
    backgroundColor: NGJYRAT.karta, borderRadius: 22, padding: 20,
    borderWidth: 1, borderColor: NGJYRAT.kufiri, marginTop: 28,
  },
  etiketa: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, color: NGJYRAT.ari },
  pyetja: { fontSize: 22, fontWeight: '800', color: NGJYRAT.bardhe, marginTop: 8, marginBottom: 16 },
  pergjigjet: { flexDirection: 'row', gap: 10 },
  pergjigja: {
    flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 12,
    borderWidth: 1, borderColor: NGJYRAT.kufiri,
  },
  pergjigjaSakte: { backgroundColor: '#12805c', borderColor: '#32d3a0' },
  pergjigjaGabim: { backgroundColor: '#8f2d3b', borderColor: '#f97083' },
  pergjigjaTekst: { fontSize: 18, fontWeight: '700', color: NGJYRAT.bardhe },
  rezultati: { color: NGJYRAT.zbehte, marginTop: 14, textAlign: 'center' },

  seksioni: { fontSize: 20, fontWeight: '800', color: NGJYRAT.bardhe, marginTop: 34, marginBottom: 14 },
  temat: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tema: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 99,
    backgroundColor: NGJYRAT.karta, borderWidth: 1, borderColor: NGJYRAT.kufiri,
  },
  temaTekst: { color: NGJYRAT.bardhe, fontSize: 14, fontWeight: '600' },

  vecoria: { flexDirection: 'row', gap: 14, marginBottom: 16, alignItems: 'center' },
  vecoriaIkona: {
    width: 50, height: 50, borderRadius: 15, backgroundColor: NGJYRAT.karta,
    alignItems: 'center', justifyContent: 'center',
  },
  vecoriaTitulli: { fontSize: 16, fontWeight: '700', color: NGJYRAT.bardhe },
  vecoriaTekst: { fontSize: 14, lineHeight: 20, color: NGJYRAT.zbehte, marginTop: 2 },

  karta: {
    backgroundColor: NGJYRAT.bardhe, borderRadius: 26, padding: 22, marginTop: 28,
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 24, shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  kartaTitulli: { fontSize: 22, fontWeight: '800', color: NGJYRAT.sfondi, marginBottom: 16 },
  skedat: { flexDirection: 'row', backgroundColor: '#eef0f6', borderRadius: 12, padding: 4, marginBottom: 18 },
  skeda: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 9 },
  skedaAktive: { backgroundColor: NGJYRAT.bardhe },
  skedaTekst: { fontWeight: '700', color: '#667085' },
  skedaTekstAktiv: { color: NGJYRAT.sfondi },
  label: { fontSize: 13, fontWeight: '700', color: '#344054', marginBottom: 6 },
  fusha: {
    backgroundColor: '#f9fafb', borderWidth: 1.5, borderColor: '#e4e7ec', borderRadius: 12,
    paddingHorizontal: 14, height: 52, fontSize: 16, color: NGJYRAT.sfondi, marginBottom: 14,
  },
  fushaAktive: { borderColor: '#3457d5', backgroundColor: NGJYRAT.bardhe },
  rreshti: { flexDirection: 'row', alignItems: 'center' },
  fushaBrenda: { flex: 1, height: '100%', fontSize: 16, color: NGJYRAT.sfondi },
  shfaq: { fontWeight: '700', color: '#3457d5', marginLeft: 10 },
  gabimi: { color: '#b42318', backgroundColor: '#fef3f2', padding: 10, borderRadius: 8, marginBottom: 8 },
  butoni: {
    backgroundColor: NGJYRAT.ari, borderRadius: 14, height: 54,
    alignItems: 'center', justifyContent: 'center', marginTop: 4,
  },
  butoniShtypur: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  butoniTekst: { color: NGJYRAT.sfondi, fontSize: 17, fontWeight: '800' },
});