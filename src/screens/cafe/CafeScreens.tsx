import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, EmptyState, OutlineButton, Screen, SelectField, SmartImage } from "../../components/UI";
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
      <OutlineButton label="新增打卡" onPress={() => navigation.navigate("CheckinEdit")} />
      {!state.checkins.length ? <EmptyState title="暂无打卡" description="点击新增打卡，记录第一杯咖啡。" /> : null}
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
  const [sortOrder, setSortOrder] = useState<"按时间" | "按名称">("按时间");
  const areas = ["全部地区", ...new Set(state.shops.map((shop) => `${shop.address.city}`))];
  const shops = (area === "全部地区" ? state.shops : state.shops.filter((shop) => shop.address.city === area))
    .slice()
    .sort((a, b) => (sortOrder === "按时间" ? b.createdAt.localeCompare(a.createdAt) : a.name.localeCompare(b.name, "zh-Hans-CN")));

  return (
    <Screen topInset={false}>
      <OutlineButton label="新增店铺" onPress={() => navigation.navigate("ShopEdit")} />
      <View style={styles.toolbar}>
        <SelectField value={area} options={areas.map((item) => ({ label: item, value: item }))} onChange={setArea} style={styles.toolbarSelect} />
        <SelectField
          value={sortOrder}
          options={[
            { label: "按时间", value: "按时间" },
            { label: "按名称", value: "按名称" }
          ]}
          onChange={setSortOrder}
          style={styles.toolbarSelect}
        />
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
      {!shops.length ? <EmptyState title="暂无店铺" description="添加店铺后，可以继续维护商品、图片和打卡记录。" /> : null}
    </Screen>
  );
}

export function CafeMapScreen() {
  const navigation = useNavigation<any>();
  const { state } = useAppStore();
  const located = state.shops.filter((shop) => typeof shop.address.latitude === "number" && typeof shop.address.longitude === "number");
  const unlocated = state.shops.filter((shop) => typeof shop.address.latitude !== "number" || typeof shop.address.longitude !== "number");

  return (
    <Screen topInset={false}>
      <Card style={styles.mapPanel}>
        <Text style={styles.mapTitle}>店铺地图</Text>
        <Text style={styles.mapHint}>当前版本使用本地坐标列表模拟地图标记；有经纬度的店铺会显示在这里。</Text>
        <View style={styles.mapCanvas}>
          {located.length ? located.map((shop, index) => {
            const left = 28 + (index * 82) % 190;
            const top = 42 + (index * 54) % 140;
            return (
              <Pressable key={shop.token} style={[styles.mapMarker, { left, top }]} onPress={() => navigation.navigate("ShopDetail", { token: shop.token })}>
                <Text numberOfLines={1} style={styles.mapMarkerText}>{shop.name}</Text>
              </Pressable>
            );
          }) : <EmptyState title="暂无定位店铺" description="编辑店铺并填写经纬度后，会在地图中显示。" />}
        </View>
      </Card>

      {unlocated.length ? (
        <View style={styles.block}>
          <Text style={styles.monthTitle}>未定位店铺</Text>
          {unlocated.map((shop) => (
            <Pressable key={shop.token} style={styles.timelineRow} onPress={() => navigation.navigate("ShopDetail", { token: shop.token })}>
              <SmartImage uri={getStoredImageUri(shop.titleImage)} style={styles.timelineThumb} icon="storefront-outline" />
              <View style={styles.timelineInfo}>
                <Text style={styles.rowTitle}>{shop.name}</Text>
                <Text style={styles.rowSub}>{`${shop.address.city}${shop.address.detail}`}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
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
  toolbarSelect: {
    flex: 1
  },
  shopGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md
  },
  shopCard: {
    width: "30%",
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
  },
  mapPanel: {
    gap: spacing.md
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text
  },
  mapHint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted
  },
  mapCanvas: {
    height: 260,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    overflow: "hidden"
  },
  mapMarker: {
    position: "absolute",
    maxWidth: 130,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.accent,
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  mapMarkerText: {
    fontSize: 12,
    fontWeight: "700",
    color: "white"
  }
});
