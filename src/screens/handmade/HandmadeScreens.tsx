import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, Chip, EmptyState, Field, HelperText, Label, OutlineButton, PageHeader, Screen, SectionTitle, SmartImage } from "../../components/UI";
import { formatCurrency, formatDate, formatDateTime } from "../../lib/format";
import { getStoredImageUri } from "../../lib/imageStore";
import { useAppStore } from "../../store/AppStore";
import { filterReviewsByCategory, getAverageRating, getReviewByToken, getReviewDiaries } from "../../store/selectors";
import { HandmadeDiary, HandmadeReview, ReviewCategory } from "../../types";
import { colors, spacing } from "../../theme";

const reviewCategories: Array<ReviewCategory | "全部"> = ["全部", "器具", "咖啡豆", "咖啡液", "咖啡粉", "成品咖啡"];
const createToken = (prefix: string) => `${prefix}-${Date.now()}`;

function finishEdit(
  navigation: NativeStackScreenProps<any>["navigation"],
  fallbackRoute: string,
  params: Record<string, unknown>,
  shouldReturnToPrevious: boolean
) {
  if (shouldReturnToPrevious && navigation.canGoBack()) {
    navigation.goBack();
    return;
  }
  navigation.replace(fallbackRoute, params);
}

export function HandmadeReviewScreen() {
  const navigation = useNavigation<any>();
  const { state } = useAppStore();
  const [category, setCategory] = useState<ReviewCategory | "全部">("全部");
  const reviews = useMemo(() => filterReviewsByCategory(state.reviews, category), [category, state.reviews]);
  const categoryCounts = useMemo(
    () => reviewCategories.filter((item) => item !== "全部").map((item) => ({ key: item, count: state.reviews.filter((review) => review.category === item).length })),
    [state.reviews]
  );

  return (
    <Screen topInset={false}>
      <View style={styles.categoryTabs}>
        {reviewCategories.map((item) => (
          <Chip key={item} label={item} active={item === category} onPress={() => setCategory(item)} />
        ))}
      </View>
      <View style={styles.reviewList}>
        {categoryCounts.filter((item) => category === "全部" || item.key === category).map((item) => (
          <Pressable key={item.key} style={styles.simpleRow} onPress={() => setCategory(item.key)}>
            <View style={styles.rowLead}>
              <Ionicons name="flask-outline" size={18} color={colors.text} />
              <Text style={styles.rowLabel}>{`${item.key}评测`}</Text>
            </View>
            <View style={styles.rowTrail}>
              <Text style={styles.rowCount}>{item.count}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </View>
          </Pressable>
        ))}
      </View>
      <SectionTitle>评测列表</SectionTitle>
      {reviews.map((review) => {
        const score = getAverageRating(review);
        return (
          <Pressable key={review.token} style={styles.reviewCard} onPress={() => navigation.navigate("ReviewDetail", { token: review.token })}>
            <SmartImage uri={getStoredImageUri(review.image)} style={styles.reviewThumb} icon="cafe-outline" />
            <View style={styles.reviewInfo}>
              <Text numberOfLines={1} style={styles.rowLabel}>{review.name}</Text>
              <Text numberOfLines={1} style={styles.subLabel}>{review.brand || review.category}</Text>
            </View>
            <Text style={styles.rowCount}>{score ? score.toFixed(1) : "-"}</Text>
          </Pressable>
        );
      })}
    </Screen>
  );
}

export function HandmadeDiaryScreen() {
  const navigation = useNavigation<any>();
  const { state } = useAppStore();
  const diaries = [...state.diaries].sort((a, b) => b.brewedAt.localeCompare(a.brewedAt));

  return (
    <Screen topInset={false}>
      {diaries.map((diary) => {
        const bean = getReviewByToken(state, diary.beanToken);
        const gear = getReviewByToken(state, diary.gearToken);
        return (
          <Pressable key={diary.token} style={styles.diaryRow} onPress={() => navigation.navigate("DiaryDetail", { token: diary.token })}>
            <View style={styles.timeColumn}>
              <Text style={styles.dayShort}>{diary.brewedAt.slice(5, 10).replace("-", ".")}</Text>
              <Text style={styles.subLabel}>{diary.brewedAt.slice(11, 16)}</Text>
            </View>
            <View style={styles.reviewInfo}>
              <Text numberOfLines={1} style={styles.rowLabel}>{diary.note || "未命名日记"}</Text>
              <Text numberOfLines={1} style={styles.subLabel}>{`${gear?.name || "器具"} + ${bean?.name || "咖啡豆"}`}</Text>
            </View>
            <SmartImage uri={getStoredImageUri(diary.images[0]?.path)} style={styles.diaryThumb} icon="images-outline" />
          </Pressable>
        );
      })}
    </Screen>
  );
}

