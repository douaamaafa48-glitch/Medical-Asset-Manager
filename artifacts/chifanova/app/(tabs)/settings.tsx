import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Logo from "@/components/Logo";
import { Card } from "@/components/UI";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { lang, setLang, t, isRTL } = useLanguage();

  function confirmLogout() {
    if (Platform.OS === "web") {
      // eslint-disable-next-line no-alert
      const ok = window.confirm(t("confirmLogout"));
      if (ok) {
        logout().then(() => router.replace("/(auth)/login"));
      }
      return;
    }
    Alert.alert(t("logout"), t("confirmLogout"), [
      { text: t("no"), style: "cancel" },
      {
        text: t("yes"),
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 100,
          gap: 20,
        }}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t("settings")}
        </Text>

        {/* Profile card */}
        <Card style={{ padding: 18, gap: 14, alignItems: "center" }}>
          <Logo size={64} />
          <View style={{ alignItems: "center", gap: 2 }}>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_700Bold",
                fontSize: 18,
              }}
            >
              {user?.ownerName ?? "—"}
            </Text>
            <Text
              style={{
                color: colors.primary,
                fontFamily: "Inter_500Medium",
                fontSize: 13,
              }}
            >
              {user?.pharmacyName ?? "—"}
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                marginTop: 4,
              }}
            >
              {user?.email}
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_400Regular",
                fontSize: 12,
              }}
            >
              {user?.phone}
            </Text>
          </View>
        </Card>

        {/* Language */}
        <View style={{ gap: 10 }}>
          <Text style={[styles.section, { color: colors.foreground }]}>
            {t("language")}
          </Text>
          <Card style={{ padding: 6 }}>
            <View
              style={{ flexDirection: isRTL ? "row-reverse" : "row", gap: 6 }}
            >
              <LangButton
                active={lang === "fr"}
                label="Français"
                flag="🇫🇷"
                onPress={() => setLang("fr")}
              />
              <LangButton
                active={lang === "ar"}
                label="العربية"
                flag="🇩🇿"
                onPress={() => setLang("ar")}
              />
            </View>
          </Card>
        </View>

        {/* Notifications */}
        <View style={{ gap: 10 }}>
          <Text style={[styles.section, { color: colors.foreground }]}>
            {t("notifications")}
          </Text>
          <Card style={{ padding: 6 }}>
            <SettingRow icon="alert-triangle" label={t("lowStockAlert")} />
            <Divider />
            <SettingRow icon="clock" label={t("expiryAlert")} />
          </Card>
        </View>

        {/* Logout */}
        <Pressable
          onPress={confirmLogout}
          style={({ pressed }) => [
            {
              padding: 16,
              borderRadius: colors.radius,
              backgroundColor: "#FCE3DE",
              flexDirection: isRTL ? "row-reverse" : "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Feather name="log-out" size={18} color={colors.destructive} />
          <Text
            style={{
              color: colors.destructive,
              fontFamily: "Inter_600SemiBold",
              fontSize: 15,
            }}
          >
            {t("logout")}
          </Text>
        </Pressable>

        <Text
          style={{
            color: colors.mutedForeground,
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            textAlign: "center",
            marginTop: 8,
          }}
        >
          ChifaNova · v1.0.0
        </Text>
      </ScrollView>
    </View>
  );
}

function LangButton({
  active,
  label,
  flag,
  onPress,
}: {
  active: boolean;
  label: string;
  flag: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        paddingVertical: 14,
        borderRadius: colors.radius - 4,
        backgroundColor: active ? colors.primary : "transparent",
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
        gap: 8,
      }}
    >
      <Text style={{ fontSize: 18 }}>{flag}</Text>
      <Text
        style={{
          color: active ? colors.primaryForeground : colors.foreground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 14,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function SettingRow({
  icon,
  label,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
}) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: colors.primaryLight,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <Text
        style={{
          color: colors.foreground,
          fontFamily: "Inter_500Medium",
          fontSize: 14,
          flex: 1,
        }}
      >
        {label}
      </Text>
      <Feather name="check" size={18} color={colors.success} />
    </View>
  );
}

function Divider() {
  const colors = useColors();
  return <View style={{ height: 1, backgroundColor: colors.border }} />;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  title: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  section: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
