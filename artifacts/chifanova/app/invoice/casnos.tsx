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
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Card, Input } from "@/components/UI";
import { useData, type InvoiceLine, type Medicine } from "@/contexts/DataContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function CasnosInvoiceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { medicines, addInvoice } = useData();
  const { t } = useLanguage();

  const [patient, setPatient] = useState<string>("");
  const [ssn, setSsn] = useState<string>("");
  const [doctor, setDoctor] = useState<string>("");
  const [lines, setLines] = useState<InvoiceLine[]>([]);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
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

  function removeLine(medicineId: string) {
    setLines((prev) => prev.filter((l) => l.medicineId !== medicineId));
  }

  async function onSave() {
    if (!patient.trim() || !ssn.trim() || !doctor.trim() || lines.length === 0) {
      setError(t("fillAllFields"));
      return;
    }
    setError(null);
    setSaving(true);
    await addInvoice({
      type: "casnos",
      lines,
      total,
      patientName: patient.trim(),
      socialSecurity: ssn.trim(),
      doctorName: doctor.trim(),
    });
    setSaving(false);
    router.back();
  }

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.barcode.includes(q),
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
          {t("casnosInvoice")}
        </Text>
        <Feather name="clipboard" size={20} color={colors.warning} />
      </View>

      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 200,
          gap: 16,
        }}
        bottomOffset={24}
      >
        {/* Official-style header */}
        <Card style={{ padding: 18, gap: 6 }}>
          <Text
            style={{
              color: colors.warning,
              fontFamily: "Inter_700Bold",
              fontSize: 12,
              letterSpacing: 1.5,
            }}
          >
            CASNOS · ALGÉRIE
          </Text>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: "Inter_700Bold",
              fontSize: 18,
              letterSpacing: -0.5,
            }}
          >
            Facture de remboursement
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
            }}
          >
            Caisse Nationale de Sécurité Sociale des Non-Salariés
          </Text>
        </Card>

        <Input
          label={t("patientName")}
          value={patient}
          onChangeText={setPatient}
          leftIcon="user"
        />
        <Input
          label={t("socialSecurity")}
          value={ssn}
          onChangeText={setSsn}
          keyboardType="number-pad"
          leftIcon="hash"
        />
        <Input
          label={t("doctorName")}
          value={doctor}
          onChangeText={setDoctor}
          leftIcon="user-check"
        />

        <View style={{ gap: 10 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: colors.foreground,
                fontFamily: "Inter_600SemiBold",
                fontSize: 14,
              }}
            >
              {t("prescriptions")}
            </Text>
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: colors.primaryLight,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Feather name="plus" size={14} color={colors.primary} />
              <Text
                style={{
                  color: colors.primary,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 12,
                }}
              >
                {t("addPrescription")}
              </Text>
            </Pressable>
          </View>

          {lines.length === 0 ? (
            <Card style={{ padding: 18 }}>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 13,
                  textAlign: "center",
                }}
              >
                {t("selectMedicine")}
              </Text>
            </Card>
          ) : (
            <Card style={{ padding: 0 }}>
              {lines.map((l, idx) => (
                <View key={l.medicineId}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      padding: 14,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.mutedForeground,
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 12,
                        width: 24,
                      }}
                    >
                      {idx + 1}.
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          color: colors.foreground,
                          fontFamily: "Inter_600SemiBold",
                          fontSize: 14,
                        }}
                      >
                        {l.name}
                      </Text>
                      <Text
                        style={{
                          color: colors.mutedForeground,
                          fontFamily: "Inter_400Regular",
                          fontSize: 12,
                        }}
                      >
                        {l.quantity} × {l.unitPrice.toLocaleString()} {t("da")}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: colors.foreground,
                        fontFamily: "Inter_700Bold",
                        fontSize: 14,
                      }}
                    >
                      {(l.quantity * l.unitPrice).toLocaleString()} {t("da")}
                    </Text>
                    <Pressable onPress={() => removeLine(l.medicineId)}>
                      <Feather
                        name="x"
                        size={18}
                        color={colors.mutedForeground}
                      />
                    </Pressable>
                  </View>
                  {idx < lines.length - 1 ? (
                    <View
                      style={{ height: 1, backgroundColor: colors.border }}
                    />
                  ) : null}
                </View>
              ))}
            </Card>
          )}
        </View>

        <Card style={{ padding: 16, backgroundColor: colors.primaryLight }}>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text
              style={{
                color: colors.primary,
                fontFamily: "Inter_500Medium",
                fontSize: 14,
              }}
            >
              {t("total")}
            </Text>
            <Text
              style={{
                color: colors.primary,
                fontFamily: "Inter_700Bold",
                fontSize: 22,
                letterSpacing: -0.5,
              }}
            >
              {total.toLocaleString()} {t("da")}
            </Text>
          </View>
        </Card>

        {error ? (
          <Text
            style={{
              color: colors.destructive,
              fontFamily: "Inter_500Medium",
              fontSize: 13,
            }}
          >
            {error}
          </Text>
        ) : null}

        <Button
          label={t("save")}
          icon="check"
          onPress={onSave}
          loading={saving}
          fullWidth
        />
      </KeyboardAwareScrollViewCompat>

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
                  style={{
                    padding: 14,
                    borderRadius: colors.radius,
                    backgroundColor: colors.card,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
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
                  <Text
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 14,
                      flex: 1,
                    }}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_700Bold",
                      fontSize: 13,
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
