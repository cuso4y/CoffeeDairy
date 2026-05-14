import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Chip, Screen, SmartImage } from "../../components/UI";
import { formatDateTime, formatMonthKey } from "../../lib/format";
import { getStoredImageUri } from "../../lib/imageStore";
import { useAppStore } from "../../store/AppStore";
import { getProductByToken, getShopByToken, getVisitCount } from "../../store/selectors";
import { colors, spacing } from "../../theme";

export function CafeFootprintScreen() {
  const navigation = useNavigation<any>();
  const { state } = useAppStore();
  const grouped = useMemo(() => {
    const ordered = [...state.checkins].sort((a, b) => b.visitedAt.localeCompare(a.visitedAt));
    return ordered.reduce<Record<string, typeof ordered>>((acc, item) => {
      const key = formatMonthKey(item.visitedAt);
      acc[key] = [...(acc[key] || []), item];
      return acc;
    }, {});
  }, [state.checkins]);

  return (
    <Screen topInset={false}>
      {Object.entries(grouped).map(([month, items]) => (
        <View key={month} style={styles.block}>
          <Text style={styles.monthTitle}>{month}</Text>
          <View style={styles.timelineList}>
            {items.map((checkin) => {
              const shop = getShopByToken(state, checkin.shopToken);
              const thumb = checkin.images[0]?.path || getProductByToken(state, checkin.productTokens[0])?.image || shop?.titleImage;
              return (
                <Pressable key={checkin.token} style={styles.timelineRow} onPress={() => navigation.navigate("CheckinDetail", { token: checkin.token })}>
                  <View style={styles.timeCol}>
                    <Text style={styles.dayText}>{checkin.visitedAt.slice(5, 10).replace("-", ".")}</Text>
                    <Text style={styles.timeText}>{checkin.visitedAt.slice(11, 16)}</Text>
                  </View>
                  <SmartImage uri={getStoredImageUri(thumb)} style={styles.timelineThumb} icon="cafe-outline" />
                  <View style={styles.timelineInfo}>
                    <Text numberOfLines={1} style={styles.rowTitle}>{shop?.name || checkin.shopSnapshotName || "历史打卡"}</Text>
                    <Text numberOfLines={1} style={styles.rowSub}>{shop ? `${shop.address.city}${shop.address.detail}` : checkin.note}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </Screen>
  );
}

export function CafeShopScreen() {
  const navigation = useNavigation<any>();
  const { state } = useAppStore();
  const [area, setArea] = useState("全部地区");
  const areas = ["全部地区", ...new Set(state.shops.map((shop) => `${shop.address.city}`))];
  const shops = area === "全部地区" ? state.shops : state.shops.filter((shop) => shop.address.city === area);

  return (
    <Screen topInset={false}>
      <View style={styles.toolbar}>
        <Pressable style={styles.selectLike}>
          <Text style={styles.selectText}>{area}</Text>
          <Ionicons name="chevron-down" size={14} color={colors.muted} />
        </Pressable>
        <Pressable style={styles.selectLike}>
          <Text style={styles.selectText}>按时间</Text>
          <Ionicons name="chevron-down" size={14} color={colors.muted} />
        </Pressable>
      </View>
      <View style={styles.filterMenu}>
        {areas.slice(0, 4).map((item) => (
          <Chip key={item} label={item} active={item === area} onPress={() => setArea(item)} />
        ))}
      </View>
      <View style={styles.shopGrid}>
        {shops.map((shop) => (
          <Pressable key={shop.token} style={styles.shopCard} onPress={() => navigation.navigate("ShopDetail", { token: shop.token })}>
            <SmartImage uri={getStoredImageUri(shop.titleImage)} style={styles.shopCover} icon="storefront-outline" />
            <View style={styles.shopMeta}>
              <Text numberOfLines={1} style={styles.shopName}>{shop.name}</Text>
              <Text numberOfLines={1} style={styles.shopAddress}>{`${shop.address.city}${shop.address.detail}`}</Text>
              <Text style={styles.shopCount}>{getVisitCount(state, shop.token)} 次访问</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.md
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text
  },
  timelineList: {
    gap: spacing.md
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10
  },
  timeCol: {
    width: 50,
    gap: 2
  },
  dayText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text
  },
  timeText: {
    fontSize: 12,
    color: colors.muted
  },
  timelineThumb: {
    width: 56,
    height: 56,
    borderRadius: 10
  },
  timelineInfo: {
    flex: 1,
    gap: 4
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text
  },
  rowSub: {
    fontSize: 12,
    color: colors.muted
  },
  toolbar: {
    flexDirection: "row",
    gap: spacing.sm
  },
  selectLike: {
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  selectText: {
    fontSize: 12,
    color: colors.text
  },
  filterRow: {
    gap: spacing.md
  },
  filterMenu: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  shopGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md
  },
  shopCard: {
    width: "30.5%",
    gap: 6
  },
  shopCover: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8
  },
  shopMeta: {
    gap: 2
  },
  shopName: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text
  },
  shopAddress: {
    fontSize: 11,
    color: colors.muted
  },
  shopCount: {
    display: "none"
  }
});
