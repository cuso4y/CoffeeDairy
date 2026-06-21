import { Ionicons } from "@expo/vector-icons";
import { PropsWithChildren, ReactNode } from "react";
import { Image, ImageSourcePropType, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ui } from "../../theme";

export function Screen({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
  const insets = useSafeAreaInsets();
  const contentStyle = [styles.screen, Platform.OS === "web" && styles.webCanvas, { paddingTop: insets.top + 12 }];
  if (!scroll) {
    return (
      <View style={styles.flex}>
        <View style={contentStyle}>{children}</View>
      </View>
    );
  }
  return (
    <ScrollView style={styles.flex} contentContainerStyle={contentStyle} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

export function Header({ title, subtitle, left, right }: { title: string; subtitle?: string; left?: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={[styles.headerSide, styles.headerSideLeft]}>{left}</View>
      <View style={styles.headerText}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.headerSide}>{right}</View>
    </View>
  );
}

export function HeaderBackButton({ label = "返回", onPress }: { label?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.headerActionButton}>
      <Ionicons name="chevron-back" size={18} color={ui.colors.text} />
      {label ? <Text style={styles.headerActionText}>{label}</Text> : null}
    </Pressable>
  );
}

export function HeaderTextAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.headerActionButton}>
      <Text style={styles.headerActionText}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Section({ title, trailing, children }: PropsWithChildren<{ title: string; trailing?: ReactNode }>) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {trailing}
      </View>
      {children}
    </View>
  );
}

export function EmptyState({ icon = "cafe-outline", title, body }: { icon?: keyof typeof Ionicons.glyphMap; title: string; body?: string }) {
  return (
    <Card style={styles.empty}>
      <Ionicons name={icon} size={32} color={ui.colors.subtext} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {body ? <Text style={styles.subtitle}>{body}</Text> : null}
    </Card>
  );
}

export function IconButton({ icon, onPress, tone = "plain" }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void; tone?: "plain" | "danger" | "primary" }) {
  return (
    <Pressable onPress={onPress} style={[styles.iconButton, tone === "danger" && styles.iconDanger, tone === "primary" && styles.iconPrimary]}>
      <Ionicons name={icon} size={18} color={tone === "primary" || tone === "danger" ? "#fff" : ui.colors.text} />
    </Pressable>
  );
}

export function TextButton({ children, disabled, onPress, tone = "plain" }: PropsWithChildren<{ disabled?: boolean; onPress: () => void; tone?: "plain" | "danger" | "primary" }>) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={[styles.textButton, tone === "primary" && styles.primaryButton, tone === "danger" && styles.dangerButton, disabled && styles.disabledButton]}>
      <Text style={[styles.textButtonLabel, tone === "primary" && styles.primaryLabel, tone === "danger" && styles.dangerLabel]}>{children}</Text>
    </Pressable>
  );
}

export function ImageTile({ source, size, ratio = 1, label }: { source?: ImageSourcePropType; size?: number; ratio?: number; label?: string }) {
  const frame: ViewStyle = size ? { width: size, height: size / ratio } : { width: "100%", aspectRatio: ratio };
  return (
    <View style={[styles.imageTileWrap, size ? { width: size } : null]}>
      <View style={[styles.imageFrame, frame]}>
        {source ? <Image source={source} style={styles.image} resizeMode="cover" /> : <Ionicons name="image-outline" size={24} color={ui.colors.subtext} />}
      </View>
      {label ? <Text style={styles.imageLabel} numberOfLines={1}>{label}</Text> : null}
    </View>
  );
}

export function MetaRow({ icon, label, value }: { icon?: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.metaRow}>
      {icon ? <Ionicons name={icon} size={14} color={ui.colors.subtext} /> : null}
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, multiline }: { label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; multiline?: boolean }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={ui.colors.subtext}
        multiline={multiline}
        style={[styles.input, multiline && styles.textarea]}
      />
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

export function EntityRow({ title, subtitle, source, onPress, right }: { title: string; subtitle?: string; source?: ImageSourcePropType; onPress?: () => void; right?: ReactNode }) {
  return (
    <Pressable onPress={onPress} style={styles.entityRow}>
      <ImageTile source={source} size={54} />
      <View style={styles.entityText}>
        <Text style={styles.entityTitle} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} /> : null)}
    </Pressable>
  );
}

