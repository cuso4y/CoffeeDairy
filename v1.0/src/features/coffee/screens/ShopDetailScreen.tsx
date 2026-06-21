import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Alert, View } from "react-native";
import { ImageGalleryEditor } from "../../../components/common/ImageGalleryEditor";
import { Card, EmptyState, EntityRow, Header, HeaderBackButton, ImageTile, MetaRow, Screen, Section, TextButton } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { checkinsForShop, imageById, productPurchaseCount, productsForShop, shopGalleryImages, shopVisitCount } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ShopDetail">;

export function ShopDetailScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const shop = data.shops.find((row) => row.id === route.params.id);
  if (!shop) return <Missing title="店铺不存在" onBack={navigation.goBack} />;

  const cover = imageById(data, shop.coverImageId);
  const products = productsForShop(data, shop.id);
  const checkins = checkinsForShop(data, shop.id);
  const galleryImages = shopGalleryImages(data, shop.id);

  return (
    <Screen>
      <Header
        title={shop.name}
        subtitle={shop.address}
        left={<HeaderBackButton onPress={() => navigation.goBack()} />}
        right={<TextButton onPress={() => navigation.navigate("EditShop", { id: shop.id })}>编辑</TextButton>}
      />
      <ImageTile source={cover?.source} ratio={1.65} />
      <Card>
        <MetaRow icon="location-outline" label="区域" value={`${shop.city} ${shop.area}`} />
        <MetaRow icon="cafe-outline" label="访问" value={`${shopVisitCount(data, shop.id)} 次`} />
        <MetaRow icon="reader-outline" label="备注" value={shop.note || "暂无备注"} />
      </Card>
      <Section title="商品" trailing={<TextButton onPress={() => navigation.navigate("EditProduct", { shopId: shop.id })}>新增</TextButton>}>
        {products.length ? products.map((product) => (
          <EntityRow
            key={product.id}
            title={product.name}
            subtitle={`${product.price || "未记录价格"} · ${productPurchaseCount(data, product.id)} 次`}
            source={imageById(data, product.coverImageId)?.source}
            onPress={() => navigation.navigate("ProductDetail", { id: product.id })}
          />
        )) : <EmptyState icon="cafe-outline" title="还没有商品" body="为这家店添加喝过的咖啡或想尝试的饮品。" />}
      </Section>
      <Section title="图片库" trailing={<TextButton onPress={() => navigation.navigate("EditShop", { id: shop.id })}>管理</TextButton>}>
        <ImageGalleryEditor
          images={galleryImages}
          emptyTitle="还没有店铺图片"
          emptyBody="在店铺编辑页添加图片，或在打卡中上传店景图片。"
        />
      </Section>
      <Section title="打卡记录">
        {checkins.length ? checkins.map((checkin) => (
          <EntityRow key={checkin.id} title={`${checkin.date} ${checkin.time}`} subtitle={checkin.note} onPress={() => navigation.navigate("CheckinDetail", { id: checkin.id })} />
        )) : <EmptyState icon="calendar-outline" title="还没有打卡" body="新增一次到店记录后会出现在这里。" />}
      </Section>
      <TextButton
        tone="danger"
        onPress={() => Alert.alert("删除店铺", "会移除店铺和所属商品，历史打卡会保留并显示为已删除店铺。", [{ text: "取消" }, { text: "删除", style: "destructive", onPress: () => { actions.deleteShop(shop.id); navigation.goBack(); } }])}
      >
        删除店铺
      </TextButton>
    </Screen>
  );
}

function Missing({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <Screen>
      <Header title={title} left={<HeaderBackButton onPress={onBack} />} />
      <Card><View><TextButton onPress={onBack}>回到上一页</TextButton></View></Card>
    </Screen>
  );
}
