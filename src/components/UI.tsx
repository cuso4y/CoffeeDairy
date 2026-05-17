import { Ionicons } from "@expo/vector-icons";
import { ComponentProps, PropsWithChildren, useMemo, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "../theme";

export function Screen({
  children,
  style,
  contentContainerStyle,
  topInset = true,
  bottomInset = true
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  topInset?: boolean;
  bottomInset?: boolean;
}>) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={[styles.screen, style]}
      contentContainerStyle={[
        styles.screenContent,
        {
          paddingTop: topInset ? 8 + insets.top : spacing.lg,
          paddingBottom: bottomInset ? 24 + insets.bottom : spacing.xl
        },
        contentContainerStyle
      ]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children, trailing, onTrailingPress }: PropsWithChildren<{ trailing?: string; onTrailingPress?: () => void }>) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {trailing ? (
        onTrailingPress ? (
          <Pressable onPress={onTrailingPress}>
            <Text style={[styles.sectionTrailing, { color: colors.accent }]}>{trailing}</Text>
          </Pressable>
        ) : (
          <Text style={styles.sectionTrailing}>{trailing}</Text>
        )
      ) : null}
    </View>
  );
}

export function Label({ children }: PropsWithChildren) {
  return <Text style={styles.label}>{children}</Text>;
}

export function HelperText({ children }: PropsWithChildren) {
  return <Text style={styles.helperText}>{children}</Text>;
}

export function Field(props: ComponentProps<typeof TextInput>) {
  return <TextInput placeholderTextColor="#a29b93" {...props} style={[styles.input, props.style]} />;
}