export function LoadingScreen() {
  return (
    <Screen scroll={false}>
      <View style={styles.loading}>
        <Ionicons name="cafe-outline" size={40} color={ui.colors.coffee} />
        <Text style={styles.subtitle}>加载 CoffeeDairy...</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: ui.colors.bg },
  screen: {
    flexGrow: 1,
    gap: ui.spacing.section,
    paddingHorizontal: ui.spacing.page,
    paddingBottom: 118,
    backgroundColor: ui.colors.bg
  },
  webCanvas: {
    width: "100%",
    maxWidth: ui.size.canvasWidth,
    minHeight: ui.size.canvasMinHeight,
    alignSelf: "center"
  },
  header: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center"
  },
  headerSide: { width: 86, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "flex-end" },
  headerSideLeft: { justifyContent: "flex-start" },
  headerText: { flex: 1, gap: 4, alignItems: "center" },
  title: { fontSize: ui.typography.title, fontWeight: "600", color: ui.colors.text, textAlign: "center" },
  headerActionButton: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 2 },
  headerActionText: { fontSize: 13, color: ui.colors.text, fontWeight: "500" },
  subtitle: { fontSize: ui.typography.helper, lineHeight: 17, color: ui.colors.subtext },
  body: { fontSize: ui.typography.body, lineHeight: 22, color: ui.colors.text },
  card: {
    borderRadius: ui.radius.lg,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    padding: 12,
    gap: ui.spacing.item,
    shadowColor: ui.colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3
  },
  section: { gap: 10 },
  sectionHeader: { minHeight: 28, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: ui.typography.heading, color: ui.colors.text, fontWeight: "600" },
  empty: { minHeight: 160, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: ui.typography.body, fontWeight: "700", color: ui.colors.text },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card
  },
  iconDanger: { backgroundColor: ui.colors.red, borderColor: ui.colors.red },
  iconPrimary: { backgroundColor: ui.colors.coffee, borderColor: ui.colors.coffee },
  textButton: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    alignItems: "center",
    justifyContent: "center"
  },
  primaryButton: { backgroundColor: ui.colors.coffee, borderColor: ui.colors.coffee },
  dangerButton: { backgroundColor: ui.colors.red, borderColor: ui.colors.red },
  disabledButton: { opacity: 0.45 },
  textButtonLabel: { fontSize: 13, color: ui.colors.text, fontWeight: "600" },
  primaryLabel: { color: "#fff" },
  dangerLabel: { color: "#fff" },
  imageTileWrap: { gap: 5 },
  imageFrame: {
    borderRadius: ui.radius.md,
    overflow: "hidden",
    backgroundColor: ui.colors.soft,
    alignItems: "center",
    justifyContent: "center"
  },
  image: { width: "100%", height: "100%" },
  imageLabel: { fontSize: 11, color: ui.colors.subtext },
  metaRow: { minHeight: 34, flexDirection: "row", alignItems: "center", gap: 8 },
  metaLabel: { width: 66, fontSize: 13, color: ui.colors.subtext },
  metaValue: { flex: 1, fontSize: 14, color: ui.colors.text, lineHeight: 20 },
  field: { gap: 7 },
  fieldLabel: { fontSize: 13, fontWeight: "700", color: ui.colors.text },
  input: {
    minHeight: 44,
    borderRadius: ui.radius.md,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    paddingHorizontal: 12,
    color: ui.colors.text,
    fontSize: ui.typography.body
  },
  textarea: { minHeight: 96, paddingTop: 12, textAlignVertical: "top" },
  chip: {
    minHeight: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  chipSelected: { backgroundColor: ui.colors.red, borderColor: ui.colors.red },
  chipText: { fontSize: 13, color: ui.colors.text, fontWeight: "600" },
  chipTextSelected: { color: "#fff" },
  entityRow: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: 12 },
  entityText: { flex: 1, gap: 4 },
  entityTitle: { fontSize: 15, color: ui.colors.text, fontWeight: "700" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  dangerText: { color: ui.colors.red }
});

export const textStyles = {
  title: styles.title,
  heading: styles.sectionTitle,
  body: styles.body,
  subtitle: styles.subtitle,
  danger: styles.dangerText
};
