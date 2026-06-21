import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, View } from "react-native";
import { ImageGalleryEditor } from "../../../components/common/ImageGalleryEditor";
import { Chip, Field, Header, HeaderBackButton, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { pickImageAsset } from "../../../services/images/imageService";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";
import { isDateKey, todayKey } from "../../../utils/date";

type Props = NativeStackScreenProps<RootStackParamList, "EditReview">;
const reviewCategories = ["器具评测", "咖啡豆评测", "咖啡液评测", "咖啡粉评测", "成品咖啡评测"];

export function EditReviewScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const existing = route.params.id ? data.reviews.find((row) => row.id === route.params.id) : undefined;
  const [name, setName] = useState(existing?.name ?? "");
  const [brand, setBrand] = useState(existing?.brand ?? "");
  const [category, setCategory] = useState(existing?.category ?? "器具评测");
  const [channel, setChannel] = useState(existing?.channel ?? "");
  const [channelLink, setChannelLink] = useState(existing?.channelLink ?? "");
  const [price, setPrice] = useState(existing?.price ?? "");
  const [date, setDate] = useState(existing?.date ?? todayKey());
  const [note, setNote] = useState(existing?.note ?? "");
  const [coverImageId, setCoverImageId] = useState<string | undefined>(existing?.coverImageId ?? data.images.find((image) => image.kind === "gear")?.id);
  const [imageIds, setImageIds] = useState(() => uniqueImageIds([...(existing?.imageIds ?? []), existing?.coverImageId ?? data.images.find((image) => image.kind === "gear")?.id]));
  const [ratingValues, setRatingValues] = useState(() => makeRatingState(category, existing?.ratings));
  const ratingLabels = ratingLabelsForCategory(category);
  const galleryImages = imageIds.map((id) => imageById(data, id)).filter((image): image is NonNullable<typeof image> => Boolean(image));

  async function pickCoverImage() {
    const image = await pickImageAsset(["评测"], "review");
    if (!image) return;
    actions.addImage(image);
    setCoverImageId(image.id);
    setImageIds((prev) => uniqueImageIds([image.id, ...prev]));
  }

  async function addGalleryImage() {
    const image = await pickImageAsset(["评测"], "review");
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

  function selectCategory(nextCategory: string) {
    setCategory(nextCategory);
    setRatingValues((prev) => makeRatingState(nextCategory, Object.entries(prev).map(([label, value]) => [label, Number(value)])));
  }

  function save() {
    const normalizedDate = date.trim();
    if (!name.trim()) {
      Alert.alert("需要名称", "请填写评测对象名称。");
      return;
    }
    if (price.trim() && !isPriceLike(price)) {
      Alert.alert("价格格式不正确", "价格请填写数字，可带货币符号，例如 88 或 ¥88。");
      return;
    }
    if (!isDateKey(normalizedDate)) {
      Alert.alert("购买时间格式不正确", "请使用 YYYY-MM-DD 格式，例如 2026-06-08。");
      return;
    }
    if (channelLink.trim() && !isValidUrl(channelLink)) {
      Alert.alert("渠道链接不正确", "请填写完整 URL，例如 https://example.com。");
      return;
    }
    const ratings = ratingLabels.map((label) => [label, Number(ratingValues[label])] as [string, number]);
    if (ratings.some(([, value]) => !Number.isFinite(value) || value < 1 || value > 5)) {
      Alert.alert("评分格式不正确", "评分请填写 1 到 5 之间的数字。");
      return;
    }
    const normalizedImageIds = uniqueImageIds([coverImageId, ...imageIds]);
    const review = actions.saveReview({ ...existing, name, brand, category, channel, channelLink, price, date: normalizedDate, coverImageId, imageIds: normalizedImageIds, note, ratings });
    navigation.replace("ReviewDetail", { id: review.id });
  }

  function remove() {
    if (!existing) return;
    Alert.alert("删除评测", "评测会被移除，相关日记会保留，并自动清理这条评测引用。", [
      { text: "取消" },
      { text: "删除", style: "destructive", onPress: () => { actions.deleteReview(existing.id); navigation.goBack(); } }
    ]);
  }

  return (
    <Screen>
      <Header title={existing ? "编辑评测" : "新增评测"} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton tone="primary" onPress={save}>保存</TextButton>} />
      <ImageTile source={imageById(data, coverImageId)?.source} ratio={1.6} />
      <TextButton onPress={pickCoverImage}>选择图片</TextButton>
      <Section title="类别">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {reviewCategories.map((item) => <Chip key={item} label={item.replace("评测", "")} selected={category === item} onPress={() => selectCategory(item)} />)}
        </View>
      </Section>
      <Field label="名称" value={name} onChangeText={setName} />
      <Field label="品牌" value={brand} onChangeText={setBrand} />
      <Section title="评分">
        {ratingLabels.map((label) => (
          <Field
            key={label}
            label={label}
            value={ratingValues[label] ?? "4"}
            onChangeText={(value) => setRatingValues((prev) => ({ ...prev, [label]: value }))}
            placeholder="1-5"
          />
        ))}
      </Section>
      <Field label="购买渠道" value={channel} onChangeText={setChannel} />
      <Field label="渠道链接" value={channelLink} onChangeText={setChannelLink} placeholder="https://example.com" />
      <Field label="价格" value={price} onChangeText={setPrice} />
      <Field label="购买时间" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
      <Field label="结论" value={note} onChangeText={setNote} multiline />
      <Section title="图片库" trailing={<TextButton onPress={addGalleryImage}>添加</TextButton>}>
        <ImageGalleryEditor
          images={galleryImages}
          coverImageId={coverImageId}
          emptyTitle="还没有评测图片"
          emptyBody="添加开箱、器具、豆袋或成品图片后，会显示在评测图库。"
          onSetCover={setCoverImageId}
          onRemove={removeGalleryImage}
        />
      </Section>
      {existing ? <TextButton tone="danger" onPress={remove}>删除评测</TextButton> : null}
    </Screen>
  );
}

function ratingLabelsForCategory(category: string) {
  if (category.includes("咖啡豆")) return ["气味", "浓缩", "美式", "奶咖", "手冲", "整体评价"];
  if (category.includes("器具")) return ["易用性", "品质做工", "清洁难度", "性价比", "推荐度"];
  return ["风味", "性价比", "便捷度"];
}

function makeRatingState(category: string, ratings: Array<[string, number]> | undefined) {
  const existingRatings = new Map((ratings ?? []).map(([label, value]) => [label, String(value)]));
  return Object.fromEntries(ratingLabelsForCategory(category).map((label) => [label, existingRatings.get(label) ?? "4"]));
}

function isPriceLike(value: string) {
  return /^\s*[¥$]?\s*\d+(\.\d{1,2})?\s*$/.test(value);
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function uniqueImageIds(values: Array<string | undefined>) {
  return Array.from(new Set(values.filter(Boolean))) as string[];
}
