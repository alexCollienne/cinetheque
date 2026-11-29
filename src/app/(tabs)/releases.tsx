import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import { FormatBadges } from '../../components/FormatBadges';
import { ListToggles } from '../../components/ListToggles';
import { Poster } from '../../components/Poster';
import { formatDay, isoDay } from '../../releases';
import { colors, fonts } from '../../theme';
import { getUpcomingReleases, type UpcomingRelease } from '../../tmdb';

const WINDOW_DAYS = 90;

function byDay(releases: UpcomingRelease[]) {
  const days = new Map<string, UpcomingRelease[]>();
  for (const r of releases) days.set(r.date, [...(days.get(r.date) ?? []), r]);
  return [...days].map(([date, data]) => ({ date, data }));
}

export default function Releases() {
  const [releases, setReleases] = useState<UpcomingRelease[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const today = new Date();
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + WINDOW_DAYS);
    getUpcomingReleases(isoDay(today), isoDay(end)).then(setReleases, () => setError(true));
  }, []);

  if (error) return <Text style={styles.message}>Le calendrier n'a pas pu être chargé. Vérifie ta connexion puis rouvre l'onglet.</Text>;
  if (!releases) return <ActivityIndicator style={styles.message} color={colors.popcorn} />;

  return (
    <SectionList
      sections={byDay(releases)}
      keyExtractor={(r) => `${r.movie.id}-${r.date}`}
      contentContainerStyle={styles.content}
      stickySectionHeadersEnabled
      ListHeaderComponent={<Text style={styles.intro}>Sorties DVD, Blu-ray et 4K prévues en France sur les 3 prochains mois.</Text>}
      ListEmptyComponent={<Text style={styles.intro}>Aucune sortie annoncée pour le moment.</Text>}
      renderSectionHeader={({ section }) => (
        <Text style={styles.day} role="heading">{formatDay(section.date)}</Text>
      )}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Link href={`/movie/${item.movie.id}`} asChild>
            <Pressable style={styles.rowMain} accessibilityLabel={item.movie.title}>
              <Poster path={item.movie.poster} title={item.movie.title} width={56} />
              <View style={styles.rowText}>
                <Text style={styles.title} numberOfLines={2}>{item.movie.title}</Text>
                <FormatBadges release={item} />
              </View>
            </Pressable>
          </Link>
          <ListToggles movie={item.movie} compact />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 32, maxWidth: 760, width: '100%', alignSelf: 'center' },
  intro: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.haze, marginBottom: 8 },
  day: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.white,
    backgroundColor: colors.blue,
    paddingTop: 20,
    paddingBottom: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  rowText: { flex: 1, gap: 6 },
  title: { fontFamily: fonts.medium, fontSize: 16, color: colors.white },
  message: { margin: 32, fontFamily: fonts.body, fontSize: 16, color: colors.haze, textAlign: 'center' },
});
