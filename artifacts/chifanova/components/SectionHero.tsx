import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ImageBackground, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  title: string;
  subtitle?: string;
  icon?: keyof typeof Feather.glyphMap;
  source: ReturnType<typeof require>;
  height?: number;
};

export default function SectionHero({
  title,
  subtitle,
  icon,
  source,
  height = 160,
}: Props) {
  const colors = useColors();
  return (
    <View
      style={{
        borderRadius: colors.radius + 4,
        overflow: "hidden",
        height,
      }}
    >
      <ImageBackground
        source={source}
        style={{ flex: 1, justifyContent: "flex-end" }}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["transparent", "rgba(8,40,42,0.85)"]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.content}>
          {icon ? (
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                backgroundColor: "rgba(255,255,255,0.18)",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 8,
              }}
            >
              <Feather name={icon} size={18} color="#fff" />
            </View>
          ) : null}
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18 },
  title: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 2,
  },
});
