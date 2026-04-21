import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Badge, Button, Card, EmptyState } from "@/components/UI";
import { useData, daysUntil, type Medicine } from "@/contexts/DataContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

type Filter = "all" | "low" | "expired";
type Sort = "name" | "qty" | "exp";

export default function MedicinesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { medicines } = useData();
  const { t, isRTL } = useLanguage();
  const [query, setQuery] = useState<string>("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("name");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = medicines.filter((m) => {
      if (q && !m.name.toLowerCase().includes(q) && !m.barcode.includes(q))
        return false;
      if (filter === "low" && m.quantity > m.lowStockThreshold) return false;
      if (filter === "expired" && daysUntil(m.expiration) >= 0) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "qty") return a.quantity - b.quantity;
      return daysUntil(a.expiration) - daysUntil(b.expiration);
    });
    return list;
  }, [medicines, query, filter, sort]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.headerWrap, { paddingTop: insets.top + 12 }]}>
        <View
          style={{
            flexDirection: isRTL ? "row-reverse" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 20,
            marginBottom: 12,
          }}
        >
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t("medicines")}
          </Text>
          <Button
            label={t("addMedicine")}
            icon="plus"
            onPress={() => router.push("/medicine/new")}
            style={{ paddingVertical: 10, paddingHorizontal: 14, minHeight: 0 }}
          />
        </View>

        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <View
            style={[
              styles.search,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Feather name="search" size={18} color={colors.mutedForeground} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t("search")}
              placeholderTextColor={colors.mutedForeground}
              style={{
                flex: 1,
                color: colors.foreground,
                fontFamily: "Inter_400Regular",
                fontSize: 15,
                padding: 0,
              }}
            />
            {query ? (
              <Pressable onPress={() => setQuery("")}>
                <Feather name="x" size={18} color={colors.mutedForeground} />
              </Pressable>
            ) : null}
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <Chip
              active={filter === "all"}
              label={t("all")}
              onPress={() => setFilter("all")}
            />
            <Chip
              active={filter === "low"}
              label={t("lowStock")}
              onPress={() => setFilter("low")}
            />
            <Chip
              active={filter === "expired"}
              label={t("expired")}
              onPress={() => setFilter("expired")}
            />
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <SortChip
              active={sort === "name"}
              label={t("nameAsc")}
              onPress={() => setSort("name")}
            />
            <SortChip
              active={sort === "qty"}
              label={t("quantityAsc")}
              onPress={() => setSort("qty")}
            />
            <SortChip
              active={sort === "exp"}
              label={t("expiryAsc")}
              onPress={() => setSort("exp")}
            />
          </View>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: insets.bottom + 100,
          gap: 10,
        }}
        ListEmptyComponent={
          <EmptyState
            icon="package"
            title={t("noMedicines")}
            subtitle={t("addFirst")}
          />
        }
        renderItem={({ item }) => (
          <MedicineRow
            item={item}
            onPress={() => router.push(`/medicine/${item.id}`)}
          />
        )}
      />
    </View>
  );
}

function Chip({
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

function SortChip({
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
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
        backgroundColor: active ? colors.primaryLight : "transparent",
      }}
    >
      <Text
        style={{
          color: active ? colors.primary : colors.mutedForeground,
          fontFamily: "Inter_500Medium",
          fontSize: 12,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function MedicineRow({
  item,
  onPress,
}: {
  item: Medicine;
  onPress: () => void;
}) {
  const colors = useColors();
  const { t } = useLanguage();
  const days = daysUntil(item.expiration);
  const isLow = item.quantity <= item.lowStockThreshold;
  const isExpired = days < 0;
  const isExpSoon = days >= 0 && days <= 30;

  return (
    <Card
      onPress={onPress}
      style={{ padding: 14, gap: 10 }}
    >
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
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
          <Feather name="package" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_600SemiBold",
              fontSize: 15,
            }}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              marginTop: 2,
            }}
          >
            {item.supplier} · {item.barcode}
          </Text>
        </View>
        <Text
          style={{
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 15,
          }}
        >
          {item.price.toLocaleString()} {t("da")}
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <Badge
          label={`${item.quantity} ${t("units")}`}
          tone={isLow ? "warning" : "primary"}
        />
        {isExpired ? (
          <Badge label={t("expired")} tone="destructive" />
        ) : isExpSoon ? (
          <Badge
            label={`${t("expiringIn")} ${days} ${t("days")}`}
            tone="warning"
          />
        ) : (
          <Badge label={item.expiration} tone="neutral" />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerWrap: { paddingBottom: 4 },
  title: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
  },
});
