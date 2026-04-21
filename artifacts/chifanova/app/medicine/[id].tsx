import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Input } from "@/components/UI";
import { useData, type Medicine } from "@/contexts/DataContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function MedicineFormScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === "new";
  const { medicines, addMedicine, updateMedicine, deleteMedicine } = useData();
  const { t } = useLanguage();

  const existing = useMemo<Medicine | undefined>(
    () => (isNew ? undefined : medicines.find((m) => m.id === id)),
    [isNew, medicines, id],
  );

  const [name, setName] = useState<string>(existing?.name ?? "");
  const [barcode, setBarcode] = useState<string>(existing?.barcode ?? "");
  const [price, setPrice] = useState<string>(
    existing ? String(existing.price) : "",
  );
  const [quantity, setQuantity] = useState<string>(
    existing ? String(existing.quantity) : "",
  );
  const [expiration, setExpiration] = useState<string>(
    existing?.expiration ?? "",
  );
  const [supplier, setSupplier] = useState<string>(existing?.supplier ?? "");
  const [threshold, setThreshold] = useState<string>(
    existing ? String(existing.lowStockThreshold) : "10",
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  async function onSave() {
    if (!name.trim() || !price || !quantity || !expiration) {
      setError(t("fillAllFields"));
      return;
    }
    setError(null);
    setSaving(true);
    const payload = {
      name: name.trim(),
      barcode: barcode.trim(),
      price: Number(price) || 0,
      quantity: Number(quantity) || 0,
      expiration: expiration.trim(),
      supplier: supplier.trim(),
      lowStockThreshold: Number(threshold) || 0,
    };
    if (isNew) {
      await addMedicine(payload);
    } else if (existing) {
      await updateMedicine(existing.id, payload);
    }
    setSaving(false);
    router.back();
  }

  function onDelete() {
    if (!existing) return;
    const run = async () => {
      await deleteMedicine(existing.id);
      router.back();
    };
    if (Platform.OS === "web") {
      if (window.confirm(`${t("delete")} ${existing.name}?`)) run();
      return;
    }
    Alert.alert(t("delete"), existing.name, [
      { text: t("cancel"), style: "cancel" },
      { text: t("delete"), style: "destructive", onPress: run },
    ]);
  }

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
          {isNew ? t("addMedicine") : t("edit")}
        </Text>
        {existing ? (
          <Pressable onPress={onDelete} hitSlop={10}>
            <Feather name="trash-2" size={22} color={colors.destructive} />
          </Pressable>
        ) : (
          <View style={{ width: 22 }} />
        )}
      </View>

      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 40,
          gap: 14,
        }}
        bottomOffset={24}
      >
        <Input
          label={t("name")}
          value={name}
          onChangeText={setName}
          leftIcon="package"
          placeholder="Doliprane 1000mg"
        />
        <Input
          label={t("barcode")}
          value={barcode}
          onChangeText={setBarcode}
          keyboardType="number-pad"
          leftIcon="hash"
          placeholder="613..."
        />
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Input
              label={`${t("price")} (${t("da")})`}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              leftIcon="tag"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label={t("quantity")}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              leftIcon="archive"
            />
          </View>
        </View>
        <Input
          label={t("expiration")}
          value={expiration}
          onChangeText={setExpiration}
          placeholder="2027-06-30"
          leftIcon="calendar"
        />
        <Input
          label={t("supplier")}
          value={supplier}
          onChangeText={setSupplier}
          leftIcon="truck"
          placeholder="Saidal"
        />
        <Input
          label={t("lowStock")}
          value={threshold}
          onChangeText={setThreshold}
          keyboardType="numeric"
          leftIcon="alert-triangle"
          error={error}
        />

        <Button
          label={t("save")}
          onPress={onSave}
          loading={saving}
          icon="check"
          fullWidth
          style={{ marginTop: 8 }}
        />
      </KeyboardAwareScrollViewCompat>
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
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
});
