import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Logo from "@/components/Logo";
import SectionHero from "@/components/SectionHero";
import { Badge, Card, EmptyState, StatCard } from "@/components/UI";
import { useAuth } from "@/contexts/AuthContext";
import { useData, daysUntil } from "@/contexts/DataContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const { medicines, invoices } = useData();
  const { t, isRTL } = useLanguage();

  const stats = useMemo(() => {
    const today = new Date();
    const t0 = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    ).getTime();
    const t1 = t0 + 24 * 3600 * 1000;
    const todays = invoices.filter((i) => {
      const ts = new Date(i.createdAt).getTime();
      return ts >= t0 && ts < t1;
    });
    const revenue = todays.reduce((s, i) => s + i.total, 0);
    const lowStock = medicines.filter(
      (m) => m.quantity <= m.lowStockThreshold,
    ).length;
    return {
      total: medicines.length,
      lowStock,
      revenue,
      invoicesToday: todays.length,
    };
  }, [medicines, invoices]);

  const recentInvoices = useMemo(
    () =>
      [...invoices]
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 4),
    [invoices],
  );

  const alerts = useMemo(() => {
    const out: { id: string; tone: "warning" | "destructive"; text: string }[] =
      [];
    medicines.forEach((m) => {
      const d = daysUntil(m.expiration);
      if (d < 0) {
        out.push({
          id: m.id + "-exp",
          tone: "destructive",
          text: `${m.name} — ${t("expiredOn")} ${m.expiration}`,
        });
      } else if (d <= 30) {
        out.push({
          id: m.id + "-expiring",
          tone: "warning",
          text: `${m.name} — ${t("expiringIn")} ${d} ${t("days")}`,
        });
      }
      if (m.quantity <= m.lowStockThreshold) {
        out.push({
          id: m.id + "-low",
          tone: "warning",
          text: `${m.name} — ${m.quantity} ${t("units")}`,
        });
      }
    });
    return out.slice(0, 4);
  }, [medicines, t]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.greeting, { color: colors.mutedForeground }]}
            >
              {t("hello")},
            </Text>
            <Text style={[styles.name, { color: colors.foreground }]}>
              {user?.ownerName ?? "—"}
            </Text>
            <Text
              style={[styles.pharm, { color: colors.primary }]}
              numberOfLines={1}
            >
              {user?.pharmacyName ?? ""}
            </Text>
          </View>
          <Logo size={48} />
        </View>

        {/* Hero banner */}
        <SectionHero
          title={t("overview")}
          subtitle={user?.pharmacyName ?? ""}
          icon="activity"
          source={require("@/assets/images/themes/pharmacy.png")}
          height={170}
        />

        {/* Stats grid */}
        <View style={styles.statRow}>
          <StatCard
            icon="package"
            label={t("totalMedicines")}
            value={String(stats.total)}
            tone="primary"
          />
          <StatCard
            icon="alert-triangle"
            label={t("lowStock")}
            value={String(stats.lowStock)}
            tone="warning"
          />
        </View>
        <View style={styles.statRow}>
          <StatCard
            icon="trending-up"
            label={t("dailyRevenue")}
            value={`${stats.revenue.toLocaleString()} ${t("da")}`}
            tone="success"
          />
          <StatCard
            icon="file-text"
            label={t("invoicesToday")}
            value={String(stats.invoicesToday)}
            tone="primary"
          />
        </View>

        {/* Quick actions */}
        <View style={{ gap: 12 }}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {t("quickActions")}
          </Text>
          <View style={styles.quickRow}>
            <QuickAction
              icon="plus"
              label={t("addMedicine")}
              onPress={() => router.push("/medicine/new")}
            />
            <QuickAction
              icon="file-plus"
              label={t("createInvoice")}
              onPress={() => router.push("/invoice/new")}
            />
            <QuickAction
              icon="package"
              label={t("stock")}
              onPress={() => router.push("/(tabs)/medicines")}
            />
            <QuickAction
              icon="clipboard"
              label={t("casnos")}
              onPress={() => router.push("/invoice/casnos")}
            />
          </View>
        </View>

        {/* Alerts */}
        <View style={{ gap: 12 }}>
          <View
            style={{
              flexDirection: isRTL ? "row-reverse" : "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t("notifications")}
            </Text>
            <Badge label={String(alerts.length)} tone="warning" />
          </View>
          {alerts.length === 0 ? (
            <Card style={{ padding: 20 }}>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 13,
                }}
              >
                {t("noNotifications")}
              </Text>
            </Card>
          ) : (
            <View style={{ gap: 8 }}>
              {alerts.map((a) => (
                <Card
                  key={a.id}
                  style={{
                    padding: 14,
                    flexDirection: isRTL ? "row-reverse" : "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <Feather
                    name={
                      a.tone === "destructive" ? "x-octagon" : "alert-circle"
                    }
                    size={18}
                    color={
                      a.tone === "destructive"
                        ? colors.destructive
                        : colors.warning
                    }
                  />
                  <Text
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_500Medium",
                      fontSize: 13,
                      flex: 1,
                    }}
                  >
                    {a.text}
                  </Text>
                </Card>
              ))}
            </View>
          )}
        </View>

        {/* Recent invoices */}
        <View style={{ gap: 12 }}>
          <View
            style={{
              flexDirection: isRTL ? "row-reverse" : "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t("recentInvoices")}
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/invoices")}>
              <Text
                style={{
                  color: colors.primary,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                }}
              >
                {t("seeAll")}
              </Text>
            </Pressable>
          </View>
          {recentInvoices.length === 0 ? (
            <EmptyState
              icon="file-text"
              title={t("noInvoices")}
              subtitle={t("addFirst")}
            />
          ) : (
            <View style={{ gap: 8 }}>
              {recentInvoices.map((inv) => (
                <Card
                  key={inv.id}
                  onPress={() => router.push(`/invoice/${inv.id}`)}
                  style={{
                    padding: 14,
                    flexDirection: isRTL ? "row-reverse" : "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor:
                        inv.type === "casnos"
                          ? "#FBEFD8"
                          : colors.primaryLight,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather
                      name={inv.type === "casnos" ? "clipboard" : "file-text"}
                      size={18}
                      color={
                        inv.type === "casnos" ? colors.warning : colors.primary
                      }
                    />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={{
                        color: colors.foreground,
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 14,
                      }}
                    >
                      {inv.number}
                    </Text>
                    <Text
                      style={{
                        color: colors.mutedForeground,
                        fontFamily: "Inter_400Regular",
                        fontSize: 12,
                      }}
                    >
                      {inv.type === "casnos"
                        ? inv.patientName ?? t("casnosInvoice")
                        : `${inv.lines.length} ${
                            inv.lines.length > 1 ? t("items") : t("item")
                          }`}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_700Bold",
                      fontSize: 14,
                    }}
                  >
                    {inv.total.toLocaleString()} {t("da")}
                  </Text>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quick,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          backgroundColor: colors.primaryLight,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name={icon} size={20} color={colors.primary} />
      </View>
      <Text
        style={{
          color: colors.foreground,
          fontFamily: "Inter_500Medium",
          fontSize: 12,
          textAlign: "center",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 24 },
  header: { alignItems: "center", gap: 12 },
  greeting: { fontFamily: "Inter_400Regular", fontSize: 13 },
  name: { fontFamily: "Inter_700Bold", fontSize: 22, letterSpacing: -0.5 },
  pharm: { fontFamily: "Inter_500Medium", fontSize: 13, marginTop: 2 },
  statRow: { flexDirection: "row", gap: 12 },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    letterSpacing: -0.3,
  },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  quick: {
    flexBasis: "47%",
    flexGrow: 1,
    padding: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
    minHeight: 110,
    justifyContent: "center",
  },
});
