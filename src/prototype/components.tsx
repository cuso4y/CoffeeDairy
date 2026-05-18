import { Ionicons } from "@expo/vector-icons";
import { PropsWithChildren, ReactNode } from "react";
import { Image, ImageSourcePropType, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ui } from "./theme";

export function AppShell({ children }: PropsWithChildren) {
  return (
    <View style={styles.stage}>
      <View style={styles.canvas}>{children}</View>
    </View>
  );
}

export function BottomNav({
  active,
  onSelect,
  onAdd
}: {
  active: "coffee" | "handmade" | "calendar" | "gallery";
  onSelect: (tab: "coffee" | "handmade" | "calendar" | "gallery") => void;
  onAdd: () => void;
}) {
  const insets = useSafeAreaInsets();
  const items = [
    { key: "coffee" as const, label: "咖啡店", icon: "home" as const },
    { key: "handmade" as const, label: "手作", icon: "heart-outline" as const },
    { key: "calendar" as const, label: "日历", icon: "calendar-outline" as const },
    { key: "gallery" as const, label: "图库", icon: "images-outline" as const }
  ];

  return (
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.footerInner}>
        {items.slice(0, 2).map((item) => (
          <NavItem key={item.key} label={item.label} icon={item.icon} active={active === item.key} onPress={() => onSelect(item.key)} />
        ))}
        <Pressable onPress={onAdd} style={styles.addButton}>
          <Ionicons name="add" size={24} color="white" />
        </Pressable>
        {items.slice(2).map((item) => (
          <NavItem key={item.key} label={item.label} icon={item.icon} active={active === item.key} onPress={() => onSelect(item.key)} />
        ))}
      </View>
    </View>
  );
}

function NavItem({
  label,
  icon,
  active,
  onPress
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.navItem}>
      <Ionicons name={icon} size={18} color={active ? ui.colors.red : ui.colors.subtext} />
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
    </Pressable>
  );
}

export function FloatingAddMenu({
  visible,
  onClose,
  onSelect
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (kind: "checkin" | "diary") => void;
}) {
  if (!visible) return null;

  return (
    <View style={styles.menuOverlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={styles.menuPanel}>
        <ActionCard icon="cafe-outline" title="店铺打卡" subtitle="记录探店、饮品和心情" onPress={() => onSelect("checkin")} />
        <View style={styles.menuDivider} />
        <ActionCard icon="flask-outline" title="手作记录" subtitle="记录器具、豆子和灵感" onPress={() => onSelect("diary")} />
      </View>
    </View>
  );
}

function ActionCard({
  icon,
  title,
  subtitle,
  onPress
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.actionCard}>
      <Ionicons name={icon} size={30} color={ui.colors.coffee} />
      <View style={{ gap: 4 }}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

export function TopTabs({
  items,
  active,
  onChange
}: {
  items: Array<{ key: string; label: string }>;
  active: string;
  onChange: (key: string) => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.topTabs, { paddingTop: insets.top + 6 }]}>
      {items.map((item) => {
        const focused = item.key === active;
        return (
          <Pressable key={item.key} onPress={() => onChange(item.key)} style={styles.topTabButton}>
            <Text style={[styles.topTabText, focused && styles.topTabTextActive]}>{item.label}</Text>
            <View style={[styles.topTabLine, focused && styles.topTabLineActive]} />
          </Pressable>
        );
      })}
    </View>
  );
}

