import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../../theme';

export default function Library() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Ta vidéothèque arrive bientôt.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.body, color: colors.muted },
});
