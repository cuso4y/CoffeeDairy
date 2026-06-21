import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, Chip, EmptyState, EntityRow, Header, ImageTile, Screen, Section, TextButton, textStyles } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { groupedCheckins, imageById } from "../../../store/selectors";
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
      <Header
        title="CoffeeDairy"
        subtitle="记录探店、饮品和每一次值得回味的咖啡时刻"
        right={<TextButton onPress={() => navigation.navigate("EditShop", {})}>新店铺</TextButton>}
      />

      <View style={styles.segment}>
        <Chip label="打卡" selected={tab === "timeline"} onPress={() => setTab("timeline")} />
        <Chip label="店铺" selected={tab === "shops"} onPress={() => setTab("shops")} />
      </View>

      {tab === "timeline" ? (
        Object.keys(groups).length ? (
          Object.entries(groups).map(([month, checkins]) => (
            <Section key={month} title={month}>
              {checkins.map((checkin) => {
                const shop = data.shops.find((row) => row.id === checkin.shopId);
                const cover = imageById(data, shop?.coverImageId);
                const productNames = data.products.filter((product) => checkin.productIds.includes(product.id)).map((product) => product.name).join(" / ");
                return (
                  <Card key={checkin.id}>
                    <Pressable style={styles.timelineCard} onPress={() => navigation.navigate("CheckinDetail", { id: checkin.id })}>
                      <View style={styles.dateBlock}>
                        <Text style={styles.dateDay}>{checkin.date.slice(5).replace("-", ".")}</Text>
                        <Text style={textStyles.subtitle}>{checkin.time}</Text>
                      </View>
                      <ImageTile source={cover?.source} size={64} />
                      <View style={styles.timelineText}>
                        <Text style={styles.entityTitle}>{shop?.name ?? "已删除店铺"}</Text>
                        <Text style={textStyles.subtitle} numberOfLines={1}>{productNames || "未关联商品"}</Text>
                        <Text style={textStyles.body} numberOfLines={2}>{checkin.note}</Text>
                      </View>
                    </Pressable>
                  </Card>
                );
              })}
            </Section>
          ))
        ) : (
          <EmptyState title="还没有打卡记录" body="点击底部新增按钮开始记录。" />
        )
      ) : (
        <Section title="常去店铺">
          {data.shops.map((shop) => {
            const cover = imageById(data, shop.coverImageId);
            return (
              <EntityRow
                key={shop.id}
                title={shop.name}
                subtitle={`${shop.area} · ${shop.visits} 次访问`}
                source={cover?.source}
                onPress={() => navigation.navigate("ShopDetail", { id: shop.id })}
              />
            );
          })}
        </Section>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: "row", gap: 8 },
  timelineCard: { flexDirection: "row", alignItems: "center", gap: 12 },
  dateBlock: { width: 46, gap: 2 },
  dateDay: { fontSize: 14, fontWeight: "800", color: ui.colors.text },
  timelineText: { flex: 1, gap: 4 },
  entityTitle: { fontSize: 15, fontWeight: "800", color: ui.colors.text }
});
