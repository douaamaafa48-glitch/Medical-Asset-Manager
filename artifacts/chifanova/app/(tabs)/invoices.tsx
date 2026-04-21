import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import SectionHero from "@/components/SectionHero";
import { Card, EmptyState } from "@/components/UI";
import { useData, type Invoice } from "@/contexts/DataContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

type Tab = "all" | "normal" | "casnos";

export default function InvoicesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { invoices } = useData();
  const { t, isRTL } = useLanguage();
  const [tab, setTab] = useState<Tab>("all");

  const list = useMemo(() => {
    const sorted = [...invoices].sort((a, b) =>
      a.createdAt < b.createdAt ? 1 : -1,
    );
    if (tab === "all") return sorted;
    return sorted.filter((i) => i.type === tab);
  }, [invoices, tab]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, gap: 14 }}>
        <View
          style={{
            flexDirection: isRTL ? "row-reverse" : "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t("invoices")}
          </Text>
        </View>

        <SectionHero
          title={t("invoices")}
          subtitle={`${list.length} ${
            list.length > 1 ? t("items") : t("item")
          }`}
          icon="file-text"
          source={require("@/assets/images/themes/invoices.png")}
          height={140}
        />

        <View style={{ flexDirection: "row", gap: 8 }}>
          <TabChip
            label={t("all")}
            active={tab === "all"}
            onPress={() => setTab("all")}
          />
          <TabChip
            label={t("normalInvoice")}
            active={tab === "normal"}
            onPress={() => setTab("normal")}
          />
          <TabChip
            label={t("casnos")}
            active={tab === "casnos"}
            onPress={() => setTab("casnos")}
          />
        </View>

        <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
          <Pressable
            onPress={() => router.push("/invoice/new")}
            style={({ pressed }) => [
              styles.action,
              {
                backgroundColor: colors.primary,
                borderRadius: colors.radius,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Feather
              name="file-plus"
              size={18}
              color={colors.primaryForeground}
            />
            <Text
              style={{
                color: colors.primaryForeground,
                fontFamily: "Inter_600SemiBold",
                fontSize: 13,
              }}
            >
              {t("normalInvoice")}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/invoice/casnos")}
            style={({ pressed }) => [
              styles.action,
              {
                backgroundColor: colors.primaryLight,
                borderRadius: colors.radius,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Feather name="clipboard" size={18} color={colors.primary} />
            <Text
              style={{
                color: colors.primary,
                fontFamily: "Inter_600SemiBold",
                fontSize: 13,
              }}
            >
              {t("casnos")}
            </Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={list}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: insets.bottom + 100,
          gap: 10,
        }}
        ListEmptyComponent={
          <EmptyState
            icon="file-text"
            title={t("noInvoices")}
            subtitle={t("addFirst")}
          />
        }
        renderItem={({ item }) => (
          <InvoiceRow
            inv={item}
            onPress={() => router.push(`/invoice/${item.id}`)}
          />
        )}
      />
    </View>
  );
}

function TabChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: active ? colors.primary : colors.card,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
      }}
    >
      <Text
        style={{
          color: active ? colors.primaryForeground : colors.foreground,
          fontFamily: "Inter_500Medium",
          fontSize: 13,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function InvoiceRow({ inv, onPress }: { inv: Invoice; onPress: () => void }) {
  const colors = useColors();
  const { t } = useLanguage();
  const dt = new Date(inv.createdAt);
  const dateStr = `${dt.toLocaleDateString()} · ${dt
    .getHours()
    .toString()
    .padStart(2, "0")}:${dt.getMinutes().toString().padStart(2, "0")}`;
  return (
    <Card onPress={onPress} style={{ padding: 14 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor:
              inv.type === "casnos" ? "#FBEFD8" : colors.primaryLight,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather
            name={inv.type === "casnos" ? "clipboard" : "file-text"}
            size={20}
            color={inv.type === "casnos" ? colors.warning : colors.primary}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_600SemiBold",
              fontSize: 15,
            }}
          >
            {inv.number}
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              marginTop: 2,
            }}
            numberOfLines={1}
          >
            {inv.type === "casnos"
              ? `${inv.patientName ?? "—"} · ${dateStr}`
              : `${inv.lines.length} ${
                  inv.lines.length > 1 ? t("items") : t("item")
                } · ${dateStr}`}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: 15,
            }}
          >
            {inv.total.toLocaleString()} {t("da")}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  title: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  action: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
});
