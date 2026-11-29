import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LISTS, type ListKey, type Movie, useLibrary } from '../library';
import { colors, fonts, radius } from '../theme';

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
            <Feather name={on ? 'check' : ICONS[list]} size={16} color={on ? colors.ink : colors.white} />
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
    gap: 8,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.deep,
  },
  chipOn: { backgroundColor: colors.popcorn },
  compact: { width: 38, height: 38, paddingHorizontal: 0, paddingVertical: 0, justifyContent: 'center' },
  label: { fontFamily: fonts.medium, fontSize: 14, color: colors.white },
  labelOn: { color: colors.ink },
});