export function ReviewDetailScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state } = useAppStore();
  const token = route.params?.token as string;
  const review = getReviewByToken(state, token);

  if (!review) {
    return <EmptyState title="评测不存在" description="这条评测可能已经被删除。" />;
  }

  const diaries = getReviewDiaries(state, token);

  return (
    <View style={styles.page}>
      <PageHeader title="器具评测详情页" onBack={() => navigation.goBack()} rightIcons={[{ icon: "create-outline", onPress: () => navigation.navigate("ReviewEdit", { token }) }]} />
      <Screen topInset={false}>
        <View style={styles.headerBlock}>
          <Text style={styles.detailTitle}>{review.name}</Text>
          <Text style={styles.subLabel}>{review.brand || review.category}</Text>
        </View>
        <Card>
          <Label>购买信息</Label>
          <Text style={styles.bodyText}>{review.purchase.channel || "未填写渠道"}</Text>
          <Text style={styles.bodyText}>{formatCurrency(review.purchase.price)}</Text>
          <Text style={styles.bodyText}>{review.purchase.purchasedAt ? formatDate(review.purchase.purchasedAt) : "未填写购买时间"}</Text>
        </Card>
        <Card>
          <Label>评分维度</Label>
          {Object.entries(review.ratings).map(([key, value]) => (
            <View key={key} style={styles.rateRow}>
              <Text style={styles.bodyText}>{key}</Text>
              <Text style={styles.bodyText}>{"★".repeat(value || 0)}{"☆".repeat(Math.max(0, 5 - (value || 0)))}</Text>
            </View>
          ))}
        </Card>
        <Card>
          <Label>文字评价</Label>
          <Text style={styles.bodyText}>{review.note || "暂无评价"}</Text>
        </Card>
        <Card>
          <Label>关联日记</Label>
          {diaries.map((diary) => (
            <Pressable key={diary.token} style={styles.simpleRow} onPress={() => navigation.navigate("DiaryDetail", { token: diary.token })}>
              <Text style={styles.rowLabel}>{formatDateTime(diary.brewedAt)}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </Pressable>
          ))}
        </Card>
      </Screen>
    </View>
  );
}

export function DiaryDetailScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state } = useAppStore();
  const token = route.params?.token as string;
  const diary = state.diaries.find((item) => item.token === token);

  if (!diary) {
    return <EmptyState title="日记不存在" description="这条日记可能已经被删除。" />;
  }

  const bean = getReviewByToken(state, diary.beanToken);
  const gear = getReviewByToken(state, diary.gearToken);

  return (
    <View style={styles.page}>
      <PageHeader title="日记详情页" onBack={() => navigation.goBack()} rightIcons={[{ icon: "create-outline", onPress: () => navigation.navigate("DiaryEdit", { token }) }]} />
      <Screen topInset={false}>
        <Text style={styles.metaText}>{formatDateTime(diary.brewedAt)}</Text>
        <Card>
          <Label>咖啡豆</Label>
          <Text style={styles.bodyText}>{bean?.name || "未选择咖啡豆"}</Text>
          <Label>器具</Label>
          <Text style={styles.bodyText}>{gear?.name || "未选择器具"}</Text>
        </Card>
        <Card>
          <Label>记录图片</Label>
          <DiaryImageGrid items={diary.images.map((image) => image.path)} />
        </Card>
        <Card>
          <Label>记录内容</Label>
          <Text style={styles.bodyText}>{diary.note || "暂无文字记录"}</Text>
        </Card>
      </Screen>
    </View>
  );
}

export function ReviewEditorScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveReview, deleteReview } = useAppStore();
  const token = route.params?.token as string | undefined;
  const current = token ? getReviewByToken(state, token) : undefined;
  const [category, setCategory] = useState<ReviewCategory>(current?.category || "器具");
  const [name, setName] = useState(current?.name || "");
  const [brand, setBrand] = useState(current?.brand || "");
  const [note, setNote] = useState(current?.note || "");
  const [channel, setChannel] = useState(current?.purchase.channel || "");
  const [price, setPrice] = useState(current?.purchase.price ? String(current.purchase.price) : "");

  const onSave = () => {
    const payload: HandmadeReview = {
      token: current?.token || createToken("review"),
      category,
      name,
      brand,
      ratings: current?.ratings || {},
      purchase: {
        channel,
        price: price ? Number(price) : undefined,
        purchasedAt: current?.purchase.purchasedAt
      },
      note,
      image: current?.image,
      gallery: current?.gallery || [],
      createdAt: current?.createdAt || new Date().toISOString()
    };
    saveReview(payload);
    finishEdit(navigation, "ReviewDetail", { token: payload.token }, Boolean(current));
  };

  return (
    <View style={styles.page}>
      <PageHeader title="评测编辑页" onBack={() => navigation.goBack()} leftText="取消" rightText="保存" onRightTextPress={onSave} />
      <Screen topInset={false}>
        <Card>
          <Label>类别</Label>
          <View style={styles.categoryTabs}>
            {reviewCategories.filter((item) => item !== "全部").map((item) => (
              <Chip key={item} label={item} active={item === category} onPress={() => setCategory(item as ReviewCategory)} />
            ))}
          </View>
          <Label>名称</Label>
          <Field value={name} onChangeText={setName} placeholder="输入名称" />
          <Label>品牌</Label>
          <Field value={brand} onChangeText={setBrand} placeholder="输入品牌" />
          <Label>购买渠道</Label>
          <Field value={channel} onChangeText={setChannel} placeholder="输入渠道" />
          <Label>价格</Label>
          <Field value={price} onChangeText={setPrice} placeholder="输入价格" keyboardType="numeric" />
          <Label>文字评价</Label>
          <Field value={note} onChangeText={setNote} placeholder="输入评价" multiline style={{ minHeight: 100, textAlignVertical: "top" }} />
        </Card>
        {current ? <OutlineButton label="删除评测" danger onPress={() => { deleteReview(current.token); navigation.popToTop(); }} /> : null}
      </Screen>
    </View>
  );
}

