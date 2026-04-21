import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";

import Logo from "@/components/Logo";
import { Button, Input } from "@/components/UI";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState<string>("demo@chifanova.dz");
  const [password, setPassword] = useState<string>("demo1234");
  const [show, setShow] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  async function onSubmit() {
    if (!email.trim() || !password) {
      setError(t("fillAllFields"));
      return;
    }
    setError(null);
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (!ok) {
      setError(t("invalidCredentials"));
      return;
    }
    router.replace("/(tabs)");
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={styles.scroll}
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroWrap}>
          <ImageBackground
            source={require("@/assets/images/themes/pharmacist.png")}
            style={styles.hero}
            resizeMode="cover"
          >
            <LinearGradient
              colors={[
                "rgba(17,115,118,0.55)",
                "rgba(8,40,42,0.92)",
              ]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroContent}>
              <View style={styles.logoBubble}>
                <Logo size={56} />
              </View>
              <Text style={styles.heroTitle}>{t("welcome")}</Text>
              <Text style={styles.heroSubtitle}>{t("tagline")}</Text>
            </View>
          </ImageBackground>
        </View>

        <View style={styles.form}>
          <Input
            label={t("email")}
            value={email}
            onChangeText={setEmail}
            placeholder="you@pharmacy.dz"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon="mail"
          />
          <Input
            label={t("password")}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry={!show}
            autoCapitalize="none"
            leftIcon="lock"
            rightAdornment={
              <Pressable onPress={() => setShow((s) => !s)} hitSlop={10}>
                <Feather
                  name={show ? "eye-off" : "eye"}
                  size={18}
                  color={colors.mutedForeground}
                />
              </Pressable>
            }
            error={error}
          />

          <Pressable
            style={{ alignSelf: "flex-end", padding: 4 }}
            onPress={() => {}}
          >
            <Text
              style={{
                color: colors.primary,
                fontFamily: "Inter_500Medium",
                fontSize: 13,
              }}
            >
              {t("forgotPassword")}
            </Text>
          </Pressable>

          <Button
            label={t("login")}
            onPress={onSubmit}
            loading={loading}
            fullWidth
            icon="log-in"
          />

          <View style={styles.footer}>
            <Text
              style={{ color: colors.mutedForeground, fontSize: 13 }}
            >
              {t("noAccount")}{" "}
            </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable>
                <Text
                  style={{
                    color: colors.primary,
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 13,
                  }}
                >
                  {t("register")}
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: {
    paddingBottom: 48,
    gap: 24,
  },
  heroWrap: {
    overflow: "hidden",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  hero: {
    height: 280,
    justifyContent: "flex-end",
  },
  heroContent: {
    padding: 24,
    paddingBottom: 28,
    gap: 6,
  },
  logoBubble: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  heroTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: -0.5,
    marginTop: 12,
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  form: { gap: 16, paddingHorizontal: 24 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
});
