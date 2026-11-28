import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { cleanTitle, lookupBarcode } from '../barcode';
import { colors, fonts } from '../theme';

const BARCODE_TYPES = ['ean13', 'ean8', 'upc_a', 'upc_e'] as const;

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const handled = useRef(false);

  async function resolve(barcode: string) {
    if (handled.current) return;
    handled.current = true;
    setBusy(true);
    const product = await lookupBarcode(barcode);
    const params = product
      ? { q: cleanTitle(product), hint: `Code ${barcode} : « ${product} »` }
      : { q: '', hint: `Code ${barcode} inconnu. Tape le titre du film.` };
    router.replace({ pathname: '/search', params });
  }

  const onScanned = ({ data }: BarcodeScanningResult) => resolve(data);

  return (
    <View style={styles.container}>
      <View style={styles.viewfinder}>
        {permission?.granted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: [...BARCODE_TYPES] }}
            onBarcodeScanned={busy ? undefined : onScanned}
          />
        ) : (
          <Pressable style={styles.button} onPress={requestPermission}>
            <Text style={styles.buttonText}>Autoriser la caméra</Text>
          </Pressable>
        )}
        {busy && <ActivityIndicator size="large" color={colors.mustard} style={StyleSheet.absoluteFill} />}
        <View pointerEvents="none" style={styles.frame} />
      </View>

      <Text style={styles.label}>Ou saisis le code-barres</Text>
      <View style={styles.row}>
        <TextInput
          value={code}
          onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
          keyboardType="number-pad"
          placeholder="3333297207367"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Code-barres"
          style={styles.input}
          onSubmitEditing={() => code && resolve(code)}
        />
        <Pressable style={styles.button} disabled={!code || busy} onPress={() => resolve(code)}>
          <Text style={styles.buttonText}>OK</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, maxWidth: 600, width: '100%', alignSelf: 'center' },
  viewfinder: {
    aspectRatio: 4 / 3,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  frame: { position: 'absolute', left: '12%', right: '12%', top: '30%', bottom: '30%', borderWidth: 3, borderColor: colors.red },
  label: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: 8 },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  button: { backgroundColor: colors.red, paddingHorizontal: 18, paddingVertical: 12, justifyContent: 'center' },
  buttonText: { fontFamily: fonts.bold, fontSize: 15, color: colors.paper },
});
