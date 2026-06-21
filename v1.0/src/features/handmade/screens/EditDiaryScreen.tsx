import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, View } from "react-native";
import { Card, Chip, EmptyState, Field, Header, HeaderBackButton, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { pickImageAsset } from "../../../services/images/imageService";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById } from "../../../store/selectors";
import { ImageAsset, RecordImageRef } from "../../../types/coffee";
import { RootStackParamList } from "../../../types/navigation";
import { isDateKey, isTimeKey, nowTime, todayKey } from "../../../utils/date";

type Props = NativeStackScreenProps<RootStackParamList, "EditDiary">;
const diaryImageTags = ["器具", "咖啡豆", "手冲过程", "成品"];

export function EditDiaryScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const existing = route.params.id ? data.diaries.find((row) => row.id === route.params.id) : undefined;
  const [title, setTitle] = useState(existing?.title ?? "");
  const [date, setDate] = useState(existing?.date ?? todayKey());
  const [time, setTime] = useState(existing?.time ?? nowTime());
  const [bean, setBean] = useState(existing?.bean ?? "");
  const [gear, setGear] = useState(existing?.gear ?? "");
  const [method, setMethod] = useState(existing?.method ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [imageRefs, setImageRefs] = useState<RecordImageRef[]>(() => hydrateImageRefs(data.images, existing?.imageRefs, existing?.imageIds ?? []));
  const [reviewIds, setReviewIds] = useState(existing?.reviewIds ?? []);
  const selectedImages = imageRefs
    .map((ref, index) => ({ ref, index, image: imageById(data, ref.imageId) }))
    .filter((item): item is { ref: RecordImageRef; index: number; image: NonNullable<ReturnType<typeof imageById>> } => Boolean(item.image));
  const selectedReviews = reviewIds.map((id) => data.reviews.find((review) => review.id === id)).filter((review): review is NonNullable<typeof review> => Boolean(review));

  function toggleReview(id: string) {
    setReviewIds((prev) => {
      const removing = prev.includes(id);
      if (removing) {
        setImageRefs((refs) => refs.map((ref) => ref.linkedReviewId === id ? { ...ref, linkedReviewId: undefined } : ref));
        return prev.filter((row) => row !== id);
      }
      return [...prev, id];
    });
  }

  async function addImage() {
    const image = await pickImageAsset(["手作"], "process");
    if (!image) return;
    if (imageRefs.some((ref) => ref.imageId === image.id)) {
      Alert.alert("图片已存在", "这张图片已经添加到本次日记。");
      return;
    }
    actions.addImage(image);
    setImageRefs((prev) => [...prev, { imageId: image.id, tags: defaultDiaryTags(image), createdAt: image.createdAt }]);
  }

  function toggleImageTag(index: number, tag: string) {
    setImageRefs((prev) => prev.map((ref, itemIndex) => {
      if (itemIndex !== index) return ref;
      const hasTag = ref.tags.includes(tag);
      const tags = hasTag ? ref.tags.filter((item) => item !== tag) : [...ref.tags, tag];
      return (tag === "器具" || tag === "咖啡豆") && hasTag ? { ...ref, tags, linkedReviewId: undefined } : { ...ref, tags };
    }));
  }

  function linkReview(index: number, reviewId: string) {
    setImageRefs((prev) => prev.map((ref, itemIndex) => itemIndex === index ? { ...ref, linkedReviewId: ref.linkedReviewId === reviewId ? undefined : reviewId } : ref));
  }

  function removeImage(index: number) {
    setImageRefs((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  }

  function save() {
    const normalizedDate = date.trim();
    const normalizedTime = time.trim();
    const normalizedImageRefs = imageRefs.map((ref) => ({
      ...ref,
      tags: uniqueStrings(ref.tags),
      linkedReviewId: ref.linkedReviewId && reviewIds.includes(ref.linkedReviewId) ? ref.linkedReviewId : undefined
    }));
    if (!title.trim()) {
      Alert.alert("需要标题", "请给这条手作记录一个标题。");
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
    if (normalizedImageRefs.some((ref) => (ref.tags.includes("器具") || ref.tags.includes("咖啡豆")) && !ref.linkedReviewId)) {
      Alert.alert("需要关联评测", "标记为器具或咖啡豆的图片需要选择本次日记中的一个评测物品。");
      return;
    }
    const beanReviewId = selectedReviews.find((review) => review.category.includes("咖啡豆"))?.id ?? "";
    const gearReviewId = selectedReviews.find((review) => review.category.includes("器具"))?.id ?? "";
    const diary = actions.saveDiary({ ...existing, title, date: normalizedDate, time: normalizedTime, bean, gear, reviewIds, beanReviewId, gearReviewId, method, combo: `${gear}${gear && method ? " + " : ""}${method}`, imageIds: normalizedImageRefs.map((ref) => ref.imageId), imageRefs: normalizedImageRefs, note });
    navigation.replace("DiaryDetail", { id: diary.id });
  }

  function remove() {
    if (!existing) return;
    Alert.alert("删除日记", "这条手作日记会被移除，关联评测会保留。", [
      { text: "取消" },
      { text: "删除", style: "destructive", onPress: () => { actions.deleteDiary(existing.id); navigation.navigate("MainTabs"); } }
    ]);
  }

  return (
    <Screen>
      <Header title={existing ? "编辑日记" : "新增日记"} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton tone="primary" onPress={save}>保存</TextButton>} />
      <Field label="标题" value={title} onChangeText={setTitle} />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}><Field label="日期" value={date} onChangeText={setDate} /></View>
        <View style={{ flex: 1 }}><Field label="时间" value={time} onChangeText={setTime} /></View>
      </View>
      <Field label="豆子" value={bean} onChangeText={setBean} />
      <Field label="器具" value={gear} onChangeText={setGear} />
      <Field label="方法" value={method} onChangeText={setMethod} />
      <Section title="关联评测">
        {data.reviews.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {data.reviews.map((review) => (
              <Chip key={review.id} label={`${review.category.replace("评测", "")} · ${review.name}`} selected={reviewIds.includes(review.id)} onPress={() => toggleReview(review.id)} />
            ))}
          </View>
        ) : <EmptyState icon="reader-outline" title="还没有评测" body="新增评测后，可以把豆子或器具关联到这条日记。" />}
      </Section>
      <Section title="图片" trailing={<TextButton onPress={addImage}>添加</TextButton>}>
        {selectedImages.length ? (
          selectedImages.map(({ ref, index, image }) => {
            const candidates = linkedReviewCandidates(selectedReviews, ref.tags);
            return (
              <Card key={ref.imageId}>
                <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                  <ImageTile source={image.source} size={74} label={ref.tags[0]} />
                  <View style={{ flex: 1, gap: 8 }}>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                      {diaryImageTags.map((tag) => <Chip key={tag} label={tag} selected={ref.tags.includes(tag)} onPress={() => toggleImageTag(index, tag)} />)}
                    </View>
                    {ref.tags.includes("器具") || ref.tags.includes("咖啡豆") ? (
                      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                        {candidates.length ? candidates.map((review) => (
                          <Chip key={review.id} label={review.name} selected={ref.linkedReviewId === review.id} onPress={() => linkReview(index, review.id)} />
                        )) : <Chip label="请先选择匹配评测" />}
                      </View>
                    ) : null}
                  </View>
                </View>
                <TextButton tone="danger" onPress={() => removeImage(index)}>移除图片</TextButton>
              </Card>
            );
          })
        ) : <EmptyState icon="image-outline" title="还没有图片" body="点击添加从相册选择图片。" />}
      </Section>
      <Field label="记录" value={note} onChangeText={setNote} multiline />
      {existing ? <TextButton tone="danger" onPress={remove}>删除日记</TextButton> : null}
    </Screen>
  );
}

function hydrateImageRefs(images: ImageAsset[], refs: RecordImageRef[] | undefined, ids: string[]) {
  if (refs?.length) return refs;
  return ids.map((imageId) => {
    const image = images.find((item) => item.id === imageId);
    return { imageId, tags: defaultDiaryTags(image), createdAt: image?.createdAt ?? new Date().toISOString() };
  });
}

function defaultDiaryTags(image: ImageAsset | undefined) {
  const tags = uniqueStrings(image?.tags).filter((tag) => diaryImageTags.includes(tag));
  return tags.length ? tags : ["手冲过程"];
}

function linkedReviewCandidates(reviews: Array<{ id: string; name: string; category: string }>, tags: string[]) {
  if (tags.includes("器具") && tags.includes("咖啡豆")) return reviews.filter((review) => review.category.includes("器具") || review.category.includes("咖啡豆"));
  if (tags.includes("器具")) return reviews.filter((review) => review.category.includes("器具"));
  if (tags.includes("咖啡豆")) return reviews.filter((review) => review.category.includes("咖啡豆"));
  return [];
}

function uniqueStrings(values: string[] | undefined) {
  return Array.from(new Set((values ?? []).map((value) => value.trim()).filter(Boolean)));
}
