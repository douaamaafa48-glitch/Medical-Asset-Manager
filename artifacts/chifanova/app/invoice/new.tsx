import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Card, EmptyState } from "@/components/UI";
import { useData, type InvoiceLine, type Medicine } from "@/contexts/DataContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function NewInvoiceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { medicines, addInvoice } = useData();
  const { t } = useLanguage();
  const [lines, setLines] = useState<InvoiceLine[]>([]);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  const total = useMemo(
    () => lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0),
    [lines],
  );

  function addLine(med: Medicine) {
    setLines((prev) => {
      const existing = prev.find((l) => l.medicineId === med.id);
      if (existing) {
        return prev.map((l) =>
          l.medicineId === med.id ? { ...l, quantity: l.quantity + 1 } : l,
        );
      }
      return [
        ...prev,
        {
          medicineId: med.id,
          name: med.name,
          unitPrice: med.price,
          quantity: 1,
        },
      ];
    });
    setPickerOpen(false);
    setSearch("");
  }

  function updateQty(medicineId: string, qty: number) {
    setLines((prev) =>
      prev
        .map((l) =>
          l.medicineId === medicineId
            ? { ...l, quantity: Math.max(0, qty) }
            : l,
        )
        .filter((l) => l.quantity > 0),
    );
  }

  async function onSave() {
    if (lines.length === 0) return;
    setSaving(true);
    await addInvoice({ type: "normal", lines, total });
    setSaving(false);
    router.back();
  }

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.barcode.includes(q),
    );
  }, [medicines, search]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 8, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Feather name="x" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {t("normalInvoice")}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={lines}
        keyExtractor={(l) => l.medicineId}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 220,
          gap: 10,
        }}
        ListEmptyComponent={
          <EmptyState
            icon="shopping-cart"
            title={t("addItem")}
            subtitle={t("selectMedicine")}
          />
        }
        renderItem={({ item }) => (
          <LineRow line={item} onChangeQty={(q) => updateQty(item.medicineId, q)} />
        )}
        ListFooterComponent={
          <View style={{ marginTop: 12 }}>
            <Button
              label={t("addItem")}
              icon="plus"
              variant="secondary"
              fullWidth
              onPress={() => setPickerOpen(true)}
            />
          </View>
        }
      />

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_500Medium",
              fontSize: 14,
            }}
          >
            {t("total")}
          </Text>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: 22,
              letterSpacing: -0.5,
            }}
          >
            {total.toLocaleString()} {t("da")}
          </Text>
        </View>
        <Button
          label={t("save")}
          icon="check"
          onPress={onSave}
          loading={saving}
          disabled={lines.length === 0}
          fullWidth
        />
      </View>

      <Modal
        visible={pickerOpen}
        animationType="slide"
        transparent={Platform.OS === "ios"}
        onRequestClose={() => setPickerOpen(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "rgba(0,0,0,0.4)",
          }}
        >
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              maxHeight: "85%",
              paddingTop: 12,
            }}
          >
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: colors.border,
                alignSelf: "center",
                marginBottom: 8,
              }}
            />
            <View
              style={{
                paddingHorizontal: 20,
                paddingBottom: 12,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  color: colors.foreground,
                  fontFamily: "Inter_700Bold",
                  fontSize: 18,
                }}
              >
                {t("selectMedicine")}
              </Text>
              <Pressable onPress={() => setPickerOpen(false)} hitSlop={10}>
                <Feather name="x" size={22} color={colors.foreground} />
              </Pressable>
            </View>
            <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                  backgroundColor: colors.card,
                }}
              >
                <Feather
                  name="search"
                  size={18}
                  color={colors.mutedForeground}
                />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder={t("search")}
                  placeholderTextColor={colors.mutedForeground}
                  style={{
                    flex: 1,
                    color: colors.foreground,
                    fontFamily: "Inter_400Regular",
                    fontSize: 14,
                    padding: 0,
                  }}
                  autoFocus
                />
              </View>
            </View>
            <FlatList
              data={filteredMeds}
              keyExtractor={(m) => m.id}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingBottom: 32,
                gap: 8,
              }}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => addLine(item)}
                  style={({ pressed }) => [
                    {
                      padding: 14,
                      borderRadius: colors.radius,
                      backgroundColor: pressed
                        ? colors.primaryLight
                        : colors.card,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    },
                  ]}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: colors.primaryLight,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather
                      name="package"
                      size={18}
                      color={colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.foreground,
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 14,
                      }}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={{
                        color: colors.mutedForeground,
                        fontFamily: "Inter_400Regular",
                        fontSize: 12,
                      }}
                    >
                      {item.quantity} {t("units")}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_700Bold",
                      fontSize: 14,
                    }}
                  >
                    {item.price.toLocaleString()} {t("da")}
                  </Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function LineRow({
  line,
  onChangeQty,
}: {
  line: InvoiceLine;
  onChangeQty: (qty: number) => void;
}) {
  const colors = useColors();
  const { t } = useLanguage();
  return (
    <Card style={{ padding: 14, gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: colors.primaryLight,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="package" size={18} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_600SemiBold",
              fontSize: 14,
            }}
            numberOfLines={1}
          >
            {line.name}
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
            }}
          >
            {line.unitPrice.toLocaleString()} {t("da")} / {t("item")}
          </Text>
        </View>
        <Text
          style={{
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 15,
          }}
        >
          {(line.unitPrice * line.quantity).toLocaleString()} {t("da")}
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Pressable
          onPress={() => onChangeQty(line.quantity - 1)}
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            backgroundColor: colors.muted,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="minus" size={16} color={colors.foreground} />
        </Pressable>
        <Text
          style={{
            color: colors.foreground,
            fontFamily: "Inter_600SemiBold",
            fontSize: 16,
            minWidth: 30,
            textAlign: "center",
          }}
        >
          {line.quantity}
        </Text>
        <Pressable
          onPress={() => onChangeQty(line.quantity + 1)}
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Feather name="plus" size={16} color={colors.primaryForeground} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 17 },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
    borderTopWidth: 1,
    gap: 12,
  },
});