export function DiaryEditorScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveDiary, deleteDiary } = useAppStore();
  const token = route.params?.token as string | undefined;
  const current = token ? state.diaries.find((item) => item.token === token) : undefined;
  const [brewedAt, setBrewedAt] = useState(current?.brewedAt || new Date().toISOString().slice(0, 16));
  const [note, setNote] = useState(current?.note || "");
  const [reviewTokens, setReviewTokens] = useState<string[]>(current?.reviewTokens || []);

  const toggleReview = (reviewToken: string) => {
    setReviewTokens((prev) => (prev.includes(reviewToken) ? prev.filter((token) => token !== reviewToken) : [...prev, reviewToken]));
  };

  const onSave = () => {
    const bean = state.reviews.find((review) => review.category === "咖啡豆" && reviewTokens.includes(review.token));
    const gear = state.reviews.find((review) => review.category === "器具" && reviewTokens.includes(review.token));
    const payload: HandmadeDiary = {
      token: current?.token || createToken("diary"),
      brewedAt: brewedAt.includes("T") ? new Date(brewedAt).toISOString() : new Date().toISOString(),
      reviewTokens,
      beanToken: bean?.token,
      gearToken: gear?.token,
      parameters: current?.parameters || [],
      note,
      images: current?.images || []
    };
    saveDiary(payload);
    finishEdit(navigation, "DiaryDetail", { token: payload.token }, Boolean(current));
  };

  return (
    <View style={styles.page}>
      <PageHeader title="日记编辑页" onBack={() => navigation.goBack()} leftText="取消" rightText="保存" onRightTextPress={onSave} />
      <Screen topInset={false}>
        <Card>
          <Label>冲煮时间</Label>
          <Field value={brewedAt} onChangeText={setBrewedAt} placeholder="2026-05-20 10:30" />
          <Label>关联评测</Label>
          <View style={styles.categoryTabs}>
            {state.reviews.map((review) => (
              <Chip key={review.token} label={review.name} active={reviewTokens.includes(review.token)} onPress={() => toggleReview(review.token)} />
            ))}
          </View>
          <Label>手作记录</Label>
          <Field value={note} onChangeText={setNote} placeholder="记录风味、参数和感受" multiline style={{ minHeight: 110, textAlignVertical: "top" }} />
        </Card>
        <Card>
          <HelperText>当前版本先保留日记图片与参数数据，后续可以继续把动态表单和图片编辑入口补成和 demo 一样。</HelperText>
        </Card>
        {current ? <OutlineButton label="删除日记" danger onPress={() => { deleteDiary(current.token); navigation.popToTop(); }} /> : null}
      </Screen>
    </View>
  );
}

function DiaryImageGrid({ items }: { items: string[] }) {
  if (!items.length) {
    return <HelperText>暂无图片</HelperText>;
  }

  return (
    <View style={styles.imageGrid}>
      {items.map((path) => (
        <SmartImage key={path} uri={getStoredImageUri(path)} style={styles.imageTile} icon="images-outline" />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background
  },
  categoryTabs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  reviewList: {
    gap: spacing.sm
  },
  simpleRow: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  rowLead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  rowTrail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text
  },
  rowCount: {
    fontSize: 14,
    color: colors.muted
  },
  reviewCard: {
    minHeight: 64,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  reviewThumb: {
    width: 42,
    height: 42,
    borderRadius: 8
  },
  reviewInfo: {
    flex: 1,
    gap: 4
  },
  subLabel: {
    fontSize: 12,
    color: colors.muted
  },
  diaryRow: {
    minHeight: 64,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  timeColumn: {
    width: 52,
    gap: 4
  },
  dayShort: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text
  },
  diaryThumb: {
    width: 42,
    height: 42,
    borderRadius: 8
  },
  headerBlock: {
    gap: 4
  },
  detailTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text
  },
  metaText: {
    fontSize: 13,
    color: colors.muted
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.text
  },
  rateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md
  },
  imageTile: {
    width: 76,
    height: 76,
    borderRadius: 8
  }
});
