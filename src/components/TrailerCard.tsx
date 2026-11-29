import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Movie } from '../library';
import { colors, fonts, radius } from '../theme';
import { getTrailer } from '../tmdb';
import { Trailer } from './Trailer';
import { thumbnailUrl } from './trailerUrl';

/** Native: thumbnail that turns into an autoplaying player on tap. Web: the player itself (see Trailer.web). */
export function TrailerCard({ movie, videoKey, showTitle = true }: { movie: Movie; videoKey?: string | null; showTitle?: boolean }) {
  const [key, setKey] = useState<string | null | undefined>(videoKey);
  const [playing, setPlaying] = useState(Platform.OS === 'web');

  useEffect(() => {
    if (videoKey === undefined) getTrailer(movie.id).then(setKey, () => setKey(null));
  }, [movie.id, videoKey]);

  return (
    <View style={styles.card}>
      {showTitle && (
        <Link href={`/movie/${movie.id}`} style={styles.title}>
          {movie.title}
          {movie.year ? <Text style={styles.year}>  {movie.year}</Text> : null}
        </Link>
      )}
      {key === null && <Text style={styles.none}>TMDB ne propose pas de bande-annonce pour ce film.</Text>}
      {key && playing && <Trailer videoKey={key} title={movie.title} />}
      {key && !playing && (
        <Pressable onPress={() => setPlaying(true)} accessibilityLabel={`Lire la bande-annonce : ${movie.title}`}>
          <Image source={thumbnailUrl(key)} style={styles.thumb} contentFit="cover" />
          <View style={styles.play}>
            <Feather name="play" size={26} color={colors.ink} />
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  title: { fontFamily: fonts.display, fontSize: 16, lineHeight: 22, color: colors.white },
  year: { fontFamily: fonts.body, fontSize: 14, color: colors.haze },
  none: { fontFamily: fonts.body, fontSize: 15, color: colors.haze },
  thumb: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.poster, backgroundColor: colors.deep },
  play: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    marginTop: -30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.popcorn,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
});
