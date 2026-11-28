import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ListToggles } from '../components/ListToggles';
import { Poster } from '../components/Poster';
import type { Movie } from '../library';
import { colors, fonts } from '../theme';
import { searchMovies } from '../tmdb';

export default function SearchScreen() {
  const params = useLocalSearchParams<{ q?: string; hint?: string }>();
  const [query, setQuery] = useState(params.q ?? '');
  const [results, setResults] = useState<Movie[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (!q) return setResults([]);
    const timer = setTimeout(() => {
      searchMovies(q).then(
        (r) => (setResults(r), setError(false)),
        () => setError(true),
      );
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <View style={styles.container}>
      {params.hint && <Text style={styles.hint}>{params.hint}</Text>}
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Titre du film…"
        placeholderTextColor={colors.muted}
        autoFocus
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Rechercher un film"
        style={styles.input}
      />
      {error && <Text style={styles.hint}>Recherche impossible, vérifie ta connexion.</Text>}
      <FlatList
        data={results}
        keyExtractor={(m) => String(m.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListEmptyComponent={query.trim() && !error ? <Text style={styles.hint}>Aucun résultat.</Text> : undefined}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Link href={`/movie/${item.id}`} asChild>
              <Pressable style={styles.rowMain} accessibilityLabel={item.title}>
                <Poster path={item.poster} title={item.title} width={56} />
                <View style={styles.rowText}>
                  <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                  {item.year && <Text style={styles.year}>{item.year}</Text>}
                </View>
              </Pressable>
            </Link>
            <ListToggles movie={item} compact />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, maxWidth: 800, width: '100%', alignSelf: 'center' },
  input: {
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  list: { gap: 12, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: '#D9CFBF', paddingBottom: 12 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  year: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  hint: { fontFamily: fonts.body, fontSize: 14, color: colors.muted },
});
