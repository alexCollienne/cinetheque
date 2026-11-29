import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';

import { cleanTitle, lookupBarcode } from '../barcode';
import { Button } from '../components/Button';
import { colors, fonts, radius } from '../theme';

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
          <Button label="Autoriser la caméra" primary onPress={requestPermission} />
        )}
        {busy && <ActivityIndicator size="large" color={colors.popcorn} style={StyleSheet.absoluteFill} />}
        {permission?.granted && <View pointerEvents="none" style={styles.frame} />}
      </View>

      <Text style={styles.help}>Vise le code-barres au dos du boîtier.</Text>
      <Text style={styles.label}>Pas de caméra ? Tape les chiffres du code-barres</Text>
      <View style={styles.row}>
        <TextInput
          value={code}
          onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
          keyboardType="number-pad"
          placeholder="3333297207367"
          placeholderTextColor={colors.haze}
          accessibilityLabel="Code-barres"
          style={styles.input}
          onSubmitEditing={() => code && resolve(code)}
        />
        <Button label="Chercher" primary disabled={!code || busy} onPress={() => resolve(code)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' },
  viewfinder: {
    aspectRatio: 4 / 3,
    backgroundColor: colors.deep,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  frame: {
    position: 'absolute',
    left: '14%',
    right: '14%',
    top: '32%',
    bottom: '32%',
    borderWidth: 3,
    borderColor: colors.popcorn,
    borderRadius: 12,
  },
  help: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.haze },
  label: { fontFamily: fonts.medium, fontSize: 15, color: colors.white, marginTop: 12 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: colors.deep,
    borderRadius: radius.field,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.white,
    outlineColor: colors.popcorn,
  },
});
