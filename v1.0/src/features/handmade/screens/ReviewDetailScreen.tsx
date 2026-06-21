import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Alert, Linking } from "react-native";
import { ImageGalleryEditor } from "../../../components/common/ImageGalleryEditor";
import { Card, EmptyState, EntityRow, Header, HeaderBackButton, ImageTile, MetaRow, Screen, Section, TextButton } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { diariesForReview, imageById, reviewGalleryImages } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ReviewDetail">;

export function ReviewDetailScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const review = data.reviews.find((row) => row.id === route.params.id);
  if (!review) return <Screen><Header title="评测不存在" left={<HeaderBackButton onPress={() => navigation.goBack()} />} /></Screen>;
  const relatedDiaries = diariesForReview(data, review.id);
  const galleryImages = reviewGalleryImages(data, review.id);

  return (
    <Screen>
      <Header title={review.name} subtitle={review.category} left={<HeaderBackButton onPress={() => navigation.goBack()} />} right={<TextButton onPress={() => navigation.navigate("EditReview", { id: review.id })}>编辑</TextButton>} />
      <ImageTile source={imageById(data, review.coverImageId)?.source} ratio={1.55} />
      <Card>
        <MetaRow icon="business-outline" label="品牌" value={review.brand || "未记录"} />
        <MetaRow icon="storefront-outline" label="渠道" value={review.channel || "未记录"} />
        <MetaRow icon="calendar-outline" label="购买时间" value={review.date || "未记录"} />
        <MetaRow icon="cash-outline" label="价格" value={review.price || "未记录"} />
        <MetaRow icon="reader-outline" label="结论" value={review.note || "暂无结论"} />
        {review.channelLink ? <TextButton onPress={() => openChannelLink(review.channelLink)}>打开渠道链接</TextButton> : null}
      </Card>
      <Section title="评分">
        {review.ratings.map(([label, value], index) => <MetaRow key={`${label}-${index}`} label={label} value={`${value.toFixed(1)} / 5`} />)}
      </Section>
      <Section title="图片库" trailing={<TextButton onPress={() => navigation.navigate("EditReview", { id: review.id })}>管理</TextButton>}>
        <ImageGalleryEditor
          images={galleryImages}
          emptyTitle="还没有评测图片"
          emptyBody="在评测编辑页添加图片，或在手作日记图片中关联这条评测。"
        />
      </Section>
      <Section title="关联日记">
        {relatedDiaries.length ? relatedDiaries.map((diary) => (
          <EntityRow
            key={diary.id}
            title={diary.title}
            subtitle={`${diary.date} ${diary.time}`}
            source={imageById(data, diary.imageIds[0])?.source}
            onPress={() => navigation.navigate("DiaryDetail", { id: diary.id })}
          />
        )) : <EmptyState icon="book-outline" title="还没有关联日记" body="在手作日记里关联这条评测后，会显示在这里。" />}
      </Section>
      <TextButton
        tone="danger"
        onPress={() => Alert.alert("删除评测", "评测会被移除，相关日记会保留，并自动清理这条评测引用。", [{ text: "取消" }, { text: "删除", style: "destructive", onPress: () => { actions.deleteReview(review.id); navigation.goBack(); } }])}
      >
        删除评测
      </TextButton>
    </Screen>
  );
}

async function openChannelLink(url: string) {
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert("无法打开链接", "这个渠道链接暂时无法打开。");
      return;
    }
    await Linking.openURL(url);
  } catch {
    Alert.alert("打开链接失败", "请稍后再试。");
  }
}
