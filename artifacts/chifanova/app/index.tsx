import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

import Logo from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function SplashRoute() {
  const colors = useColors();
  const router = useRouter();
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const fade = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(lift, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, lift]);

  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(() => {
      if (user) router.replace("/(tabs)");
      else router.replace("/(auth)/login");
    }, 1800);
    return () => clearTimeout(timer);
  }, [loading, user, router]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Animated.View
        style={{ opacity: fade, transform: [{ translateY: lift }] }}
      >
        <Logo size={140} showWordmark tagline={t("tagline")} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
