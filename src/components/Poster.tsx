import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '../theme';
import { imageUrl } from '../tmdb';

export function Poster({ path, title, width }: { path: string | null; title: string; width: number }) {
  const style = [styles.poster, { width, height: width * 1.5 }];
  if (!path) {
    return (
      <View style={[style, styles.placeholder]}>
        <Text style={[styles.placeholderText, { fontSize: Math.max(10, width / 10) }]} numberOfLines={4}>
          {title}
        </Text>
      </View>
    );
  }
  return <Image source={imageUrl(path)} style={style} contentFit="cover" transition={150} accessibilityLabel={title} />;
}

const styles = StyleSheet.create({
  poster: { borderRadius: radius.poster, backgroundColor: colors.deep, overflow: 'hidden' },
  placeholder: { alignItems: 'center', justifyContent: 'center', padding: 8 },
  placeholderText: { fontFamily: fonts.display, color: colors.haze, textAlign: 'center' },
});
