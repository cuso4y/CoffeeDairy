import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Alert, View } from "react-native";
import { EmptyState, EntityRow, Header, HeaderBackButton, ImageTile, MetaRow, Screen, Section, TextButton } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById, reviewsForDiary } from "../../../store/selectors";
import { Diary } from "../../../types/coffee";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "DiaryDetail">;

export function DiaryDetailScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const diary = data.diaries.find((row) => row.id === route.params.id);
  if (!diary) return <Screen><Header title="日记不存在" left={<HeaderBackButton onPress={() => navigation.goBack()} />} /></Screen>;
  const images = imageRefsForDiary(diary).map((ref) => ({ ref, image: imageById(data, ref.imageId) })).filter((item): item is { ref: ReturnType<typeof imageRefsForDiary>[number]; image: NonNullable<ReturnType<typeof imageById>> } => Boolean(item.image));
  const linkedReviews = reviewsForDiary(data, diary);
  const beanReview = data.reviews.find((review) => review.id === diary.beanReviewId);
  const gearReview = data.reviews.find((review) => review.id === diary.gearReviewId);

  return (
    <Screen>
      <Header title={diary.title} subtitle={`${diary.date} ${diary.time}`} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton onPress={() => navigation.navigate("EditDiary", { id: diary.id })}>编辑</TextButton>} />
      <Section title="冲煮组合">
        <MetaRow icon="leaf-outline" label="豆子" value={beanReview?.name || diary.bean || "未记录"} />
        <MetaRow icon="construct-outline" label="器具" value={gearReview?.name || diary.gear || "未记录"} />
        <MetaRow icon="water-outline" label="方法" value={diary.method || "未记录"} />
        <MetaRow icon="reader-outline" label="记录" value={diary.note || "暂无记录"} />
      </Section>
      <Section title="关联评测">
        {linkedReviews.length ? linkedReviews.map((review) => (
          <EntityRow
            key={review.id}
            title={review.name}
            subtitle={review.category}
            source={imageById(data, review.coverImageId)?.source}
            onPress={() => navigation.navigate("ReviewDetail", { id: review.id })}
          />
        )) : <EmptyState icon="reader-outline" title="还没有关联评测" body="编辑日记后可以关联豆子或器具评测。" />}
      </Section>
      <Section title="图片">
        {images.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {images.map(({ ref, image }) => <ImageTile key={image.id} source={image.source} size={86} label={ref.tags[0]} />)}
          </View>
        ) : <EmptyState icon="image-outline" title="还没有图片" body="编辑日记后可以补充手作照片。" />}
      </Section>
      <TextButton
        tone="danger"
        onPress={() => Alert.alert("删除日记", "这条手作日记会被移除。", [{ text: "取消" }, { text: "删除", style: "destructive", onPress: () => { actions.deleteDiary(diary.id); navigation.goBack(); } }])}
      >
        删除日记
      </TextButton>
    </Screen>
  );
}

function imageRefsForDiary(diary: Diary) {
  return diary.imageRefs.length ? diary.imageRefs : diary.imageIds.map((imageId) => ({ imageId, tags: [] as string[], createdAt: diary.createdAt }));
}
