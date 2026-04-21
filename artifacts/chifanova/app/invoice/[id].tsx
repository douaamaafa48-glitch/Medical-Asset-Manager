import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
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

import { Button, Card } from "@/components/UI";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function InvoiceDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { invoices, deleteInvoice } = useData();
  const { user } = useAuth();
  const { t } = useLanguage();

  const inv = useMemo(() => invoices.find((i) => i.id === id), [invoices, id]);

  if (!inv) {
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
            —
          </Text>
          <View style={{ width: 24 }} />
        </View>
      </View>
    );
  }

  function onDelete() {
    if (!inv) return;
    const run = async () => {
      await deleteInvoice(inv.id);
      router.back();
    };
    if (Platform.OS === "web") {
      if (window.confirm(`${t("delete")} ${inv.number}?`)) run();
      return;
    }
    Alert.alert(t("delete"), inv.number, [
      { text: t("cancel"), style: "cancel" },
      { text: t("delete"), style: "destructive", onPress: run },
    ]);
  }

  const dt = new Date(inv.createdAt);
  const dateStr = `${dt.toLocaleDateString()} ${dt
    .getHours()
    .toString()
    .padStart(2, "0")}:${dt.getMinutes().toString().padStart(2, "0")}`;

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
          {inv.number}
        </Text>
        <Pressable onPress={onDelete} hitSlop={10}>
          <Feather name="trash-2" size={20} color={colors.destructive} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 32,
          gap: 16,
        }}
      >
        {/* Letterhead */}
        <Card style={{ padding: 20, gap: 8 }}>
          <Text
            style={{
              color:
                inv.type === "casnos" ? colors.warning : colors.primary,
              fontFamily: "Inter_700Bold",
              fontSize: 11,
              letterSpacing: 1.5,
            }}
          >
            {inv.type === "casnos" ? "CASNOS · ALGÉRIE" : "FACTURE"}
          </Text>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: 22,
              letterSpacing: -0.5,
            }}
          >
            {user?.pharmacyName ?? "Pharmacie"}
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
            }}
          >
            {user?.ownerName} · {user?.phone}
          </Text>
          <View
            style={{
              height: 1,
              backgroundColor: colors.border,
              marginVertical: 8,
            }}
          />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <View>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                }}
              >
                {t("invoiceNumber")}
              </Text>
              <Text
                style={{
                  color: colors.foreground,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                }}
              >
                {inv.number}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                }}
              >
                {t("date")}
              </Text>
              <Text
                style={{
                  color: colors.foreground,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                }}
              >
                {dateStr}
              </Text>
            </View>
          </View>
        </Card>

        {inv.type === "casnos" ? (
          <Card style={{ padding: 16, gap: 10 }}>
            <DetailRow label={t("patientName")} value={inv.patientName ?? "—"} />
            <DetailRow
              label={t("socialSecurity")}
              value={inv.socialSecurity ?? "—"}
            />
            <DetailRow label={t("doctorName")} value={inv.doctorName ?? "—"} />
          </Card>
        ) : null}

        <Card style={{ padding: 0 }}>
          <View
            style={{
              flexDirection: "row",
              padding: 14,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_600SemiBold",
                fontSize: 11,
                flex: 1,
                letterSpacing: 0.5,
              }}
            >
              {t("name").toUpperCase()}
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_600SemiBold",
                fontSize: 11,
                width: 50,
                textAlign: "center",
                letterSpacing: 0.5,
              }}
            >
              QTE
            </Text>
            <Text
              style={{
                color: colors.mutedForeground,
                fontFamily: "Inter_600SemiBold",
                fontSize: 11,
                width: 90,
                textAlign: "right",
                letterSpacing: 0.5,
              }}
            >
              {t("total").toUpperCase()}
            </Text>
          </View>
          {inv.lines.map((l, idx) => (
            <View key={l.medicineId}>
              <View
                style={{
                  flexDirection: "row",
                  padding: 14,
                  alignItems: "center",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_500Medium",
                      fontSize: 14,
                    }}
                  >
                    {l.name}
                  </Text>
                  <Text
                    style={{
                      color: colors.mutedForeground,
                      fontFamily: "Inter_400Regular",
                      fontSize: 11,
                    }}
                  >
                    {l.unitPrice.toLocaleString()} {t("da")}
                  </Text>
                </View>
                <Text
                  style={{
                    color: colors.foreground,
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                    width: 50,
                    textAlign: "center",
                  }}
                >
                  {l.quantity}
                </Text>
                <Text
                  style={{
                    color: colors.foreground,
                    fontFamily: "Inter_700Bold",
                    fontSize: 14,
                    width: 90,
                    textAlign: "right",
                  }}
                >
                  {(l.quantity * l.unitPrice).toLocaleString()}
                </Text>
              </View>
              {idx < inv.lines.length - 1 ? (
                <View style={{ height: 1, backgroundColor: colors.border }} />
              ) : null}
            </View>
          ))}
        </Card>

        <Card style={{ padding: 18, backgroundColor: colors.primary }}>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text
              style={{
                color: colors.primaryForeground,
                fontFamily: "Inter_500Medium",
                fontSize: 14,
              }}
            >
              {t("total")}
            </Text>
            <Text
              style={{
                color: colors.primaryForeground,
                fontFamily: "Inter_700Bold",
                fontSize: 22,
                letterSpacing: -0.5,
              }}
            >
              {inv.total.toLocaleString()} {t("da")}
            </Text>
          </View>
        </Card>

        <Button
          label={t("exportPdf")}
          icon="download"
          variant="secondary"
          fullWidth
          onPress={() => {
            if (Platform.OS === "web") {
              window.print();
            } else {
              Alert.alert(t("exportPdf"), inv.number);
            }
          }}
        />
      </ScrollView>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <Text
        style={{
          color: colors.mutedForeground,
          fontFamily: "Inter_500Medium",
          fontSize: 13,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          color: colors.foreground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 13,
          flexShrink: 1,
          textAlign: "right",
        }}
      >
        {value}
      </Text>
    </View>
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
});
