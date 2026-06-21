import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useState } from "react";
import { Alert, View } from "react-native";
import { Card, Chip, EmptyState, Field, Header, HeaderBackButton, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { pickImageAsset } from "../../../services/images/imageService";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById, productsForShop } from "../../../store/selectors";
import { ImageAsset, RecordImageRef } from "../../../types/coffee";
import { RootStackParamList } from "../../../types/navigation";
import { isDateKey, isTimeKey, nowTime, todayKey } from "../../../utils/date";

type Props = NativeStackScreenProps<RootStackParamList, "EditCheckin">;
const checkinImageTags = ["人物", "店景", "商品名"];

export function EditCheckinScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const existing = route.params.id ? data.checkins.find((row) => row.id === route.params.id) : undefined;
  const draft = route.params.draft;
  const [date, setDate] = useState(draft?.date ?? existing?.date ?? todayKey());
  const [time, setTime] = useState(draft?.time ?? existing?.time ?? nowTime());
  const [shopId, setShopId] = useState(route.params.createdShopId ?? draft?.shopId ?? existing?.shopId ?? data.shops[0]?.id);
  const [productIds, setProductIds] = useState(() => {
    if (route.params.createdShopId) return [];
    const ids = draft?.productIds ?? existing?.productIds ?? [];
    return route.params.createdProductId && !ids.includes(route.params.createdProductId) ? [...ids, route.params.createdProductId] : ids;
  });
  const [imageRefs, setImageRefs] = useState<RecordImageRef[]>(() => {
    const refs = hydrateImageRefs(data.images, draft?.imageRefs ?? existing?.imageRefs, draft?.imageIds ?? existing?.imageIds ?? []);
    return route.params.createdShopId ? refs.map((ref) => ({ ...ref, linkedProductId: undefined })) : refs;
  });
  const [note, setNote] = useState(draft?.note ?? existing?.note ?? "");
  const products = useMemo(() => productsForShop(data, shopId), [data, shopId]);
  const selectedImages = imageRefs
    .map((ref, index) => ({ ref, index, image: imageById(data, ref.imageId) }))
    .filter((item): item is { ref: RecordImageRef; index: number; image: NonNullable<ReturnType<typeof imageById>> } => Boolean(item.image));
  const selectedProductIds = new Set(productIds);
  const selectedProducts = products.filter((product) => selectedProductIds.has(product.id));

  async function addImage() {
    const image = await pickImageAsset(["打卡"], "process");
    if (!image) return;
    if (imageRefs.some((ref) => ref.imageId === image.id)) {
      Alert.alert("图片已存在", "这张图片已经添加到本次打卡。");
      return;
    }
    actions.addImage(image);
    setImageRefs((prev) => [...prev, { imageId: image.id, tags: defaultCheckinTags(image), createdAt: image.createdAt }]);
  }

  function toggleProduct(id: string) {
    setProductIds((prev) => {
      const removing = prev.includes(id);
      if (removing) {
        setImageRefs((refs) => refs.map((ref) => ref.linkedProductId === id ? { ...ref, linkedProductId: undefined } : ref));
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  }

  function toggleImageTag(index: number, tag: string) {
    setImageRefs((prev) => prev.map((ref, itemIndex) => {
      if (itemIndex !== index) return ref;
      const hasTag = ref.tags.includes(tag);
      const tags = hasTag ? ref.tags.filter((item) => item !== tag) : [...ref.tags, tag];
      return tag === "商品名" && hasTag ? { ...ref, tags, linkedProductId: undefined } : { ...ref, tags };
    }));
  }

  function linkProduct(index: number, productId: string) {
    setImageRefs((prev) => prev.map((ref, itemIndex) => itemIndex === index ? { ...ref, linkedProductId: ref.linkedProductId === productId ? undefined : productId } : ref));
  }

  function removeImage(index: number) {
    setImageRefs((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  }

  function makeCheckinDraft() {
    return {
      id: existing?.id,
      date,
      time,
      shopId,
      productIds,
      imageIds: imageRefs.map((ref) => ref.imageId),
      imageRefs,
      note
    };
  }

  function save() {
    const normalizedDate = date.trim();
    const normalizedTime = time.trim();
    const normalizedImageRefs = imageRefs.map((ref) => ({
      ...ref,
      tags: uniqueStrings(ref.tags),
      linkedProductId: ref.linkedProductId && productIds.includes(ref.linkedProductId) ? ref.linkedProductId : undefined
    }));
    if (!shopId) {
      Alert.alert("需要店铺", "请先选择打卡店铺。");
      return;
    }
    if (!isDateKey(normalizedDate)) {
      Alert.alert("日期格式不正确", "请使用 YYYY-MM-DD 格式，例如 2026-06-08。");
      return;
    }
    if (!isTimeKey(normalizedTime)) {
      Alert.alert("时间格式不正确", "请使用 HH:mm 格式，例如 09:30。");
      return;
    }
    if (normalizedImageRefs.some((ref) => ref.tags.includes("商品名") && !ref.linkedProductId)) {
      Alert.alert("需要关联商品", "标记为商品名的图片需要选择本次打卡中的一个商品。");
      return;
    }
    const checkin = actions.saveCheckin({ ...existing, date: normalizedDate, time: normalizedTime, shopId, productIds, imageIds: normalizedImageRefs.map((ref) => ref.imageId), imageRefs: normalizedImageRefs, note });
    navigation.replace("CheckinDetail", { id: checkin.id });
  }

  function remove() {
    if (!existing) return;
    Alert.alert("删除打卡", "这条打卡会被移除，店铺和商品会保留。", [
      { text: "取消" },
      { text: "删除", style: "destructive", onPress: () => { actions.deleteCheckin(existing.id); navigation.navigate("MainTabs"); } }
    ]);
  }

  return (
    <Screen>
      <Header title={existing ? "编辑打卡" : "新增打卡"} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton tone="primary" onPress={save}>保存</TextButton>} />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}><Field label="日期" value={date} onChangeText={setDate} /></View>
        <View style={{ flex: 1 }}><Field label="时间" value={time} onChangeText={setTime} /></View>
      </View>
      <Section title="店铺">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {data.shops.map((shop) => <Chip key={shop.id} label={shop.name} selected={shop.id === shopId} onPress={() => { setShopId(shop.id); setProductIds([]); setImageRefs((refs) => refs.map((ref) => ({ ...ref, linkedProductId: undefined }))); }} />)}
          <Chip label="新建店铺" onPress={() => navigation.navigate("EditShop", { returnToCheckinDraft: makeCheckinDraft() })} />
        </View>
      </Section>
      <Section title="商品">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {products.map((product) => <Chip key={product.id} label={product.name} selected={productIds.includes(product.id)} onPress={() => toggleProduct(product.id)} />)}
          {shopId ? (
            <Chip
              label="新增商品"
              onPress={() => navigation.navigate("EditProduct", { shopId, returnToCheckinDraft: makeCheckinDraft() })}
            />
          ) : null}
        </View>
      </Section>
      <Section title="图片" trailing={<TextButton onPress={addImage}>添加</TextButton>}>
        {selectedImages.length ? (
          selectedImages.map(({ ref, index, image }) => (
            <Card key={ref.imageId}>
              <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                <ImageTile source={image.source} size={74} label={ref.tags[0]} />
                <View style={{ flex: 1, gap: 8 }}>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {checkinImageTags.map((tag) => <Chip key={tag} label={tag} selected={ref.tags.includes(tag)} onPress={() => toggleImageTag(index, tag)} />)}
                  </View>
                  {ref.tags.includes("商品名") ? (
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                      {selectedProducts.length ? selectedProducts.map((product) => (
                        <Chip key={product.id} label={product.name} selected={ref.linkedProductId === product.id} onPress={() => linkProduct(index, product.id)} />
                      )) : <Chip label="请先选择商品" />}
                    </View>
                  ) : null}
                </View>
              </View>
              <TextButton tone="danger" onPress={() => removeImage(index)}>移除图片</TextButton>
            </Card>
          ))
        ) : <EmptyState icon="image-outline" title="还没有图片" body="点击添加从相册选择图片。" />}
      </Section>
      <Field label="评价" value={note} onChangeText={setNote} multiline />
      {existing ? <TextButton tone="danger" onPress={remove}>删除打卡</TextButton> : null}
    </Screen>
  );
}

function hydrateImageRefs(images: ImageAsset[], refs: RecordImageRef[] | undefined, ids: string[]) {
  if (refs?.length) return refs;
  return ids.map((imageId) => {
    const image = images.find((item) => item.id === imageId);
    return { imageId, tags: defaultCheckinTags(image), createdAt: image?.createdAt ?? new Date().toISOString() };
  });
}

function defaultCheckinTags(image: ImageAsset | undefined) {
  const tags = uniqueStrings(image?.tags).filter((tag) => checkinImageTags.includes(tag));
  return tags.length ? tags : ["店景"];
}

function uniqueStrings(values: string[] | undefined) {
  return Array.from(new Set((values ?? []).map((value) => value.trim()).filter(Boolean)));
}
