import { Feather } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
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
        <View style={styles.header}>
          <Logo size={88} />
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t("welcome")}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {t("tagline")}
          </Text>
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
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 48,
    gap: 32,
  },
  header: { alignItems: "center", gap: 8 },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    marginTop: 8,
    letterSpacing: -0.5,
  },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 14 },
  form: { gap: 16 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
});
