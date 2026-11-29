import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { LISTS, type ListKey, useLibrary } from '../library';
import { colors, fonts } from '../theme';
import { Button } from './Button';
import { Poster } from './Poster';

const GAP = 12;
const MAX_WIDTH = 1100;

export function MovieGrid({ list }: { list: ListKey }) {
  const { lists } = useLibrary();
  const { width } = useWindowDimensions();
  const columns = Math.max(2, Math.floor(Math.min(width, MAX_WIDTH) / 125));
  const cardWidth = (Math.min(width, MAX_WIDTH) - GAP * (columns + 1)) / columns;
  const movies = lists[list];

  if (!movies.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>{LISTS[list].empty}</Text>
        <Text style={styles.emptyText}>Scanne le code-barres d'un boîtier ou cherche un titre pour l'ajouter.</Text>
        <View style={styles.emptyActions}>
          <Link href="/scan" asChild>
            <Button label="Scanner un boîtier" primary />
          </Link>
          <Link href="/search" asChild>
            <Button label="Chercher un titre" />
          </Link>
        </View>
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
  content: { padding: GAP, paddingHorizontal: 16, paddingTop: 4, gap: GAP + 8, maxWidth: MAX_WIDTH, width: '100%' },
  count: { fontFamily: fonts.medium, fontSize: 14, color: colors.haze },
  title: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 17, color: colors.white, marginTop: 8 },
  year: { fontFamily: fonts.body, fontSize: 12, color: colors.haze },
  empty: { flex: 1, justifyContent: 'center', padding: 24, gap: 12, maxWidth: 480, width: '100%', alignSelf: 'center' },
  emptyTitle: { fontFamily: fonts.display, fontSize: 22, lineHeight: 30, color: colors.white },
  emptyText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.haze },
  emptyActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
});
