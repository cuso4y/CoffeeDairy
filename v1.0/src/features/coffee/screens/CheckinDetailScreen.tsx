import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Alert, Pressable, View } from "react-native";
import { Card, EmptyState, EntityRow, Header, HeaderBackButton, ImageTile, MetaRow, Screen, Section, TextButton } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById } from "../../../store/selectors";
import { Checkin } from "../../../types/coffee";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "CheckinDetail">;

export function CheckinDetailScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const checkin = data.checkins.find((row) => row.id === route.params.id);
  if (!checkin) return <Screen><Header title="打卡不存在" left={<HeaderBackButton onPress={() => navigation.goBack()} />} /></Screen>;

  const shop = data.shops.find((row) => row.id === checkin.shopId);
  const products = data.products.filter((row) => checkin.productIds.includes(row.id));
  const gallery = imageRefsForCheckin(checkin).map((ref) => ({ ref, image: imageById(data, ref.imageId) })).filter((item): item is { ref: ReturnType<typeof imageRefsForCheckin>[number]; image: NonNullable<ReturnType<typeof imageById>> } => Boolean(item.image));
  const previewImages = gallery.map(({ ref, image }) => ({
    id: `checkin-${checkin.id}-${image.id}`,
    imageId: image.id,
    source: image.source,
    title: shop?.name ?? "打卡图片",
    subtitle: `${checkin.date} ${checkin.time}`,
    group: checkin.date,
    type: "咖啡店" as const,
    tags: ref.tags,
    target: { type: "checkin" as const, id: checkin.id }
  }));

  return (
    <Screen>
      <Header title="打卡详情" subtitle={`${checkin.date} ${checkin.time}`} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton onPress={() => navigation.navigate("EditCheckin", { id: checkin.id })}>编辑</TextButton>} />
      {shop ? (
        <EntityRow title={shop.name} subtitle={shop.address} source={imageById(data, shop.coverImageId)?.source} onPress={() => navigation.navigate("ShopDetail", { id: shop.id })} />
      ) : (
        <EntityRow title={checkin.shopSnapshotName || "已删除店铺"} subtitle="历史打卡，原店铺已删除" />
      )}
      <Card>
        <MetaRow icon="time-outline" label="时间" value={`${checkin.date} ${checkin.time}`} />
        <MetaRow icon="reader-outline" label="评价" value={checkin.note || "暂无评价"} />
      </Card>
      <Section title="商品">
        {products.length ? products.map((product) => (
          <EntityRow key={product.id} title={product.name} subtitle={product.price} source={imageById(data, product.coverImageId)?.source} onPress={() => navigation.navigate("ProductDetail", { id: product.id })} />
        )) : <EmptyState icon="cafe-outline" title="未关联商品" body="编辑打卡后可以补充这次喝到的商品。" />}
      </Section>
      <Section title="图片">
        {gallery.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {gallery.map(({ ref, image }, index) => (
            <Pressable key={image.id} onPress={() => navigation.navigate("ImagePreview", { images: previewImages, index })}>
              <ImageTile source={image.source} size={82} label={ref.tags[0]} />
            </Pressable>
            ))}
          </View>
        ) : <EmptyState icon="image-outline" title="还没有图片" body="编辑打卡后可以补充照片。" />}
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

function imageRefsForCheckin(checkin: Checkin) {
  return checkin.imageRefs.length ? checkin.imageRefs : checkin.imageIds.map((imageId) => ({ imageId, tags: [] as string[], createdAt: checkin.createdAt }));
}
