import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { TrailerCard } from '../../components/TrailerCard';
import { LISTS, type ListKey, type Movie, useLibrary } from '../../library';
import { colors, fonts } from '../../theme';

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
      ListEmptyComponent={<Text style={styles.empty}>Ajoute des films pour voir leurs bandes-annonces ici.</Text>}
      renderItem={({ item }) => <TrailerCard movie={item} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 28, maxWidth: 800, width: '100%', alignSelf: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filter: { borderWidth: 2, borderColor: colors.ink, paddingHorizontal: 12, paddingVertical: 6 },
  filterOn: { backgroundColor: colors.ink },
  filterText: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink },
  filterTextOn: { color: colors.mustard },
  empty: { fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 40 },
});