export function PageHeader({
  title,
  left,
  onLeft,
  rightText,
  onRightText,
  rightIcons
}: {
  title?: string;
  left?: "back" | string;
  onLeft?: () => void;
  rightText?: string;
  onRightText?: () => void;
  rightIcons?: Array<{ icon: keyof typeof Ionicons.glyphMap; onPress: () => void }>;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <View style={styles.headerSide}>
        {left === "back" ? (
          <Pressable onPress={onLeft} style={styles.headerIcon}>
            <Ionicons name="chevron-back" size={18} color={ui.colors.text} />
          </Pressable>
        ) : left ? (
          <Pressable onPress={onLeft}>
            <Text style={styles.headerAction}>{left}</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.headerTitle}>{title || ""}</Text>
      <View style={[styles.headerSide, { justifyContent: "flex-end" }]}>
        {rightIcons?.map((item) => (
          <Pressable key={item.icon} onPress={item.onPress} style={styles.headerIcon}>
            <Ionicons name={item.icon} size={16} color={ui.colors.text} />
          </Pressable>
        ))}
        {rightText ? (
          <Pressable onPress={onRightText}>
            <Text style={styles.headerAction}>{rightText}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function ImageTile({
  source,
  width,
  ratio = 1,
  label
}: {
  source: ImageSourcePropType;
  width?: number;
  ratio?: number;
  label?: string;
}) {
  const frameStyle: ViewStyle = width ? { width, height: width / ratio } : { width: "100%" as const, aspectRatio: ratio };

  return (
    <View style={[styles.tileWrap, width ? { width } : null]}>
      <View style={[styles.imageFrame, frameStyle]}>
        <Image source={source} style={styles.imageTile} resizeMode="cover" />
      </View>
      {label ? <Text style={styles.tileLabel}>{label}</Text> : null}
    </View>
  );
}

export function DeleteButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.deleteButton}>
      <Ionicons name="trash-outline" size={15} color={ui.colors.red} />
      <Text style={styles.deleteLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    backgroundColor: ui.colors.bg,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingVertical: 10
  },
  canvas: {
    width: "100%",
    maxWidth: ui.size.canvasWidth,
    flex: 1,
    minHeight: ui.size.canvasMinHeight,
    backgroundColor: ui.colors.bg,
    position: "relative",
    overflow: "hidden",
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "#f1e7dd",
    shadowColor: ui.colors.shadowFloat,
    shadowOpacity: 0.9,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingHorizontal: 12,
    zIndex: 20
  },
  footerInner: {
    width: "100%",
    height: ui.size.footer,
    backgroundColor: ui.colors.card,
    borderWidth: 1,
    borderColor: ui.colors.border,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    shadowColor: ui.colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    width: 54,
    minHeight: 44
  },
  navLabel: {
    fontSize: ui.typography.footer,
    color: ui.colors.subtext
  },
  navLabelActive: {
    color: ui.colors.red
  },
  addButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ui.colors.red,
    shadowColor: ui.colors.shadowFloat,
    shadowOpacity: 1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  menuOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    paddingHorizontal: 28,
    paddingBottom: 128,
    backgroundColor: "rgba(28, 22, 18, 0.14)"
  },
  menuPanel: {
    borderRadius: ui.radius.float,
    backgroundColor: ui.colors.soft,
    padding: 14,
    gap: 10,
    shadowColor: ui.colors.shadowFloat,
    shadowOpacity: 1,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 16 },
    elevation: 6
  },
  menuDivider: {
    height: 1,
    backgroundColor: ui.colors.border
  },
  actionCard: {
    minHeight: 64,
    borderRadius: 18,
    backgroundColor: ui.colors.card,
    borderWidth: 1,
    borderColor: ui.colors.border,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: ui.colors.text
  },
  actionSubtitle: {
    fontSize: ui.typography.helper,
    color: ui.colors.subtext
  },
  topTabs: {
    minHeight: ui.size.tab + 24,
    borderBottomWidth: 1,
    borderBottomColor: ui.colors.border,
    flexDirection: "row",
    paddingHorizontal: ui.spacing.page,
    backgroundColor: ui.colors.bg
  },
  topTabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 10,
    position: "relative"
  },
  topTabText: {
    fontSize: 14,
    color: ui.colors.subtext,
    fontWeight: "500"
  },
  topTabTextActive: {
    color: ui.colors.text,
    fontWeight: "600"
  },
  topTabLine: {
    marginTop: 10,
    height: 3,
    width: 42,
    borderRadius: 999,
    backgroundColor: "transparent"
  },
  topTabLineActive: {
    backgroundColor: ui.colors.red
  },
  header: {
    minHeight: 50,
    paddingHorizontal: ui.spacing.page,
    flexDirection: "row",
    alignItems: "center"
  },
  headerSide: {
    width: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: ui.typography.title,
    fontWeight: "600",
    color: ui.colors.text
  },
  headerAction: {
    fontSize: 13,
    fontWeight: "500",
    color: ui.colors.text
  },
  headerIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  card: {
    borderRadius: ui.radius.card,
    backgroundColor: ui.colors.card,
    borderWidth: 1,
    borderColor: ui.colors.border,
    padding: 12,
    gap: ui.spacing.card,
    shadowColor: ui.colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3
  },
  tileWrap: {
    gap: 6
  },
  imageFrame: {
    overflow: "hidden",
    borderRadius: ui.radius.image,
    backgroundColor: ui.colors.soft
  },
  imageTile: {
    width: "100%",
    height: "100%"
  },
  tileLabel: {
    fontSize: ui.typography.helper,
    color: ui.colors.subtext
  },
  deleteButton: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ui.colors.red + "40",
    backgroundColor: ui.colors.card,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6
  },
  deleteLabel: {
    fontSize: 13,
    color: ui.colors.red,
    fontWeight: "600"
  }
});
