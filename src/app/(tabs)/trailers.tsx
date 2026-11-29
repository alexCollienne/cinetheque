import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { TrailerCard } from '../../components/TrailerCard';
import { LISTS, type ListKey, type Movie, useLibrary } from '../../library';
import { colors, fonts, radius } from '../../theme';

type Filter = ListKey | 'all';

function uniqueMovies(groups: Movie[][]) {
  const seen = new Set<number>();
  return groups.flat().filter((m) => !seen.has(m.id) && seen.add(m.id));
}

export default function Trailers() {
  const { lists } = useLibrary();
  const [filter, setFilter] = useState<Filter>('all');
  const movies = filter === 'all' ? uniqueMovies(Object.values(lists)) : lists[filter];
  const filters: [Filter, string][] = [['all', 'Tous'], ...(Object.keys(LISTS) as ListKey[]).map((k) => [k, LISTS[k].label] as [Filter, string])];

  return (
    <FlatList
      data={movies}
      keyExtractor={(m) => String(m.id)}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.filters}>
          {filters.map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => setFilter(key)}
              role="radio"
              aria-checked={filter === key}
              style={[styles.filter, filter === key && styles.filterOn]}
            >
              <Text style={[styles.filterText, filter === key && styles.filterTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>Les bandes-annonces des films de tes listes apparaîtront ici.</Text>}
      renderItem={({ item }) => <TrailerCard movie={item} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 4, gap: 32, maxWidth: 760, width: '100%', alignSelf: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filter: { borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9, backgroundColor: colors.deep },
  filterOn: { backgroundColor: colors.popcorn },
  filterText: { fontFamily: fonts.medium, fontSize: 14, color: colors.white },
  filterTextOn: { color: colors.ink },
  empty: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.haze, marginTop: 24 },
});
