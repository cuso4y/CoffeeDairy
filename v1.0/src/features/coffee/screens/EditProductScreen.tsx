import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, View } from "react-native";
import { ImageGalleryEditor } from "../../../components/common/ImageGalleryEditor";
import { Chip, EmptyState, Field, Header, HeaderBackButton, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { pickImageAsset } from "../../../services/images/imageService";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "EditProduct">;

export function EditProductScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const existing = route.params.id ? data.products.find((row) => row.id === route.params.id) : undefined;
  const [shopId, setShopId] = useState(existing?.shopId ?? route.params.shopId ?? data.shops[0]?.id);
  const [name, setName] = useState(existing?.name ?? "");
  const [price, setPrice] = useState(existing?.price ?? "");
  const [tags, setTags] = useState(existing?.tags.join("、") ?? "");
  const [coverImageId, setCoverImageId] = useState<string | undefined>(existing?.coverImageId ?? data.images.find((image) => image.kind === "coffee")?.id);
  const [imageIds, setImageIds] = useState(() => uniqueImageIds([...(existing?.imageIds ?? []), existing?.coverImageId ?? data.images.find((image) => image.kind === "coffee")?.id]));
  const cover = imageById(data, coverImageId);
  const galleryImages = imageIds.map((id) => imageById(data, id)).filter((image): image is NonNullable<typeof image> => Boolean(image));

  async function pickCoverImage() {
    const image = await pickImageAsset(["商品名"], "coffee");
    if (!image) return;
    actions.addImage(image);
    setCoverImageId(image.id);
    setImageIds((prev) => uniqueImageIds([image.id, ...prev]));
  }

  async function addGalleryImage() {
    const image = await pickImageAsset(["商品名"], "coffee");
    if (!image) return;
    actions.addImage(image);
    setImageIds((prev) => uniqueImageIds([...prev, image.id]));
    setCoverImageId((current) => current || image.id);
  }

  function removeGalleryImage(imageId: string) {
    setImageIds((prev) => prev.filter((id) => id !== imageId));
    if (coverImageId === imageId) {
      setCoverImageId(imageIds.find((id) => id !== imageId));
    }
  }

  function save() {
    if (!shopId || !name.trim()) {
      Alert.alert("缺少信息", "商品需要关联店铺并填写名称。");
      return;
    }
    const normalizedImageIds = uniqueImageIds([coverImageId, ...imageIds]);
    const product = actions.saveProduct({
      ...existing,
      shopId,
      name,
      price,
      tags: tags.split("、").map((tag) => tag.trim()).filter(Boolean),
      coverImageId,
      imageIds: normalizedImageIds
    });
    if (route.params.returnToCheckinDraft) {
      navigation.replace("EditCheckin", { id: route.params.returnToCheckinDraft.id, draft: route.params.returnToCheckinDraft, createdProductId: product.id });
      return;
    }
    navigation.replace("ProductDetail", { id: product.id });
  }

  function remove() {
    if (!existing) return;
    Alert.alert("删除商品", "商品会被移除，相关打卡会保留并自动清理这件商品引用。", [
      { text: "取消" },
      { text: "删除", style: "destructive", onPress: () => { actions.deleteProduct(existing.id); navigation.navigate("MainTabs"); } }
    ]);
  }

  return (
    <Screen>
      <Header title={existing ? "编辑商品" : "新增商品"} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton tone="primary" onPress={save}>保存</TextButton>} />
      <ImageTile source={cover?.source} ratio={1.7} />
      <TextButton onPress={pickCoverImage}>选择商品图</TextButton>
      <Section title="所属店铺">
        {data.shops.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {data.shops.map((shop) => <Chip key={shop.id} label={shop.name} selected={shop.id === shopId} onPress={() => setShopId(shop.id)} />)}
          </View>
        ) : <EmptyState icon="storefront-outline" title="还没有店铺" body="请先新增店铺，再为店铺添加商品。" />}
      </Section>
      <Field label="商品名" value={name} onChangeText={setName} />
      <Field label="价格" value={price} onChangeText={setPrice} />
      <Field label="标签" value={tags} onChangeText={setTags} placeholder="用顿号分隔，如 推荐、奶咖" />
      <Section title="图片库" trailing={<TextButton onPress={addGalleryImage}>添加</TextButton>}>
        <ImageGalleryEditor
          images={galleryImages}
          coverImageId={coverImageId}
          emptyTitle="还没有商品图片"
          emptyBody="添加商品外观、杯身或菜单图片后，会显示在商品图库。"
          onSetCover={setCoverImageId}
          onRemove={removeGalleryImage}
        />
      </Section>
      {existing ? <TextButton tone="danger" onPress={remove}>删除商品</TextButton> : null}
    </Screen>
  );
}

function uniqueImageIds(values: Array<string | undefined>) {
  return Array.from(new Set(values.filter(Boolean))) as string[];
}
