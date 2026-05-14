import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "../theme";

export function ComposeScreen({ navigation }: NativeStackScreenProps<any>) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => navigation.goBack()} />
      <Text style={[styles.caption, { marginBottom: 10 + insets.bottom + 180 }]}>弹出菜单</Text>
      <View style={[styles.panel, { marginBottom: insets.bottom + 110 }]}>
        <Pressable style={styles.action} onPress={() => navigation.replace("CheckinEdit")}>
          <Ionicons name="cafe-outline" size={34} color={colors.text} />
          <Text style={styles.actionTitle}>店铺打卡</Text>
          <Text style={styles.actionDesc}>记录探店、饮品和心情</Text>
        </Pressable>
        <View style={styles.divider} />
        <Pressable style={styles.action} onPress={() => navigation.replace("DiaryEdit")}>
          <Ionicons name="flask-outline" size={34} color={colors.text} />
          <Text style={styles.actionTitle}>手作记录</Text>
          <Text style={styles.actionDesc}>记录器具、豆子和灵感</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(20, 16, 12, 0.24)",
    justifyContent: "flex-end",
    paddingHorizontal: spacing.xl
  },
  caption: {
    position: "absolute",
    left: spacing.xl,
    color: colors.text,
    fontSize: 14,
    fontWeight: "700"
  },
  panel: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
    overflow: "hidden"
  },
  action: {
    flex: 1,
    minHeight: 122,
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  divider: {
    width: 1,
    backgroundColor: colors.border
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text
  },
  actionDesc: {
    fontSize: 11,
    color: colors.muted
  }
});
