import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, View } from "react-native";
import { ImageGalleryEditor } from "../../../components/common/ImageGalleryEditor";
import { Field, Header, HeaderBackButton, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { pickImageAsset } from "../../../services/images/imageService";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "EditShop">;

export function EditShopScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const existing = route.params.id ? data.shops.find((row) => row.id === route.params.id) : undefined;
  const [name, setName] = useState(existing?.name ?? "");
  const [address, setAddress] = useState(existing?.address ?? "");
  const [province, setProvince] = useState(existing?.province ?? "");
  const [city, setCity] = useState(existing?.city ?? "上海");
  const [area, setArea] = useState(existing?.area ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [coverImageId, setCoverImageId] = useState<string | undefined>(existing?.coverImageId ?? data.images[0]?.id);
  const [imageIds, setImageIds] = useState(() => uniqueImageIds([...(existing?.imageIds ?? []), existing?.coverImageId ?? data.images[0]?.id]));
  const cover = imageById(data, coverImageId);
  const galleryImages = imageIds.map((id) => imageById(data, id)).filter((image): image is NonNullable<typeof image> => Boolean(image));

  async function pickCoverImage() {
    const image = await pickImageAsset(["店景"], "shop");
    if (!image) return;
    actions.addImage(image);
    setCoverImageId(image.id);
    setImageIds((prev) => uniqueImageIds([image.id, ...prev]));
  }

  async function addGalleryImage() {
    const image = await pickImageAsset(["店景"], "shop");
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
    if (!name.trim()) {
      Alert.alert("需要店铺名", "请先填写店铺名称。");
      return;
    }
    const normalizedImageIds = uniqueImageIds([coverImageId, ...imageIds]);
    const shop = actions.saveShop({
      ...existing,
      name,
      address,
      city,
      province,
      area,
      coverImageId,
      imageIds: normalizedImageIds,
      note
    });
    if (route.params.returnToCheckinDraft) {
      navigation.replace("EditCheckin", { draft: route.params.returnToCheckinDraft, createdShopId: shop.id });
      return;
    }
    navigation.replace("ShopDetail", { id: shop.id });
  }

  function remove() {
    if (!existing) return;
    Alert.alert("删除店铺", "会移除店铺和所属商品，历史打卡会保留并显示为已删除店铺。", [
      { text: "取消" },
      { text: "删除", style: "destructive", onPress: () => { actions.deleteShop(existing.id); navigation.navigate("MainTabs"); } }
    ]);
  }

  return (
    <Screen>
      <Header title={existing ? "编辑店铺" : "新增店铺"} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton tone="primary" onPress={save}>保存</TextButton>} />
      <ImageTile source={cover?.source} ratio={1.7} />
      <TextButton onPress={pickCoverImage}>选择封面图</TextButton>
      <Field label="店铺名" value={name} onChangeText={setName} />
      <Field label="地址" value={address} onChangeText={setAddress} />
      <Field label="省份" value={province} onChangeText={setProvince} placeholder="如 上海市、浙江省" />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}><Field label="城市" value={city} onChangeText={setCity} /></View>
        <View style={{ flex: 1 }}><Field label="区域" value={area} onChangeText={setArea} /></View>
      </View>
      <Field label="备注" value={note} onChangeText={setNote} multiline />
      <Section title="图片库" trailing={<TextButton onPress={addGalleryImage}>添加</TextButton>}>
        <ImageGalleryEditor
          images={galleryImages}
          coverImageId={coverImageId}
          emptyTitle="还没有店铺图片"
          emptyBody="添加店铺环境、门头或菜单图片后，会显示在店铺图库。"
          onSetCover={setCoverImageId}
          onRemove={removeGalleryImage}
        />
      </Section>
      {existing ? <TextButton tone="danger" onPress={remove}>删除店铺</TextButton> : null}
    </Screen>
  );
}

function uniqueImageIds(values: Array<string | undefined>) {
  return Array.from(new Set(values.filter(Boolean))) as string[];
}
