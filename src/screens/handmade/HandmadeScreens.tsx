import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Card, Chip, EmptyState, Field, HelperText, Label, OutlineButton, PageHeader, Screen, SectionTitle, SmartImage } from "../../components/UI";
import { formatCurrency, formatDate, formatDateTime } from "../../lib/format";
import { deleteImageFile, getStoredImageUri, isImageReferenced, pickAndStoreImage } from "../../lib/imageStore";
import { useAppStore } from "../../store/AppStore";
import { filterReviewsByCategory, getAverageRating, getReviewByToken, getReviewDiaries, getReviewGalleryImages } from "../../store/selectors";
import { BeanType, BrewParameter, GearSubCategory, HandmadeDiary, HandmadeReview, ImageRef, ReviewCategory, RoastLevel } from "../../types";
import { colors, spacing } from "../../theme";

const reviewCategories: Array<ReviewCategory | "全部"> = ["全部", "器具", "咖啡豆", "咖啡液", "咖啡粉", "成品咖啡"];
const gearSubCategories: GearSubCategory[] = ["摩卡壶", "咖啡机", "手冲壶", "磨豆器", "小件/其他"];
const beanTypes: BeanType[] = ["单品", "拼配", "意式"];
const roastLevels: RoastLevel[] = ["浅", "中", "深"];
const createToken = (prefix: string) => `${prefix}-${Date.now()}`;

function ratingKeysForCategory(category: ReviewCategory) {
  if (category === "器具") return ["易用性", "品质做工", "清洁难度", "性价比", "推荐度"];
  if (category === "咖啡豆") return ["气味", "浓缩", "美式", "奶咖", "手冲", "整体评价"];
  return ["风味", "性价比", "便捷度"];
}

function confirmDelete(title: string, message: string, onConfirm: () => void) {
  Alert.alert(title, message, [
    { text: "取消", style: "cancel" },
    { text: "删除", style: "destructive", onPress: onConfirm }
  ]);
}

