import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Alert, Pressable, View } from "react-native";
import { Card, EntityRow, Header, ImageTile, MetaRow, Screen, Section, TextButton, textStyles } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "CheckinDetail">;

export function CheckinDetailScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const checkin = data.checkins.find((row) => row.id === route.params.id);
  if (!checkin) return <Screen><Header title="打卡不存在" right={<TextButton onPress={navigation.goBack}>返回</TextButton>} /></Screen>;

  const shop = data.shops.find((row) => row.id === checkin.shopId);
  const products = data.products.filter((row) => checkin.productIds.includes(row.id));
  const gallery = checkin.imageIds.map((id) => imageById(data, id)).filter(Boolean);

  return (
    <Screen>
      <Header title="打卡详情" subtitle={`${checkin.date} ${checkin.time}`} right={<TextButton onPress={() => navigation.navigate("EditCheckin", { id: checkin.id })}>编辑</TextButton>} />
      {shop ? <EntityRow title={shop.name} subtitle={shop.address} source={imageById(data, shop.coverImageId)?.source} onPress={() => navigation.navigate("ShopDetail", { id: shop.id })} /> : null}
      <Card>
        <MetaRow icon="time-outline" label="时间" value={`${checkin.date} ${checkin.time}`} />
        <MetaRow icon="reader-outline" label="评价" value={checkin.note || "暂无评价"} />
      </Card>
      <Section title="商品">
        {products.map((product) => (
          <EntityRow key={product.id} title={product.name} subtitle={product.price} source={imageById(data, product.coverImageId)?.source} onPress={() => navigation.navigate("ProductDetail", { id: product.id })} />
        ))}
      </Section>
      <Section title="图片">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {gallery.map((image, index) => image ? (
            <Pressable key={image.id} onPress={() => navigation.navigate("ImagePreview", { images: gallery.map((item) => ({ id: `checkin-${checkin.id}-${item!.id}`, imageId: item!.id, source: item!.source, title: shop?.name ?? "打卡图片", subtitle: `${checkin.date} ${checkin.time}`, group: checkin.date, type: "咖啡店", tags: item!.tags, target: { type: "checkin", id: checkin.id } })), index })}>
              <ImageTile source={image.source} size={82} />
            </Pressable>
          ) : null)}
        </View>
      </Section>
      <TextButton
        tone="danger"
        onPress={() => Alert.alert("删除打卡", "这条打卡会被移除，图片资产会保留。", [{ text: "取消" }, { text: "删除", style: "destructive", onPress: () => { actions.deleteCheckin(checkin.id); navigation.goBack(); } }])}
      >
        删除打卡
      </TextButton>
    </Screen>
  );
}
