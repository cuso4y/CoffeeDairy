import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ui } from "../../../theme";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Compose">;

export function ComposeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => navigation.goBack()} />
      <View style={[styles.panel, { marginBottom: Math.max(insets.bottom, 12) + 96 }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeButton}>
          <Ionicons name="chevron-back" size={18} color={ui.colors.text} />
          <Text style={styles.closeText}>返回</Text>
        </Pressable>
        <ActionCard
          icon="cafe-outline"
          title="店铺打卡"
          subtitle="记录探店、饮品和心情"
          onPress={() => navigation.replace("EditCheckin", {})}
        />
        <View style={styles.divider} />
        <ActionCard
          icon="flask-outline"
          title="手作记录"
          subtitle="记录器具、豆子和灵感"
          onPress={() => navigation.replace("EditDiary", {})}
        />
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
      <View style={styles.actionText}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 28,
    backgroundColor: "rgba(28, 22, 18, 0.14)"
  },
  panel: {
    borderRadius: ui.radius.xl,
    backgroundColor: ui.colors.soft,
    padding: 14,
    gap: 10,
    shadowColor: ui.colors.shadowFloat,
    shadowOpacity: 1,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 16 },
    elevation: 6
  },
  closeButton: {
    alignSelf: "flex-start",
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 4
  },
  closeText: {
    fontSize: 13,
    color: ui.colors.text,
    fontWeight: "500"
  },
  divider: {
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
  actionText: {
    flex: 1,
    gap: 4
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: ui.colors.text
  },
  actionSubtitle: {
    fontSize: ui.typography.helper,
    color: ui.colors.subtext
  }
});