export function SelectField<T extends string>({
  value,
  options,
  placeholder = "请选择",
  onChange,
  style
}: {
  value?: T;
  options: Array<{ label: string; value: T; description?: string }>;
  placeholder?: string;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  const selectValue = (nextValue: T) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={[styles.selectField, style]}>
        <Text numberOfLines={1} style={[styles.selectFieldText, !selected && styles.selectPlaceholder]}>
          {selected?.label || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color={colors.muted} />
      </Pressable>
      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.optionSheet}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {options.map((option) => {
                const active = option.value === value;
                return (
                  <Pressable key={option.value} onPress={() => selectValue(option.value)} style={styles.optionRow}>
                    <View style={styles.optionTextBlock}>
                      <Text style={[styles.optionLabel, active && styles.optionLabelActive]}>{option.label}</Text>
                      {option.description ? <Text numberOfLines={1} style={styles.optionDescription}>{option.description}</Text> : null}
                    </View>
                    {active ? <Ionicons name="checkmark" size={18} color={colors.accent} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

export function Chip({
  label,
  active,
  onPress,
  icon
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      {icon ? <Ionicons name={icon} size={14} color={active ? colors.accent : colors.muted} /> : null}
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, danger && styles.buttonDanger]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function OutlineButton({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[styles.outlineButton, danger && styles.outlineButtonDanger]}>
      <Text style={[styles.outlineButtonText, danger && styles.outlineButtonTextDanger]}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <Card style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{description}</Text>
    </Card>
  );
}

export function PageHeader({
  title,
  onBack,
  leftText,
  rightText,
  onRightTextPress,
  rightIcons
}: {
  title?: string;
  onBack?: () => void;
  leftText?: string;
  rightText?: string;
  onRightTextPress?: () => void;
  rightIcons?: Array<{ icon: keyof typeof Ionicons.glyphMap; onPress: () => void }>;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.pageHeader, { paddingTop: insets.top + 6 }]}>
      <View style={styles.headerSide}>
        {leftText && onBack ? (
          <Pressable onPress={onBack} hitSlop={10}>
            <Text style={styles.headerActionText}>{leftText}</Text>
          </Pressable>
        ) : null}
        {!leftText && onBack ? (
          <Pressable onPress={onBack} style={styles.headerIconButton}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
        ) : null}
      </View>
      <Text numberOfLines={1} style={styles.pageHeaderTitle}>{title || ""}</Text>
      <View style={[styles.headerSide, styles.headerSideRight]}>
        {rightIcons?.map((item) => (
          <Pressable key={item.icon} onPress={item.onPress} style={styles.headerIconButton}>
            <Ionicons name={item.icon} size={18} color={colors.text} />
          </Pressable>
        ))}
        {rightText ? (
          <Pressable onPress={onRightTextPress} hitSlop={10}>
            <Text style={styles.headerActionText}>{rightText}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function SegmentedTabs({
  items,
  activeKey,
  onChange,
  topInset = true
}: {
  items: Array<{ key: string; label: string }>;
  activeKey: string;
  onChange: (key: string) => void;
  topInset?: boolean;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.segmentWrap, { paddingTop: topInset ? insets.top + 8 : 0 }]}>
      <View style={styles.segmentInner}>
        {items.map((item) => {
          const active = item.key === activeKey;
          return (
            <Pressable key={item.key} onPress={() => onChange(item.key)} style={styles.segmentButton}>
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{item.label}</Text>
              <View style={[styles.segmentUnderline, active && styles.segmentUnderlineActive]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function SmartImage({
  uri,
  style,
  icon = "image-outline",
  label
}: {
  uri?: string;
  style?: StyleProp<ViewStyle>;
  icon?: keyof typeof Ionicons.glyphMap;
  label?: string;
}) {
  const [broken, setBroken] = useState(false);
  const resolved = useMemo(() => (uri && !broken ? uri : undefined), [uri, broken]);

  if (resolved) {
    return <Image source={{ uri: resolved }} style={style as any} resizeMode="cover" onError={() => setBroken(true)} />;
  }

  return (
    <View style={[styles.smartImageFallback, style]}>
      <Ionicons name={icon} size={22} color={colors.muted} />
      {label ? <Text style={styles.smartImageLabel}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background
  },
  screenContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOpacity: 0.55,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text
  },
  sectionTrailing: {
    fontSize: 12,
    color: colors.muted
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text
  },
  helperText: {
    color: colors.muted,
    lineHeight: 20,
    fontSize: 12
  },
  input: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    backgroundColor: colors.surface
  },
  selectField: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  selectFieldText: {
    flex: 1,
    fontSize: 14,
    color: colors.text
  },
  selectPlaceholder: {
    color: "#a29b93"
  },
  modalBackdrop: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: "rgba(31, 27, 22, 0.32)",
    justifyContent: "center"
  },
  optionSheet: {
    maxHeight: "72%",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: "hidden"
  },
  optionRow: {
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  optionTextBlock: {
    flex: 1,
    gap: 3
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text
  },
  optionLabelActive: {
    color: colors.accent
  },
  optionDescription: {
    fontSize: 12,
    color: colors.muted
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  chipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: "#f1bcb6"
  },
  chipText: {
    color: colors.text,
    fontWeight: "600",
    fontSize: 12
  },
  chipTextActive: {
    color: colors.accent
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.accent
  },
  buttonDanger: {
    backgroundColor: colors.danger
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700"
  },
  outlineButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  outlineButtonDanger: {
    borderColor: "#f0b9b5"
  },
  outlineButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  },
  outlineButtonTextDanger: {
    color: colors.danger
  },
  emptyCard: {
    alignItems: "center"
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
    textAlign: "center"
  },
  pageHeader: {
    minHeight: 50,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.background
  },
  pageHeaderTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: colors.text
  },
  headerSide: {
    minWidth: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  headerSideRight: {
    justifyContent: "flex-end"
  },
  headerIconButton: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center"
  },
  headerActionText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text
  },
  segmentWrap: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  segmentInner: {
    flexDirection: "row"
  },
  segmentButton: {
    flex: 1,
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 8
  },
  segmentText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted
  },
  segmentTextActive: {
    color: colors.text
  },
  segmentUnderline: {
    marginTop: 8,
    width: 28,
    height: 2,
    borderRadius: 999,
    backgroundColor: "transparent"
  },
  segmentUnderlineActive: {
    backgroundColor: colors.accent
  },
  smartImageFallback: {
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.surfaceAlt
  },
  smartImageLabel: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: "600"
  }
});
