import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LISTS, type ListKey, type Movie, useLibrary } from '../library';
import { colors, fonts } from '../theme';

const ICONS = { collection: 'film', watchlist: 'eye', wishlist: 'heart' } as const;

export function ListToggles({ movie, compact }: { movie: Movie; compact?: boolean }) {
  const { has, toggle } = useLibrary();
  return (
    <View style={styles.row}>
      {(Object.keys(LISTS) as ListKey[]).map((list) => {
        const on = has(list, movie.id);
        return (
          <Pressable
            key={list}
            onPress={() => toggle(list, movie)}
            role="switch"
            aria-checked={on}
            accessibilityLabel={`${LISTS[list].label} : ${movie.title}`}
            style={[styles.chip, on && styles.chipOn, compact && styles.compact]}
          >
            <Feather name={on ? 'check' : ICONS[list]} size={compact ? 14 : 16} color={on ? colors.paper : colors.ink} />
            {!compact && <Text style={[styles.label, on && styles.labelOn]}>{LISTS[list].action}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: colors.ink,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.red, borderColor: colors.red },
  compact: { paddingHorizontal: 8, paddingVertical: 6 },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink },
  labelOn: { color: colors.paper },
});
