import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';
import { imageUrl } from '../tmdb';

export function Poster({ path, title, width }: { path: string | null; title: string; width: number }) {
  const style = [styles.poster, { width, height: width * 1.5 }];
  if (!path) {
    return (
      <View style={[style, styles.placeholder]}>
        <Text style={styles.placeholderText} numberOfLines={3}>{title}</Text>
      </View>
    );
  }
  return <Image source={imageUrl(path)} style={style} contentFit="cover" transition={150} accessibilityLabel={title} />;
}

const styles = StyleSheet.create({
  poster: { borderWidth: 2, borderColor: colors.ink, backgroundColor: colors.ink },
  placeholder: { backgroundColor: colors.mustard, alignItems: 'center', justifyContent: 'center', padding: 8 },
  placeholderText: { fontFamily: fonts.title, fontSize: 22, color: colors.ink, textAlign: 'center' },
});
