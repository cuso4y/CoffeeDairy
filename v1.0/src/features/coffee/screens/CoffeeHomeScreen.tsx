import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, Chip, EmptyState, EntityRow, ImageTile, Screen, Section } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { groupedCheckins, imageById, shopVisitCount } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";
import { ui } from "../../../theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function CoffeeHomeScreen() {
  const navigation = useNavigation<Navigation>();
  const { data } = useCoffee();
  const [tab, setTab] = useState<"timeline" | "shops">("timeline");
  const groups = useMemo(() => groupedCheckins(data), [data]);

  return (
    <Screen>
      <View style={styles.topTabs}>
        <TopTab label="打卡" selected={tab === "timeline"} onPress={() => setTab("timeline")} />
        <TopTab label="店铺" selected={tab === "shops"} onPress={() => setTab("shops")} />
      </View>

      {tab === "timeline" ? (
        Object.keys(groups).length ? (
          Object.entries(groups).map(([month, checkins]) => (
            <View key={month} style={styles.sectionBlock}>
              <Text style={styles.monthTitle}>{month}</Text>
              <View style={styles.timelineGroup}>
                {checkins.map((checkin, index) => {
                const shop = data.shops.find((row) => row.id === checkin.shopId);
                const cover = imageById(data, shop?.coverImageId);
                return (
                  <View key={checkin.id} style={styles.timelineEntry}>
                    <View style={styles.timelineDateCol}>
                      <Text style={styles.timelineDate}>{checkin.date.slice(5).replace("-", ".")}</Text>
                      <Text style={styles.timelineClock}>{checkin.time}</Text>
                    </View>
                    <View style={styles.timelineAxis}>
                      <View style={styles.timelineDot} />
                      {index !== checkins.length - 1 ? <View style={styles.timelineAxisLine} /> : null}
                    </View>
                    <Card style={styles.timelineCard}>
                      <Pressable style={styles.timelineShopSection} onPress={() => shop ? navigation.navigate("ShopDetail", { id: shop.id }) : undefined}>
                        <ImageTile source={cover?.source} size={68} />
                        <View style={styles.timelineInfo}>
                          <Text style={styles.timelineShopName} numberOfLines={1}>{shop?.name ?? (checkin.shopSnapshotName || "已删除店铺")}</Text>
                          <Text style={styles.timelineArea} numberOfLines={1}>{shop?.area || "历史打卡"}</Text>
                        </View>
                        <View style={styles.timelineShopAction}>
                          <Text style={styles.shopActionText}>查看店铺</Text>
                          <Ionicons name="chevron-forward" size={14} color={ui.colors.subtext} />
                        </View>
                      </Pressable>
                      <View style={styles.timelineDivider} />
                      <Pressable style={styles.timelineCheckinSection} onPress={() => navigation.navigate("CheckinDetail", { id: checkin.id })}>
                        <Ionicons name="cafe-outline" size={16} color={ui.colors.coffee} />
                        <Text style={styles.timelineCheckinText}>查看本次打卡</Text>
                        <Ionicons name="chevron-forward" size={14} color={ui.colors.coffee} />
                      </Pressable>
                    </Card>
                  </View>
                );
                })}
                      </View>
            </View>
          ))
        ) : (
          <EmptyState title="还没有打卡记录" body="点击底部新增按钮开始记录。" />
        )
      ) : (
        <Section title="常去店铺">
          {data.shops.length ? data.shops.map((shop) => {
            const cover = imageById(data, shop.coverImageId);
            return (
              <EntityRow
                key={shop.id}
                title={shop.name}
                subtitle={`${shop.area} · ${shopVisitCount(data, shop.id)} 次访问`}
                source={cover?.source}
                onPress={() => navigation.navigate("ShopDetail", { id: shop.id })}
              />
            );
          }) : <EmptyState icon="storefront-outline" title="还没有店铺" body="点击右上角新店铺开始建立你的咖啡地图。" />}
        </Section>
      )}
    </Screen>
  );
}

function TopTab({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.topTabButton}>
      <Text style={[styles.topTabText, selected && styles.topTabTextActive]}>{label}</Text>
      <View style={[styles.topTabLine, selected && styles.topTabLineActive]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topTabs: {
    minHeight: 72,
    marginHorizontal: -ui.spacing.page,
    marginTop: -12,
    borderBottomWidth: 1,
    borderBottomColor: ui.colors.border,
    flexDirection: "row",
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
    fontWeight: "700"
  },
  topTabLine: {
    width: 38,
    height: 4,
    borderRadius: 2,
    marginTop: 10,
    backgroundColor: "transparent"
  },
  topTabLineActive: {
    backgroundColor: ui.colors.red
  },
  sectionBlock: {
    gap: 12
  },
  monthTitle: {
    fontSize: ui.typography.heading,
    fontWeight: "600",
    color: ui.colors.text
  },
  timelineGroup: {
    gap: 10
  },
  timelineEntry: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 8
  },
  timelineDateCol: {
    width: 44,
    paddingTop: 18,
    gap: 2
  },
  timelineDate: {
    fontSize: 13,
    color: ui.colors.text
  },
  timelineClock: {
    fontSize: 12,
    color: ui.colors.subtext
  },
  timelineAxis: {
    width: 12,
    alignItems: "center",
    paddingTop: 22
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: ui.colors.coffee,
    backgroundColor: ui.colors.card
  },
  timelineAxisLine: {
    width: 1,
    flex: 1,
    marginTop: 6,
    backgroundColor: ui.colors.border
  },
  timelineCard: {
    flex: 1,
    overflow: "hidden"
  },
  timelineShopSection: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10
  },
  timelineShopAction: {
    alignItems: "flex-end",
    gap: 2
  },
  shopActionText: {
    fontSize: 11,
    color: ui.colors.subtext
  },
  timelineDivider: {
    height: 1,
    backgroundColor: ui.colors.border
  },
  timelineCheckinSection: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  timelineCheckinText: {
    flex: 1,
    marginLeft: 6,
    fontSize: ui.typography.body,
    color: ui.colors.text
  },
  timelineInfo: {
    flex: 1,
    gap: 5,
    justifyContent: "center"
  },
  timelineShopName: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
    color: ui.colors.text
  },
  timelineArea: {
    fontSize: 12,
    color: ui.colors.subtext
  }
});
