import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  size?: number;
  showWordmark?: boolean;
  tagline?: string;
};

export function Logo({ size = 96, showWordmark = false, tagline }: Props) {
  const colors = useColors();
  return (
    <View style={styles.wrap}>
      <Image
        source={require("../assets/images/logo.png")}
        style={{ width: size, height: size }}
        contentFit="contain"
        transition={200}
      />
      {showWordmark ? (
        <View style={styles.text}>
          <Text style={[styles.wordmark, { color: colors.primary }]}>
            ChifaNova
          </Text>
          {tagline ? (
            <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
              {tagline}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", gap: 8 },
  text: { alignItems: "center", gap: 4 },
  wordmark: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: -0.5,
  },
  tagline: { fontFamily: "Inter_500Medium", fontSize: 13 },
});

export default Logo;
