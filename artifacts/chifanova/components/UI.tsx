import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";

export function Button({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
  style,
  fullWidth,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Feather.glyphMap;
  style?: ViewStyle;
  fullWidth?: boolean;
}) {
  const colors = useColors();
  const isDisabled = disabled || loading;

  const palette: Record<
    ButtonVariant,
    { bg: string; fg: string; border?: string }
  > = {
    primary: { bg: colors.primary, fg: colors.primaryForeground },
    secondary: {
      bg: colors.primaryLight,
      fg: colors.primary,
    },
    ghost: { bg: "transparent", fg: colors.primary },
    destructive: { bg: colors.destructive, fg: colors.destructiveForeground },
  };
  const c = palette[variant];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        if (isDisabled) return;
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
            () => {},
          );
        }
        onPress?.();
      }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: c.bg,
          borderRadius: colors.radius,
          opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
          width: fullWidth ? "100%" : undefined,
          transform: [{ scale: pressed && !isDisabled ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={c.fg} />
      ) : (
        <View style={styles.btnRow}>
          {icon ? <Feather name={icon} size={18} color={c.fg} /> : null}
          <Text style={[styles.btnLabel, { color: c.fg }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Input({
  label,
  error,
  leftIcon,
  rightAdornment,
  ...rest
}: TextInputProps & {
  label?: string;
  error?: string | null;
  leftIcon?: keyof typeof Feather.glyphMap;
  rightAdornment?: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text style={[styles.inputLabel, { color: colors.foreground }]}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.card,
            borderColor: error ? colors.destructive : colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        {leftIcon ? (
          <Feather name={leftIcon} size={18} color={colors.mutedForeground} />
        ) : null}
        <TextInput
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground }]}
          {...rest}
        />
        {rightAdornment}
      </View>
      {error ? (
        <Text style={{ color: colors.destructive, fontSize: 12 }}>{error}</Text>
      ) : null}
    </View>
  );
}

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  const colors = useColors();
  const Comp: React.ComponentType<React.ComponentProps<typeof Pressable>> =
    onPress ? Pressable : (View as unknown as typeof Pressable);
  return (
    <Comp
      onPress={onPress}
      style={({ pressed }: { pressed: boolean }) => [
        styles.card,
        {
          backgroundColor: colors.background,
          borderRadius: colors.radius,
          borderColor: colors.border,
          opacity: pressed && onPress ? 0.85 : 1,
        },
        style,
      ]}
    >
      {children}
    </Comp>
  );
}

export function StatCard({
  icon,
  label,
  value,
  tone = "primary",
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  tone?: "primary" | "warning" | "success" | "destructive";
}) {
  const colors = useColors();
  const toneMap = {
    primary: { bg: colors.primaryLight, fg: colors.primary },
    warning: { bg: "#FBEFD8", fg: colors.warning },
    success: { bg: "#DEF3E5", fg: colors.success },
    destructive: { bg: "#FCE3DE", fg: colors.destructive },
  };
  const t = toneMap[tone];
  return (
    <Card style={{ padding: 16, gap: 14, flex: 1 }}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: t.bg,
        }}
      >
        <Feather name={icon} size={20} color={t.fg} />
      </View>
      <View style={{ gap: 2 }}>
        <Text style={[styles.statValue, { color: colors.foreground }]}>
          {value}
        </Text>
        <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
          {label}
        </Text>
      </View>
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
}) {
  const colors = useColors();
  return (
    <View style={styles.empty}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 24,
          backgroundColor: colors.primaryLight,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name={icon} size={28} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={[styles.emptySubtitle, { color: colors.mutedForeground }]}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function Badge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "warning" | "success" | "destructive" | "primary";
}) {
  const colors = useColors();
  const map = {
    neutral: { bg: colors.muted, fg: colors.mutedForeground },
    warning: { bg: "#FBEFD8", fg: "#A06A12" },
    success: { bg: "#DEF3E5", fg: "#1F7A4D" },
    destructive: { bg: "#FCE3DE", fg: "#A03422" },
    primary: { bg: colors.primaryLight, fg: colors.primary },
  };
  const t = map[tone];
  return (
    <View
      style={{
        backgroundColor: t.bg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: "flex-start",
      }}
    >
      <Text style={{ color: t.fg, fontSize: 11, fontFamily: "Inter_600SemiBold" }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  btnRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  btnLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  inputLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  card: {
    borderWidth: 1,
    shadowColor: "#0F2A2C",
    shadowOpacity: 0.04,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  statLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 32,
  },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptySubtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
});

export default Button;
