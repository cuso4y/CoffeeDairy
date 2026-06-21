import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Alert } from "react-native";
import { ImageGalleryEditor } from "../../../components/common/ImageGalleryEditor";
import { Card, EmptyState, EntityRow, Header, HeaderBackButton, ImageTile, MetaRow, Screen, Section, TextButton } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById, productGalleryImages, productPurchaseCount } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ProductDetail">;

export function ProductDetailScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const product = data.products.find((row) => row.id === route.params.id);
  if (!product) return <Screen><Header title="商品不存在" left={<HeaderBackButton onPress={() => navigation.goBack()} />} /></Screen>;

  const shop = data.shops.find((row) => row.id === product.shopId);
  const checkins = data.checkins.filter((checkin) => checkin.productIds.includes(product.id));
  const cover = imageById(data, product.coverImageId);
  const galleryImages = productGalleryImages(data, product.id);

  return (
    <Screen>
      <Header title={product.name} subtitle={shop?.name} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton onPress={() => navigation.navigate("EditProduct", { id: product.id })}>编辑</TextButton>} />
      <ImageTile source={cover?.source} ratio={1.45} />
      <Card>
        <MetaRow icon="cash-outline" label="价格" value={product.price || "未记录"} />
        <MetaRow icon="bag-outline" label="购买" value={`${productPurchaseCount(data, product.id)} 次`} />
        <MetaRow icon="pricetag-outline" label="标签" value={product.tags.join("、") || "未标记"} />
      </Card>
      <Section title="图片库" trailing={<TextButton onPress={() => navigation.navigate("EditProduct", { id: product.id })}>管理</TextButton>}>
        <ImageGalleryEditor
          images={galleryImages}
          emptyTitle="还没有商品图片"
          emptyBody="在商品编辑页添加图片，或在打卡图片中关联这个商品。"
        />
      </Section>
      <Section title="相关打卡">
        {checkins.length ? checkins.map((checkin) => (
          <EntityRow key={checkin.id} title={`${checkin.date} ${checkin.time}`} subtitle={checkin.note || "暂无评价"} onPress={() => navigation.navigate("CheckinDetail", { id: checkin.id })} />
        )) : <EmptyState icon="calendar-outline" title="还没有相关打卡" body="在打卡里选择这个商品后会显示到这里。" />}
      </Section>
      <TextButton
        tone="danger"
        onPress={() => Alert.alert("删除商品", "会从相关打卡中移除该商品。", [{ text: "取消" }, { text: "删除", style: "destructive", onPress: () => { actions.deleteProduct(product.id); navigation.goBack(); } }])}
      >
        删除商品
      </TextButton>
    </Screen>
  );
}
