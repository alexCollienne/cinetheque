import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { LISTS, type ListKey, useLibrary } from '../library';
import { colors, fonts } from '../theme';
import { Poster } from './Poster';

const GAP = 14;

export function MovieGrid({ list }: { list: ListKey }) {
  const { lists } = useLibrary();
  const { width } = useWindowDimensions();
  const columns = Math.max(2, Math.floor(width / 170));
  const cardWidth = (Math.min(width, 1100) - GAP * (columns + 1)) / columns;
  const movies = lists[list];

  if (!movies.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Bobine vide</Text>
        <Text style={styles.emptyText}>{LISTS[list].empty}</Text>
      </View>
    );
  }

  return (
    <FlatList
      key={columns}
      data={movies}
      numColumns={columns}
      keyExtractor={(m) => String(m.id)}
      contentContainerStyle={styles.content}
      columnWrapperStyle={{ gap: GAP }}
      ListHeaderComponent={<Text style={styles.count}>{movies.length} film{movies.length > 1 ? 's' : ''}</Text>}
      renderItem={({ item }) => (
        <Link href={`/movie/${item.id}`} asChild>
          <Pressable style={{ width: cardWidth }} accessibilityLabel={item.title}>
            <Poster path={item.poster} title={item.title} width={cardWidth} />
            <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
            {item.year && <Text style={styles.year}>{item.year}</Text>}
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: GAP, gap: GAP + 6, maxWidth: 1100, width: '100%', alignSelf: 'center' },
  count: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink, marginTop: 8 },
  year: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyTitle: { fontFamily: fonts.title, fontSize: 44, color: colors.red },
  emptyText: { fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: 'center' },
});
