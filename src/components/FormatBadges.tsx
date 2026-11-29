import { StyleSheet, Text, View } from 'react-native';

import type { PhysicalRelease } from '../releases';
import { colors, fonts } from '../theme';

/** DVD / Blu-ray / 4K tags, with a note when the formats come from releases abroad. */
export function FormatBadges({ release }: { release: PhysicalRelease }) {
  if (!release.formats.length) return <Text style={styles.note}>Format non précisé</Text>;
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {release.formats.map((f) => (
          <View key={f} style={[styles.badge, f === '4K' && styles.uhd]}>
            <Text style={[styles.label, f === '4K' && styles.uhdLabel]}>{f}</Text>
          </View>
        ))}
      </View>
      {release.formatsFromAbroad && <Text style={styles.note}>Formats annoncés hors de France</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { backgroundColor: colors.deep, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  // Iridescent, like the foil on 4K UHD cases.
  uhd: {
    backgroundColor: colors.white,
    backgroundImage: 'linear-gradient(100deg, #FF9A8B 0%, #FFD23F 30%, #7CF2C9 55%, #8EC5FF 78%, #D6A4FF 100%)',
  },
  label: { fontFamily: fonts.medium, fontSize: 12, color: colors.white },
  uhdLabel: { fontFamily: fonts.display, fontSize: 11, color: colors.ink },
  note: { fontFamily: fonts.body, fontSize: 13, color: colors.haze },
});