function parseDateTimeInput(value: string) {
  const normalized = value.trim().replace(" ", "T");
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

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
      <OutlineButton label="新增评测" onPress={() => navigation.navigate("ReviewEdit")} />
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
      <OutlineButton label="新增日记" onPress={() => navigation.navigate("DiaryEdit")} />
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
  const galleryImages = getReviewGalleryImages(review);

  return (
    <View style={styles.page}>
      <PageHeader title="评测详情页" onBack={() => navigation.goBack()} rightIcons={[{ icon: "create-outline", onPress: () => navigation.navigate("ReviewEdit", { token }) }]} />
      <Screen topInset={false}>
        <SmartImage uri={getStoredImageUri(review.image)} style={styles.heroImage} icon="flask-outline" />
        <View style={styles.headerBlock}>
          <Text style={styles.detailTitle}>{review.name}</Text>
          <Text style={styles.subLabel}>{review.brand || review.category}</Text>
          <Text style={styles.metaText}>{[review.category, review.subCategory, review.beanType, review.roastLevel, review.origin].filter(Boolean).join(" / ")}</Text>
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
          <Label>{`图片库 (${galleryImages.length})`}</Label>
          <DiaryImageGrid items={galleryImages.map((image) => image.path)} />
        </Card>
        <Card>
          <Label>关联日记</Label>
          {diaries.length ? diaries.map((diary) => (
            <Pressable key={diary.token} style={styles.simpleRow} onPress={() => navigation.navigate("DiaryDetail", { token: diary.token })}>
              <Text style={styles.rowLabel}>{formatDateTime(diary.brewedAt)}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </Pressable>
          )) : <HelperText>暂无关联日记</HelperText>}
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
          {bean ? <Pressable onPress={() => navigation.navigate("ReviewDetail", { token: bean.token })}><Text style={styles.bodyText}>{bean.name}</Text></Pressable> : <Text style={styles.bodyText}>未选择咖啡豆</Text>}
          <Label>器具</Label>
          {gear ? <Pressable onPress={() => navigation.navigate("ReviewDetail", { token: gear.token })}><Text style={styles.bodyText}>{gear.name}</Text></Pressable> : <Text style={styles.bodyText}>未选择器具</Text>}
        </Card>
        <Card>
          <Label>冲煮参数</Label>
          {diary.parameters.length ? diary.parameters.map((param) => (
            <View key={`${param.key}-${param.value}`} style={styles.rateRow}>
              <Text style={styles.bodyText}>{param.key}</Text>
              <Text style={styles.bodyText}>{param.value}</Text>
            </View>
          )) : <HelperText>暂无参数</HelperText>}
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
  const [subCategory, setSubCategory] = useState<GearSubCategory | undefined>(current?.subCategory);
  const [beanType, setBeanType] = useState<BeanType | undefined>(current?.beanType);
  const [roastLevel, setRoastLevel] = useState<RoastLevel | undefined>(current?.roastLevel);
  const [origin, setOrigin] = useState(current?.origin || "");
  const [name, setName] = useState(current?.name || "");
  const [brand, setBrand] = useState(current?.brand || "");
  const [note, setNote] = useState(current?.note || "");
  const [channel, setChannel] = useState(current?.purchase.channel || "");
  const [link, setLink] = useState(current?.purchase.link || "");
  const [price, setPrice] = useState(current?.purchase.price ? String(current.purchase.price) : "");
  const [purchasedAt, setPurchasedAt] = useState(current?.purchase.purchasedAt || "");
  const [ratings, setRatings] = useState<Record<string, string>>(
    Object.fromEntries(Object.entries(current?.ratings || {}).map(([key, value]) => [key, value ? String(value) : ""]))
  );
  const [image, setImage] = useState(current?.image);
  const [gallery, setGallery] = useState<string[]>(current?.gallery || []);

  const setRating = (key: string, value: string) => {
    setRatings((prev) => ({ ...prev, [key]: value.replace(/[^1-5]/g, "").slice(0, 1) }));
  };

  const addReviewImage = async (asCover = false) => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      if (asCover) {
        setImage(fileName);
        return;
      }
      setGallery((prev) => (prev.includes(fileName) ? prev : [...prev, fileName]));
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const onSave = () => {
    if (!name.trim()) {
      Alert.alert("无法保存", "评测名称不能为空。");
      return;
    }
    if (price && Number.isNaN(Number(price))) {
      Alert.alert("无法保存", "价格必须是数字。");
      return;
    }
    if (link && !/^https?:\/\//.test(link)) {
      Alert.alert("无法保存", "渠道链接需要以 http:// 或 https:// 开头。");
      return;
    }
    const normalizedRatings = Object.fromEntries(
      Object.entries(ratings)
        .map(([key, value]) => [key, value ? Number(value) : undefined])
        .filter(([, value]) => typeof value === "number")
    ) as Record<string, number | undefined>;
    const payload: HandmadeReview = {
      token: current?.token || createToken("review"),
      category,
      subCategory: category === "器具" ? subCategory : undefined,
      name: name.trim(),
      brand,
      beanType: category === "咖啡豆" ? beanType : undefined,
      roastLevel: category === "咖啡豆" ? roastLevel : undefined,
      origin: category === "咖啡豆" ? origin : undefined,
      ratings: normalizedRatings,
      purchase: {
        channel,
        link: link || undefined,
        price: price ? Number(price) : undefined,
        purchasedAt: purchasedAt || undefined
      },
      note,
      image,
      gallery,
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
              <Chip key={item} label={item} active={item === category} onPress={() => { setCategory(item as ReviewCategory); setRatings({}); }} />
            ))}
          </View>
          {category === "器具" ? (
            <>
              <Label>器具子类别</Label>
              <View style={styles.categoryTabs}>
                {gearSubCategories.map((item) => <Chip key={item} label={item} active={item === subCategory} onPress={() => setSubCategory(item)} />)}
              </View>
            </>
          ) : null}
          <Label>名称</Label>
          <Field value={name} onChangeText={setName} placeholder="输入名称" />
          <Label>品牌</Label>
          <Field value={brand} onChangeText={setBrand} placeholder="输入品牌" />
          {category === "咖啡豆" ? (
            <>
              <Label>咖啡豆类型</Label>
              <View style={styles.categoryTabs}>
                {beanTypes.map((item) => <Chip key={item} label={item} active={item === beanType} onPress={() => setBeanType(item)} />)}
              </View>
              <Label>烘焙度</Label>
              <View style={styles.categoryTabs}>
                {roastLevels.map((item) => <Chip key={item} label={item} active={item === roastLevel} onPress={() => setRoastLevel(item)} />)}
              </View>
              <Label>产地</Label>
              <Field value={origin} onChangeText={setOrigin} placeholder="输入产地" />
            </>
          ) : null}
          <Label>评分维度（1-5，可跳过）</Label>
          {ratingKeysForCategory(category).map((key) => (
            <View key={key} style={styles.ratingEditRow}>
              <Text style={styles.bodyText}>{key}</Text>
              <Field value={ratings[key] || ""} onChangeText={(value) => setRating(key, value)} placeholder="-" keyboardType="numeric" style={styles.ratingField} />
            </View>
          ))}
          <Label>购买渠道</Label>
          <Field value={channel} onChangeText={setChannel} placeholder="输入渠道" />
          <Label>渠道链接</Label>
          <Field value={link} onChangeText={setLink} placeholder="https://..." autoCapitalize="none" />
          <Label>价格</Label>
          <Field value={price} onChangeText={setPrice} placeholder="输入价格" keyboardType="numeric" />
          <Label>购买时间</Label>
          <Field value={purchasedAt} onChangeText={setPurchasedAt} placeholder="2026-05-14" />
          <Label>文字评价</Label>
          <Field value={note} onChangeText={setNote} placeholder="输入评价" multiline style={{ minHeight: 100, textAlignVertical: "top" }} />
        </Card>
        <Card>
          <Label>图片</Label>
          <Pressable onPress={() => addReviewImage(true)}>
            <SmartImage uri={getStoredImageUri(image)} style={styles.heroImage} icon="image-outline" label="点击设置主图" />
          </Pressable>
          <EditableImageGrid items={gallery} onAdd={() => addReviewImage(false)} onRemove={(path) => { setGallery((prev) => prev.filter((item) => item !== path)); if (!isImageReferenced(state, path)) deleteImageFile(path).catch(() => {}); }} />
        </Card>
        {current ? <OutlineButton label="删除评测" danger onPress={() => confirmDelete("删除评测", "会从所有日记中移除这个评测引用，日记本身会保留。", () => { deleteReview(current.token); navigation.popToTop(); })} /> : null}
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
  const [parameters, setParameters] = useState<BrewParameter[]>(current?.parameters.length ? current.parameters : [{ key: "", value: "" }]);
  const [images, setImages] = useState<ImageRef[]>(current?.images || []);

  const toggleReview = (reviewToken: string) => {
    setReviewTokens((prev) => (prev.includes(reviewToken) ? prev.filter((token) => token !== reviewToken) : [...prev, reviewToken]));
  };

  const updateParameter = (index: number, field: keyof BrewParameter, value: string) => {
    setParameters((prev) => prev.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item)));
  };

  const addDiaryImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      setImages((prev) => (
        prev.some((item) => item.path === fileName)
          ? prev
          : [...prev, { path: fileName, tags: ["手冲过程"], createdAt: new Date().toISOString() }]
      ));
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const onSave = () => {
    const parsedBrewedAt = parseDateTimeInput(brewedAt);
    if (!parsedBrewedAt) {
      Alert.alert("无法保存", "请输入有效的冲煮时间。");
      return;
    }
    const bean = state.reviews.find((review) => review.category === "咖啡豆" && reviewTokens.includes(review.token));
    const gear = state.reviews.find((review) => review.category === "器具" && reviewTokens.includes(review.token));
    const payload: HandmadeDiary = {
      token: current?.token || createToken("diary"),
      brewedAt: parsedBrewedAt,
      reviewTokens,
      beanToken: bean?.token,
      gearToken: gear?.token,
      parameters: parameters.filter((param) => param.key.trim() || param.value.trim()).map((param) => ({ key: param.key.trim(), value: param.value.trim() })),
      note,
      images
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
          <Label>冲煮参数</Label>
          {parameters.map((param, index) => (
            <View key={index} style={styles.parameterRow}>
              <Field value={param.key} onChangeText={(value) => updateParameter(index, "key", value)} placeholder="参数名" style={styles.parameterField} />
              <Field value={param.value} onChangeText={(value) => updateParameter(index, "value", value)} placeholder="数值" style={styles.parameterField} />
              <Pressable onPress={() => setParameters((prev) => prev.filter((_, itemIndex) => itemIndex !== index))} style={styles.smallIconButton}>
                <Ionicons name="close" size={16} color={colors.muted} />
              </Pressable>
            </View>
          ))}
          <OutlineButton label="添加参数" onPress={() => setParameters((prev) => [...prev, { key: "", value: "" }])} />
          <Label>手作记录</Label>
          <Field value={note} onChangeText={setNote} placeholder="记录风味、参数和感受" multiline style={{ minHeight: 110, textAlignVertical: "top" }} />
        </Card>
        <Card>
          <Label>日记图片</Label>
          <EditableImageGrid items={images.map((image) => image.path)} onAdd={addDiaryImage} onRemove={(path) => { setImages((prev) => prev.filter((image) => image.path !== path)); if (!isImageReferenced(state, path)) deleteImageFile(path).catch(() => {}); }} />
        </Card>
        {current ? <OutlineButton label="删除日记" danger onPress={() => confirmDelete("删除日记", "这只会删除本次手作日记，不会删除评测物品。", () => { deleteDiary(current.token); navigation.popToTop(); })} /> : null}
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

function EditableImageGrid({ items, onAdd, onRemove }: { items: string[]; onAdd: () => void; onRemove: (path: string) => void }) {
  return (
    <View style={styles.imageGrid}>
      {items.map((path) => (
        <View key={path} style={styles.editableImageWrap}>
          <SmartImage uri={getStoredImageUri(path)} style={styles.imageTile} icon="images-outline" />
          <Pressable onPress={() => onRemove(path)} style={styles.deleteBadge}>
            <Ionicons name="close" size={12} color="white" />
          </Pressable>
        </View>
      ))}
      <Pressable onPress={onAdd} style={[styles.imageTile, styles.addTile]}>
        <Ionicons name="add" size={22} color={colors.muted} />
        <Text style={styles.addLabel}>添加图片</Text>
      </Pressable>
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
  heroImage: {
    width: "100%",
    aspectRatio: 1.55,
    borderRadius: 14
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
  ratingEditRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  ratingField: {
    width: 64,
    minHeight: 40,
    textAlign: "center"
  },
  parameterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  parameterField: {
    flex: 1,
    minHeight: 42
  },
  smallIconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceAlt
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
  },
  editableImageWrap: {
    position: "relative"
  },
  deleteBadge: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(18, 16, 12, 0.78)"
  },
  addTile: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
    gap: 4
  },
  addLabel: {
    fontSize: 10,
    color: colors.muted
  }
});
