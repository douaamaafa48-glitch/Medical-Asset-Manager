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

export default function RegisterScreen() {
  const colors = useColors();
  const router = useRouter();
  const { register } = useAuth();
  const { t } = useLanguage();
  const [pharmacyName, setPharmacyName] = useState<string>("");
  const [ownerName, setOwnerName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirm, setConfirm] = useState<string>("");
  const [show, setShow] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  async function onSubmit() {
    if (
      !pharmacyName.trim() ||
      !ownerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirm
    ) {
      setError(t("fillAllFields"));
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError(t("invalidEmail"));
      return;
    }
    if (password !== confirm) {
      setError(t("passwordsDontMatch"));
      return;
    }
    setError(null);
    setLoading(true);
    const ok = await register({
      pharmacyName: pharmacyName.trim(),
      ownerName: ownerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });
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
          <Logo size={64} />
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t("createAccount")}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {t("tagline")}
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label={t("pharmacyName")}
            value={pharmacyName}
            onChangeText={setPharmacyName}
            leftIcon="briefcase"
            placeholder="Pharmacie El Hayat"
          />
          <Input
            label={t("ownerName")}
            value={ownerName}
            onChangeText={setOwnerName}
            leftIcon="user"
            placeholder="Dr. ..."
          />
          <Input
            label={t("email")}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="mail"
            placeholder="contact@pharmacy.dz"
          />
          <Input
            label={t("phone")}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            leftIcon="phone"
            placeholder="+213 ..."
          />
          <Input
            label={t("password")}
            value={password}
            onChangeText={setPassword}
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
          />
          <Input
            label={t("confirmPassword")}
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry={!show}
            autoCapitalize="none"
            leftIcon="lock"
            error={error}
          />

          <Button
            label={t("createAccount")}
            onPress={onSubmit}
            loading={loading}
            fullWidth
            icon="user-plus"
          />

          <View style={styles.footer}>
            <Text
              style={{ color: colors.mutedForeground, fontSize: 13 }}
            >
              {t("haveAccount")}{" "}
            </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text
                  style={{
                    color: colors.primary,
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 13,
                  }}
                >
                  {t("login")}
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
    paddingTop: 56,
    paddingBottom: 48,
    gap: 24,
  },
  header: { alignItems: "center", gap: 6 },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginTop: 8,
    letterSpacing: -0.5,
  },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 13 },
  form: { gap: 14 },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 4 },
});
