import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { SesioniProvider, useSesioni } from '../lib/sesioni';

const SFONDI = '#0b1430';
const ARI = '#f2c14e';

function Navigimi() {
  const { sesioni, dukeNgarkuar } = useSesioni();

  if (dukeNgarkuar) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: SFONDI }}>
        <ActivityIndicator size="large" color={ARI} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: SFONDI } }}>
      <Stack.Protected guard={!!sesioni}>
        <Stack.Screen name="index" />
        <Stack.Screen name="lenda/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={!sesioni}>
        <Stack.Screen name="hyrja" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SesioniProvider>
      <Navigimi />
    </SesioniProvider>
  );
}