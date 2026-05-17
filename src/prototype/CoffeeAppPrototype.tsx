import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import { ImageSourcePropType, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { AppShell, BottomNav, Card, DeleteButton, FloatingAddMenu, ImageTile, PageHeader, TopTabs } from "./components";
import { checkins as initialCheckins, diaries as initialDiaries, mockAssets, products as initialProducts, reviewCategories, reviews as initialReviews, shops as initialShops } from "./mockData";
import { ui } from "./theme";

type MainTab = "coffee" | "handmade" | "calendar" | "gallery";
type Shop = (typeof initialShops)[number];
type Product = (typeof initialProducts)[number];
type Checkin = (typeof initialCheckins)[number];
type Review = (typeof initialReviews)[number];
type Diary = (typeof initialDiaries)[number];
type GalleryFilter = "日期" | "类型" | "店铺" | "商品" | "器具" | "标签";
type GalleryImage = {
  id: string;
  source: ImageSourcePropType;
  title: string;
  subtitle: string;
  group: string;
  type: "咖啡店" | "手作" | "评测";
  tags: string[];
  target?: OverlayScreen;
};
type AppData = {
  shops: Shop[];
  products: Product[];
  checkins: Checkin[];
  reviews: Review[];
  diaries: Diary[];
};
type OverlayScreen =
  | { screen: "checkin-detail"; id: string }
  | { screen: "checkin-edit"; id?: string }
  | { screen: "checkin-images"; id: string }
  | { screen: "shop-detail"; id: string }
  | { screen: "shop-edit"; id?: string }
  | { screen: "product-detail"; id: string }
  | { screen: "product-edit"; id?: string; shopId?: string }
  | { screen: "review-detail"; id: string }
  | { screen: "review-edit"; id?: string }
  | { screen: "diary-detail"; id: string }
  | { screen: "diary-edit"; id?: string }
  | { screen: "gallery-full"; filter: GalleryFilter; group?: string }
  | { screen: "image-preview"; images: GalleryImage[]; index: number };

const imagePool = [mockAssets.shop1, mockAssets.shop2, mockAssets.shop3, mockAssets.coffee1, mockAssets.coffee2, mockAssets.gear1];
const STORAGE_KEY = "coffee-map.prototype-data.v1";

export function CoffeeAppPrototype() {
  const initial = getInitialPrototypeState();
  const [mainTab, setMainTab] = useState<MainTab>(initial.mainTab);
  const [coffeeTab, setCoffeeTab] = useState<"timeline" | "shops">(initial.coffeeTab);
  const [handmadeTab, setHandmadeTab] = useState<"reviews" | "diaries">(initial.handmadeTab);
  const [galleryMode, setGalleryMode] = useState<"grouped" | "diagram">(initial.galleryMode);
  const [addOpen, setAddOpen] = useState(false);
  const [overlayStack, setOverlayStack] = useState<OverlayScreen[]>(initial.overlay ? [initial.overlay] : []);
  const [data, setData] = useState<AppData>({
    shops: initialShops,
    products: initialProducts,
    checkins: initialCheckins,
    reviews: initialReviews,
    diaries: initialDiaries
  });
  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState("2026-05-20");
  const [calendarMonth, setCalendarMonth] = useState("2026-05");

  const overlay = overlayStack[overlayStack.length - 1];

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        setData(normalizeData(JSON.parse(raw) as AppData));
      })
      .catch(() => {
        // Fall back to bundled mock data if persisted data is unavailable.
      })
      .finally(() => {
        if (mounted) setIsHydrated(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {
      // Keep the UI responsive even if local persistence fails.
    });
  }, [data, isHydrated]);

  const push = (screen: OverlayScreen) => setOverlayStack((prev) => [...prev, screen]);
  const pop = () => setOverlayStack((prev) => prev.slice(0, -1));
  const popOrClose = () => {
    if (overlayStack.length) pop();
  };
  const selectMainTab = (tab: MainTab) => {
    setMainTab(tab);
    setOverlayStack([]);
  };

  const actions = {
    saveCheckin: (row: Checkin) => setData((prev) => upsertData(prev, "checkins", row)),
    deleteCheckin: (id: string) => setData((prev) => ({ ...prev, checkins: prev.checkins.filter((row) => row.id !== id) })),
    saveShop: (row: Shop) => setData((prev) => upsertData(prev, "shops", row)),
    deleteShop: (id: string) => setData((prev) => ({
      ...prev,
      shops: prev.shops.filter((row) => row.id !== id),
      products: prev.products.filter((row) => row.shopId !== id)
    })),
    saveProduct: (row: Product) => setData((prev) => upsertData(prev, "products", row)),
    deleteProduct: (id: string) => setData((prev) => ({
      ...prev,
      products: prev.products.filter((row) => row.id !== id),
      checkins: prev.checkins.map((row) => ({ ...row, productIds: row.productIds.filter((productId) => productId !== id) }))
    })),
    saveReview: (row: Review) => setData((prev) => upsertData(prev, "reviews", row)),
    deleteReview: (id: string) => setData((prev) => ({ ...prev, reviews: prev.reviews.filter((row) => row.id !== id) })),
    saveDiary: (row: Diary) => setData((prev) => upsertData(prev, "diaries", row)),
    deleteDiary: (id: string) => setData((prev) => ({ ...prev, diaries: prev.diaries.filter((row) => row.id !== id) }))
  };

  const content = overlay ? renderOverlay(overlay, data, actions, push, popOrClose) : renderMain();

  function renderMain() {
    if (mainTab === "coffee") {
      return (
        <>
          <TopTabs items={[{ key: "timeline", label: "打卡" }, { key: "shops", label: "店铺" }]} active={coffeeTab} onChange={(key) => setCoffeeTab(key as "timeline" | "shops")} />
          {coffeeTab === "timeline" ? <TimelinePage data={data} onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} onOpenShop={(id) => push({ screen: "shop-detail", id })} /> : <ShopListPage shops={data.shops} onOpenShop={(id) => push({ screen: "shop-detail", id })} />}
        </>
      );
    }

    if (mainTab === "handmade") {
      return (
        <>
          <TopTabs items={[{ key: "reviews", label: "评测" }, { key: "diaries", label: "日记" }]} active={handmadeTab} onChange={(key) => setHandmadeTab(key as "reviews" | "diaries")} />
          {handmadeTab === "reviews" ? <ReviewListPage reviews={data.reviews} onOpenReview={(id) => push({ screen: "review-detail", id })} /> : <DiaryListPage diaries={data.diaries} onOpenDiary={(id) => push({ screen: "diary-detail", id })} />}
        </>
      );
    }

    if (mainTab === "calendar") {
      return <CalendarPage data={data} selectedDate={selectedCalendarDate} month={calendarMonth} onSelectDate={setSelectedCalendarDate} onChangeMonth={setCalendarMonth} onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} onOpenDiary={(id) => push({ screen: "diary-detail", id })} />;
    }

    return <GalleryPage data={data} mode={galleryMode} setMode={setGalleryMode} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} onOpenAll={(filter, group) => push({ screen: "gallery-full", filter, group })} />;
  }

  return (
    <AppShell>
      <View style={{ flex: 1 }}>
        {content}
        <BottomNav
          active={mainTab}
          onSelect={selectMainTab}
          onAdd={() => setAddOpen(true)}
        />
        <FloatingAddMenu
          visible={addOpen}
          onClose={() => setAddOpen(false)}
          onSelect={(kind) => {
            setAddOpen(false);
            push(kind === "checkin" ? { screen: "checkin-edit" } : { screen: "diary-edit" });
          }}
        />
      </View>
    </AppShell>
  );
}

function getInitialPrototypeState(): {
  mainTab: MainTab;
  coffeeTab: "timeline" | "shops";
  handmadeTab: "reviews" | "diaries";
  galleryMode: "grouped" | "diagram";
  overlay?: OverlayScreen;
} {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return { mainTab: "coffee", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "grouped" };
  }

  const hash = window.location.hash.replace("#", "");

  switch (hash) {
    case "shops":
      return { mainTab: "coffee", coffeeTab: "shops", handmadeTab: "reviews", galleryMode: "grouped" };
    case "checkin-edit":
      return { mainTab: "coffee", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "grouped", overlay: { screen: "checkin-edit", id: "c1" } };
    case "shop-edit":
      return { mainTab: "coffee", coffeeTab: "shops", handmadeTab: "reviews", galleryMode: "grouped", overlay: { screen: "shop-edit", id: "mstand" } };
    case "product-edit":
      return { mainTab: "coffee", coffeeTab: "shops", handmadeTab: "reviews", galleryMode: "grouped", overlay: { screen: "product-edit", id: "latte" } };
    case "review-detail":
      return { mainTab: "handmade", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "grouped", overlay: { screen: "review-detail", id: "timemore-c3" } };
    case "diary-detail":
      return { mainTab: "handmade", coffeeTab: "timeline", handmadeTab: "diaries", galleryMode: "grouped", overlay: { screen: "diary-detail", id: "d1" } };
    case "gallery-diagram":
      return { mainTab: "gallery", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "diagram" };
    case "gallery":
      return { mainTab: "gallery", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "grouped" };
    case "calendar":
      return { mainTab: "calendar", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "grouped" };
    default:
      return { mainTab: "coffee", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "grouped" };
  }
}

function upsertData<K extends keyof AppData>(data: AppData, key: K, row: AppData[K][number]): AppData {
  const rows = data[key];
  const exists = rows.some((item) => item.id === row.id);
  return {
    ...data,
    [key]: exists ? rows.map((item) => (item.id === row.id ? row : item)) : [row, ...rows]
  };
}

function normalizeData(data: AppData): AppData {
  return {
    shops: data.shops?.length ? data.shops : initialShops,
    products: data.products?.length ? data.products : initialProducts,
    checkins: data.checkins?.length ? data.checkins : initialCheckins,
    reviews: initialReviews.map((fallback) => data.reviews?.find((review) => review.id === fallback.id) || fallback),
    diaries: data.diaries?.length ? data.diaries : initialDiaries
  };
}

function formatMonthKey(month: string) {
  const [year, monthPart] = month.split("-");
  return `${year}年${Number(monthPart)}月`;
}

function addMonths(month: string, amount: number) {
  const [year, monthPart] = month.split("-").map(Number);
  const date = new Date(year, monthPart - 1 + amount, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getDaysInMonth(month: string) {
  const [year, monthPart] = month.split("-").map(Number);
  return new Date(year, monthPart, 0).getDate();
}

function getLeadingEmptyDays(month: string) {
  const [year, monthPart] = month.split("-").map(Number);
  return new Date(year, monthPart - 1, 1).getDay();
}

function getDateLabel(date: string) {
  const [, month, day] = date.split("-");
  return `${Number(month)}月${Number(day)}日 星期${["日", "一", "二", "三", "四", "五", "六"][new Date(date).getDay()]}`;
}

function groupSortValue(group: string) {
  const match = group.match(/(\d{4})年(\d{1,2})月/);
  if (!match) return 0;
  return Number(match[1]) * 100 + Number(match[2]);
}

function nextImage(current: ImageSourcePropType) {
  const index = imagePool.findIndex((item) => item === current);
  return imagePool[(index + 1 + imagePool.length) % imagePool.length];
}

function makeGalleryImages(data: AppData): GalleryImage[] {
  const shopImages = data.shops.flatMap((shop) => shop.gallery.map((source, index) => ({
    id: `shop-${shop.id}-${index}`,
    source,
    title: shop.name,
    subtitle: shop.address,
    group: index % 3 === 0 ? "2026年4月" : "2026年5月",
    type: "咖啡店" as const,
    tags: ["店景", shop.city],
    target: { screen: "shop-detail", id: shop.id } as OverlayScreen
  })));

  const productImages = data.products.flatMap((product) => {
    const shop = data.shops.find((row) => row.id === product.shopId);
    return product.gallery.map((source, index) => ({
      id: `product-${product.id}-${index}`,
      source,
      title: product.name,
      subtitle: shop?.name || "已删除店铺",
      group: index % 4 === 0 ? "2026年4月" : "2026年5月",
      type: "咖啡店" as const,
      tags: [product.name],
      target: { screen: "product-detail", id: product.id } as OverlayScreen
    }));
  });

  const cafeImages = data.checkins.flatMap((checkin) => {
    const shop = data.shops.find((row) => row.id === checkin.shopId);
    return checkin.gallery.map((source, index) => ({
      id: `checkin-${checkin.id}-${index}`,
      source,
      title: shop?.name || "已删除店铺",
      subtitle: `${checkin.date} ${checkin.time}`,
      group: formatMonthKey(checkin.date.slice(0, 7)),
      type: "咖啡店" as const,
      tags: index % 2 ? ["店景"] : ["商品名"],
      target: { screen: "checkin-detail", id: checkin.id } as OverlayScreen
    }));
  });

  const diaryImages = data.diaries.flatMap((diary) => diary.gallery.map((source, index) => ({
    id: `diary-${diary.id}-${index}`,
    source,
    title: `手冲日记 - ${diary.bean}`,
    subtitle: `${diary.date} ${diary.time}`,
    group: formatMonthKey(diary.date.slice(0, 7)),
    type: "手作" as const,
    tags: index % 2 ? ["手冲过程"] : ["咖啡豆"],
    target: { screen: "diary-detail", id: diary.id } as OverlayScreen
  })));

  const reviewImages = data.reviews.map((review) => ({
    id: `review-${review.id}`,
    source: review.cover,
    title: review.name,
    subtitle: review.category,
    group: formatMonthKey(review.date.slice(0, 7)),
    type: "评测" as const,
    tags: [review.category.replace("评测", "")],
    target: { screen: "review-detail", id: review.id } as OverlayScreen
  }));

  return [...shopImages, ...productImages, ...cafeImages, ...diaryImages, ...reviewImages];
}

function renderOverlay(
  overlay: OverlayScreen,
  data: AppData,
  actions: {
    saveCheckin: (row: Checkin) => void;
    deleteCheckin: (id: string) => void;
    saveShop: (row: Shop) => void;
    deleteShop: (id: string) => void;
    saveProduct: (row: Product) => void;
    deleteProduct: (id: string) => void;
    saveReview: (row: Review) => void;
    deleteReview: (id: string) => void;
    saveDiary: (row: Diary) => void;
    deleteDiary: (id: string) => void;
  },
  push: (screen: OverlayScreen) => void,
  pop: () => void
) {
  switch (overlay.screen) {
    case "checkin-detail":
      return <CheckinDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "checkin-edit", id: overlay.id })} onOpenProduct={(id) => push({ screen: "product-detail", id })} onOpenShop={(id) => push({ screen: "shop-detail", id })} onOpenAllImages={() => push({ screen: "checkin-images", id: overlay.id })} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "checkin-edit":
      return <CheckinEditPage data={data} id={overlay.id} onBack={pop} onSave={(row) => { actions.saveCheckin(row); pop(); }} onDelete={(id) => { actions.deleteCheckin(id); pop(); }} />;
    case "checkin-images":
      return <CheckinImagesPage data={data} id={overlay.id} onBack={pop} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "shop-detail":
      return <ShopDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "shop-edit", id: overlay.id })} onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} onOpenProduct={(id) => push({ screen: "product-detail", id })} onAddProduct={() => push({ screen: "product-edit", shopId: overlay.id })} onOpenAll={(group) => push({ screen: "gallery-full", filter: "店铺", group })} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "shop-edit":
      return <ShopEditPage data={data} id={overlay.id} onBack={pop} onSave={(row) => { actions.saveShop(row); pop(); }} onDelete={(id) => { actions.deleteShop(id); pop(); }} />;
    case "product-detail":
      return <ProductDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "product-edit", id: overlay.id })} onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} onOpenAll={(group) => push({ screen: "gallery-full", filter: "商品", group })} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "product-edit":
      return <ProductEditPage data={data} id={overlay.id} initialShopId={overlay.shopId} onBack={pop} onSave={(row) => { actions.saveProduct(row); pop(); }} onDelete={(id) => { actions.deleteProduct(id); pop(); }} />;
    case "review-detail":
      return <ReviewDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "review-edit", id: overlay.id })} onOpenDiary={(id) => push({ screen: "diary-detail", id })} />;
    case "review-edit":
      return <ReviewEditPage data={data} id={overlay.id} onBack={pop} onSave={(row) => { actions.saveReview(row); pop(); }} onDelete={(id) => { actions.deleteReview(id); pop(); }} />;
    case "diary-detail":
      return <DiaryDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "diary-edit", id: overlay.id })} onOpenReview={(id) => push({ screen: "review-detail", id })} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "diary-edit":
      return <DiaryEditPage data={data} id={overlay.id} onBack={pop} onSave={(row) => { actions.saveDiary(row); pop(); }} onDelete={(id) => { actions.deleteDiary(id); pop(); }} />;
    case "gallery-full":
      return <GalleryFullPage data={data} filter={overlay.filter} group={overlay.group} onBack={pop} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "image-preview":
      return <ImagePreviewPage images={overlay.images} index={overlay.index} onBack={pop} onOpenTarget={(target) => push(target)} />;
    default:
      return null;
  }
}

function ScreenBody({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

function SectionTitle({ children, trailing }: { children: string; trailing?: string }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {trailing ? <Text style={styles.sectionTrailing}>{trailing}</Text> : null}
    </View>
  );
}

function FieldLabel({ children }: { children: string }) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

function Input({
  value,
  onChangeText,
  multiline
}: {
  value: string;
  onChangeText?: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <TextInput
      value={value}
      editable={Boolean(onChangeText)}
      onChangeText={onChangeText}
      multiline={multiline}
      style={[styles.input, multiline && styles.textarea]}
    />
  );
}

function SelectInput({ value, onPress }: { value: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.selectInput}>
      <Text style={styles.selectInputText} numberOfLines={1}>{value}</Text>
      <Ionicons name="chevron-forward" size={18} color={ui.colors.subtext} />
    </Pressable>
  );
}

function TimelinePage({
  data,
  onOpenCheckin,
  onOpenShop
}: {
  data: AppData;
  onOpenCheckin: (id: string) => void;
  onOpenShop: (id: string) => void;
}) {
  const grouped = useMemo(() => {
    return data.checkins.reduce<Record<string, Checkin[]>>((acc, item) => {
      acc[item.month] = [...(acc[item.month] || []), item];
      return acc;
    }, {});
  }, [data.checkins]);

  return (
    <ScreenBody>
      {Object.entries(grouped).map(([month, items]) => (
        <View key={month} style={styles.sectionBlock}>
          <Text style={styles.monthTitle}>{month}</Text>
          <View style={styles.timelineGroup}>
            {items.map((item, index) => {
            const shop = data.shops.find((shopRow) => shopRow.id === item.shopId);
            return (
              <Pressable key={item.id} onPress={() => onOpenCheckin(item.id)} style={styles.timelineEntry}>
                <View style={styles.timelineDateCol}>
                  <Text style={styles.timelineDate}>{item.date.slice(5).replace("-", ".")}</Text>
                  <Text style={styles.timelineClock}>{item.time}</Text>
                </View>
                <View style={styles.timelineAxis}>
                  <View style={styles.timelineDot} />
                  {index !== items.length - 1 ? <View style={styles.timelineAxisLine} /> : null}
                </View>
                <Card style={styles.timelineCard}>
                  <ImageTile source={shop?.cover || mockAssets.shop1} width={68} ratio={1} />
                  <View style={styles.timelineInfo}>
                    <Pressable onPress={() => shop && onOpenShop(shop.id)}>
                      <Text style={styles.timelineShopName} numberOfLines={1}>{shop?.name || "已删除店铺"}</Text>
                    </Pressable>
                    <Text style={styles.timelineArea} numberOfLines={1}>{shop?.area || "历史打卡"}</Text>
                  </View>
                </Card>
              </Pressable>
            );
            })}
          </View>
          
        </View>
      ))}
    </ScreenBody>
  );
}

function CheckinDetailPage({
  data,
  id,
  onBack,
  onEdit,
  onOpenProduct,
  onOpenShop,
  onOpenAllImages,
  onOpenPreview
}: {
  data: AppData;
  id: string;
  onBack: () => void;
  onEdit: () => void;
  onOpenProduct: (id: string) => void;
  onOpenShop: (id: string) => void;
  onOpenAllImages: () => void;
  onOpenPreview: (images: GalleryImage[], index: number) => void;
}) {
  const item = data.checkins.find((row) => row.id === id) || data.checkins[0];
  const shop = data.shops.find((row) => row.id === item.shopId);
  const currentProducts = data.products.filter((row) => item.productIds.includes(row.id));
  const galleryImages = item.gallery.map((source, index) => ({
    id: `${item.id}-${index}`,
    source,
    title: shop?.name || "已删除店铺",
    subtitle: `${item.date} ${item.time}`,
    group: formatMonthKey(item.date.slice(0, 7)),
    type: "咖啡店" as const,
    tags: ["打卡"],
    target: { screen: "checkin-detail", id: item.id } as OverlayScreen
  }));

  return (
    <>
      <PageHeader title="打卡详情页" left="back" onLeft={onBack} rightIcons={[{ icon: "create-outline", onPress: onEdit }]} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <SectionTitle>打卡店铺</SectionTitle>
          {shop ? (
            <Pressable onPress={() => onOpenShop(shop.id)} style={styles.checkinShopCard}>
              <ImageTile source={shop.cover} width={72} ratio={1} />
              <View style={styles.timelineInfo}>
                <Text style={styles.pageTitle}>{shop.name}</Text>
                <Text style={styles.helperText}>{shop.address}</Text>
                <View style={styles.inlineMeta}>
                  <Text style={styles.helperText}>{`访问次数 ${shop.visits}`}</Text>
                  <Ionicons name="chevron-forward" size={14} color={ui.colors.subtext} />
                </View>
              </View>
            </Pressable>
          ) : (
            <Text style={styles.pageTitle}>已删除店铺</Text>
          )}
        </View>

        <View style={styles.sectionBlock}>
          <SectionTitle>打卡时间</SectionTitle>
          <View style={styles.inlineMeta}>
            <Ionicons name="time-outline" size={12} color={ui.colors.subtext} />
            <Text style={styles.helperText}>{`${item.date} ${item.time}`}</Text>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionTitle>打卡商品</SectionTitle>
          <View style={styles.productRow}>
            {currentProducts.length ? currentProducts.map((product) => (
              <Pressable key={product.id} onPress={() => onOpenProduct(product.id)} style={styles.detailProductCard}>
                <ImageTile source={product.cover} ratio={1} />
                <Text style={styles.helperTitle}>{product.name}</Text>
                <Text style={styles.helperText}>{product.price}</Text>
              </Pressable>
            )) : <Text style={styles.helperText}>未关联商品</Text>}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Pressable onPress={onOpenAllImages}>
            <SectionTitle trailing="查看全部">{`打卡图片（${item.gallery.length}）`}</SectionTitle>
          </Pressable>
          <View style={styles.thumbRow}>
            {item.gallery.slice(0, 5).map((image, index) => (
              <Pressable key={index} onPress={() => onOpenPreview(galleryImages, index)}>
                <ImageTile source={image} width={76} ratio={1} />
              </Pressable>
            ))}
            {item.gallery.length > 5 ? (
              <Pressable onPress={onOpenAllImages} style={styles.moreThumb}>
                <Text style={styles.moreText}>{`+${item.gallery.length - 5}`}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionTitle>打卡评价</SectionTitle>
          <Text style={styles.bodyText}>{item.note}</Text>
        </View>
      </ScreenBody>
    </>
  );
}

function CheckinImagesPage({
  data,
  id,
  onBack,
  onOpenPreview
}: {
  data: AppData;
  id: string;
  onBack: () => void;
  onOpenPreview: (images: GalleryImage[], index: number) => void;
}) {
  const item = data.checkins.find((row) => row.id === id) || data.checkins[0];
  const shop = data.shops.find((row) => row.id === item.shopId);
  const images = item.gallery.map((source, index) => ({
    id: `${item.id}-${index}`,
    source,
    title: shop?.name || "已删除店铺",
    subtitle: `${item.date} ${item.time}`,
    group: formatMonthKey(item.date.slice(0, 7)),
    type: "咖啡店" as const,
    tags: ["打卡"],
    target: { screen: "checkin-detail", id: item.id } as OverlayScreen
  }));

  return (
    <>
      <PageHeader title="打卡图片" left="back" onLeft={onBack} />
      <ScreenBody>
        <View style={styles.galleryGridWrap}>
          {images.map((image, index) => (
            <Pressable key={image.id} onPress={() => onOpenPreview(images, index)} style={styles.galleryTile}>
              <ImageTile source={image.source} width={104} ratio={1} />
              <View style={styles.galleryBadge}><Ionicons name="pricetag-outline" size={10} color={ui.colors.red} /></View>
            </Pressable>
          ))}
        </View>
      </ScreenBody>
    </>
  );
}

function CheckinEditPage({
  data,
  id,
  onBack,
  onSave,
  onDelete
}: {
  data: AppData;
  id?: string;
  onBack: () => void;
  onSave: (row: Checkin) => void;
  onDelete: (id: string) => void;
}) {
  const existing = id ? data.checkins.find((row) => row.id === id) : undefined;
  const fallbackShop = data.shops[0];
  const [dateTime, setDateTime] = useState(existing ? `${existing.date} ${existing.time}` : "2026-05-20 10:30");
  const [shopId, setShopId] = useState(existing?.shopId || fallbackShop.id);
  const [productIds, setProductIds] = useState(existing?.productIds || data.products.filter((row) => row.shopId === fallbackShop.id).slice(0, 1).map((row) => row.id));
  const [gallery, setGallery] = useState(existing?.gallery || [mockAssets.coffee1]);
  const [note, setNote] = useState(existing?.note || "");
  const shop = data.shops.find((row) => row.id === shopId) || fallbackShop;
  const currentProducts = data.products.filter((row) => productIds.includes(row.id));
  const availableProducts = data.products.filter((row) => row.shopId === shopId);
  const [date, time] = dateTime.split(" ");

  return (
    <>
      <PageHeader left="取消" onLeft={onBack} rightText="保存" onRightText={() => onSave({
        id: existing?.id || `c${Date.now()}`,
        date: date || "2026-05-20",
        time: time || "10:30",
        month: formatMonthKey((date || "2026-05-20").slice(0, 7)),
        shopId,
        productIds,
        gallery,
        note
      })} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>打卡时间</FieldLabel>
          <Input value={dateTime} onChangeText={setDateTime} />
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>店铺</FieldLabel>
          <SelectInput value={shop.name} onPress={() => {
            const currentIndex = data.shops.findIndex((row) => row.id === shopId);
            const nextShop = data.shops[(currentIndex + 1) % data.shops.length];
            setShopId(nextShop.id);
            setProductIds(data.products.filter((row) => row.shopId === nextShop.id).slice(0, 1).map((row) => row.id));
          }} />
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>商品</FieldLabel>
          <View style={styles.editFieldBlock}>
            <View style={styles.chipRow}>
              {currentProducts.map((product) => (
                <View key={product.id} style={styles.selectionChip}><Text style={styles.helperText}>{product.name}</Text></View>
              ))}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {availableProducts.map((product) => (
                  <Pressable
                    key={product.id}
                    onPress={() => setProductIds((prev) => prev.includes(product.id) ? prev.filter((row) => row !== product.id) : [...prev, product.id])}
                    style={[styles.selectionChip, productIds.includes(product.id) && styles.selectionChipActive]}
                  >
                    <Text style={styles.helperText}>{product.name}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>打卡图片</FieldLabel>
          <View style={styles.editImageRow}>
            {gallery.map((image, index) => (
              <Pressable key={index} onPress={() => setGallery((prev) => prev.filter((_, imageIndex) => imageIndex !== index))}>
                <ImageTile source={image} width={94} ratio={1} />
              </Pressable>
            ))}
            <Pressable style={styles.addImageTile} onPress={() => setGallery((prev) => [...prev, imagePool[prev.length % imagePool.length]])}>
              <Ionicons name="add" size={20} color={ui.colors.subtext} />
              <Text style={styles.helperText}>添加图片</Text>
            </Pressable>
          </View>
          <View style={styles.chipRow}>
            <View style={styles.selectionChip}><Text style={styles.helperText}>店景</Text></View>
            <View style={styles.selectionChip}><Text style={styles.helperText}>商品名</Text></View>
            <View style={styles.selectionChip}><Text style={styles.helperText}>人物</Text></View>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <Text style={styles.editCaption}>{`${shop.name.split(" ")[0]}    拿铁`}</Text>
        </View>
        <Input value={note} onChangeText={setNote} multiline />
        {existing ? <DeleteButton label="删除打卡" onPress={() => onDelete(existing.id)} /> : null}
      </ScreenBody>
    </>
  );
}

function ShopListPage({ shops, onOpenShop }: { shops: Shop[]; onOpenShop: (id: string) => void }) {
  const [sort, setSort] = useState<"time" | "area">("time");
  const sortedShops = [...shops].sort((a, b) => sort === "area" ? a.area.localeCompare(b.area) : b.visits - a.visits);

  return (
    <ScreenBody>
      <View style={styles.toolbar}>
        <Pressable style={styles.selectBox} onPress={() => setSort("area")}><Text style={styles.helperText}>全部地区</Text><Ionicons name="chevron-down" size={12} color={ui.colors.subtext} /></Pressable>
        <Pressable style={styles.selectBox} onPress={() => setSort(sort === "time" ? "area" : "time")}><Text style={styles.helperText}>{sort === "time" ? "按时间" : "按地区"}</Text><Ionicons name="chevron-down" size={12} color={ui.colors.subtext} /></Pressable>
      </View>
      <View style={styles.shopGrid}>
        {sortedShops.map((shop) => (
          <Pressable key={shop.id} onPress={() => onOpenShop(shop.id)} style={styles.shopCard}>
            <ImageTile source={shop.cover} ratio={1.16} />
            <View style={styles.shopCardText}>
              <Text style={styles.shopCardTitle} numberOfLines={1}>{shop.name.replace(" 上海", " ")}</Text>
              <Text style={styles.shopCardMeta} numberOfLines={1}>{`${shop.city} ${shop.area}`}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScreenBody>
  );
}

function ShopDetailPage({
  data,
  id,
  onBack,
  onEdit,
  onOpenCheckin,
  onOpenProduct,
  onAddProduct,
  onOpenAll,
  onOpenPreview
}: {
  data: AppData;
  id: string;
  onBack: () => void;
  onEdit: () => void;
  onOpenCheckin: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onAddProduct: () => void;
  onOpenAll: (group: string) => void;
  onOpenPreview: (images: GalleryImage[], index: number) => void;
}) {
  const shop = data.shops.find((row) => row.id === id) || data.shops[0];
  const items = data.products.filter((row) => row.shopId === id);
  const records = data.checkins.filter((row) => row.shopId === id);
  const galleryImages = shop.gallery.map((source, index) => ({
    id: `${shop.id}-${index}`,
    source,
    title: shop.name,
    subtitle: "店铺图片库",
    group: shop.name,
    type: "咖啡店" as const,
    tags: ["店景"],
    target: { screen: "shop-detail", id: shop.id } as OverlayScreen
  }));

  return (
    <>
      <PageHeader left="back" onLeft={onBack} rightIcons={[{ icon: "create-outline", onPress: onEdit }]} />
      <ScreenBody>
        <ImageTile source={shop.cover} ratio={2.25} />
        <View style={styles.sectionBlock}>
          <Text style={styles.pageTitle}>{shop.name}</Text>
          <View style={styles.inlineMeta}>
            <Ionicons name="location-outline" size={12} color={ui.colors.subtext} />
            <Text style={styles.helperText}>{shop.address}</Text>
          </View>
          <Text style={styles.helperText}>{`访问次数 ${shop.visits}`}</Text>
        </View>
        <View style={styles.sectionBlock}>
          <Pressable onPress={onAddProduct}>
            <SectionTitle trailing="+ 添加商品">店铺商品</SectionTitle>
          </Pressable>
          <View style={styles.detailStrip}>
            {items.map((item) => (
              <Pressable key={item.id} onPress={() => onOpenProduct(item.id)} style={styles.detailStripItem}>
                <ImageTile source={item.cover} width={72} ratio={1} />
                <Text style={styles.helperTitle}>{item.name}</Text>
                <Text style={styles.helperText}>{item.price}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <Pressable onPress={() => onOpenAll(shop.name)}>
            <SectionTitle trailing="查看全部">{`图片库（${shop.gallery.length}）`}</SectionTitle>
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.detailStrip}>{shop.gallery.map((image, index) => (
              <Pressable key={index} onPress={() => onOpenPreview(galleryImages, index)}>
                <ImageTile source={image} width={72} ratio={1} />
              </Pressable>
            ))}</View>
          </ScrollView>
        </View>
        <View style={styles.sectionBlock}>
          <SectionTitle>打卡记录</SectionTitle>
          {records.map((record) => (
            <Pressable key={record.id} onPress={() => onOpenCheckin(record.id)} style={styles.recordRow}>
              <Text style={styles.bodyText}>{`${record.date} ${record.time}`}</Text>
              <View style={styles.recordThumbs}>
                {record.gallery.slice(0, 2).map((image, index) => <ImageTile key={index} source={image} width={30} ratio={1} />)}
              </View>
            </Pressable>
          ))}
        </View>
      </ScreenBody>
    </>
  );
}

function ShopEditPage({
  data,
  id,
  onBack,
  onSave,
  onDelete
}: {
  data: AppData;
  id?: string;
  onBack: () => void;
  onSave: (row: Shop) => void;
  onDelete: (id: string) => void;
}) {
  const existing = id ? data.shops.find((row) => row.id === id) : undefined;
  const [name, setName] = useState(existing?.name || "");
  const [address, setAddress] = useState(existing?.address || "");
  const [cover, setCover] = useState(existing?.cover || mockAssets.shop1);
  const [note, setNote] = useState("空间大，座位舒服，咖啡稳定，推荐拿铁。");
  return (
    <>
      <PageHeader left="取消" onLeft={onBack} rightText="保存" onRightText={() => onSave({
        id: existing?.id || `shop-${Date.now()}`,
        name: name || "新店铺",
        address: address || "待补充地址",
        city: existing?.city || "上海",
        area: existing?.area || "静安区",
        visits: existing?.visits || 0,
        cover,
        gallery: existing?.gallery || [cover]
      })} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>店铺图片</FieldLabel>
          <Pressable style={styles.heroEditBlock} onPress={() => setCover(nextImage(cover))}>
            <ImageTile source={cover} width={130} ratio={1.35} />
            <Text style={styles.helperText}>更换图片</Text>
          </Pressable>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>店铺信息</FieldLabel>
          <Input value={name} onChangeText={setName} />
          <Input value={address} onChangeText={setAddress} />
          <Input value={note} onChangeText={setNote} multiline />
        </View>
        {existing ? <DeleteButton label="删除店铺" onPress={() => onDelete(existing.id)} /> : null}
      </ScreenBody>
    </>
  );
}

function ProductDetailPage({
  data,
  id,
  onBack,
  onEdit,
  onOpenCheckin,
  onOpenAll,
  onOpenPreview
}: {
  data: AppData;
  id: string;
  onBack: () => void;
  onEdit: () => void;
  onOpenCheckin: (id: string) => void;
  onOpenAll: (group: string) => void;
  onOpenPreview: (images: GalleryImage[], index: number) => void;
}) {
  const item = data.products.find((row) => row.id === id) || data.products[0];
  const shop = data.shops.find((row) => row.id === item.shopId) || data.shops[0];
  const records = data.checkins.filter((row) => row.productIds.includes(id));
  const galleryImages = item.gallery.map((source, index) => ({
    id: `${item.id}-${index}`,
    source,
    title: item.name,
    subtitle: shop.name,
    group: item.name,
    type: "咖啡店" as const,
    tags: ["商品名"],
    target: { screen: "product-detail", id: item.id } as OverlayScreen
  }));

  return (
    <>
      <PageHeader left="back" onLeft={onBack} rightIcons={[{ icon: "create-outline", onPress: onEdit }]} />
      <ScreenBody>
        <ImageTile source={item.cover} ratio={1.95} />
        <View style={styles.sectionBlock}>
          <View style={styles.betweenRow}>
            <Text style={styles.pageTitle}>{item.name}</Text>
            <Text style={styles.bodyStrong}>{item.price}</Text>
          </View>
          <Text style={styles.productLead}>经典意式奶咖，平衡顺滑</Text>
          <View style={styles.productTags}>
            <View style={styles.softPill}><Text style={styles.softPillText}>经典奶咖</Text></View>
            <View style={[styles.softPill, styles.softPillGreen]}><Text style={[styles.softPillText, styles.softPillGreenText]}>推荐</Text></View>
          </View>
          <View style={styles.infoTable}>
            <View style={styles.infoRow}>
              <Text style={styles.bodyStrong}>所属店铺</Text>
              <Text style={styles.bodyText}>{shop.name}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.bodyStrong}>购买次数</Text>
              <Text style={styles.bodyText}>{`${item.purchases} 次`}</Text>
            </View>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <Pressable onPress={() => onOpenAll(item.name)}>
            <SectionTitle trailing="查看全部">{`图片库（${item.gallery.length}）`}</SectionTitle>
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.detailStrip}>{item.gallery.map((image, index) => (
              <Pressable key={index} onPress={() => onOpenPreview(galleryImages, index)}>
                <ImageTile source={image} width={72} ratio={1} />
              </Pressable>
            ))}</View>
          </ScrollView>
        </View>
        <View style={styles.sectionBlock}>
          <SectionTitle>用户评价</SectionTitle>
          <Text style={styles.bodyText}>气味：奶香与坚果香气明显</Text>
          <Text style={styles.bodyText}>浓度：平衡，酸度低</Text>
          <Text style={styles.bodyText}>整体评价：日常喝很舒服</Text>
        </View>
        <View style={styles.sectionBlock}>
          <SectionTitle>打卡记录</SectionTitle>
          {records.map((record) => (
            <Pressable key={record.id} onPress={() => onOpenCheckin(record.id)} style={styles.recordRow}>
              <Text style={styles.bodyText}>{`${record.date} ${record.time}`}</Text>
              <View style={styles.recordThumbs}>
                {record.gallery.slice(0, 2).map((image, index) => <ImageTile key={index} source={image} width={30} ratio={1} />)}
              </View>
            </Pressable>
          ))}
        </View>
      </ScreenBody>
    </>
  );
}

function ProductEditPage({
  data,
  id,
  initialShopId,
  onBack,
  onSave,
  onDelete
}: {
  data: AppData;
  id?: string;
  initialShopId?: string;
  onBack: () => void;
  onSave: (row: Product) => void;
  onDelete: (id: string) => void;
}) {
  const existing = id ? data.products.find((row) => row.id === id) : undefined;
  const fallbackShop = data.shops[0];
  const [name, setName] = useState(existing?.name || "");
  const [price, setPrice] = useState(existing?.price || "¥");
  const [shopId, setShopId] = useState(existing?.shopId || initialShopId || fallbackShop.id);
  const [cover, setCover] = useState(existing?.cover || mockAssets.coffee1);
  const [purchases, setPurchases] = useState(String(existing?.purchases || 0));
  const [note, setNote] = useState("香醇、顺滑，拉花漂亮！\n奶泡细腻，咖啡浓郁，很好喝。\n中规中矩，适合日常。\n甜度刚好，搭配坚果很棒。");
  const shop = data.shops.find((row) => row.id === shopId) || fallbackShop;
  const switchShop = () => {
    const index = data.shops.findIndex((row) => row.id === shopId);
    setShopId(data.shops[(index + 1) % data.shops.length].id);
  };
  return (
    <>
      <PageHeader title="商品编辑页" left="取消" onLeft={onBack} rightText="保存" onRightText={() => onSave({
        id: existing?.id || `product-${Date.now()}`,
        shopId,
        name: name || "新商品",
        price,
        purchases: Number.parseInt(purchases, 10) || 0,
        cover,
        gallery: existing?.gallery || [cover]
      })} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>商品图片</FieldLabel>
          <Pressable style={styles.productEditHero} onPress={() => setCover(nextImage(cover))}>
            <ImageTile source={cover} width={230} ratio={1.7} />
            <Text style={styles.bodyStrong}>更换图片</Text>
          </Pressable>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>商品信息</FieldLabel>
          <View style={styles.formTable}>
            <View style={styles.formRow}><Text style={styles.formLabel}>商品名</Text><TextInput value={name} onChangeText={setName} style={styles.formInput} /></View>
            <View style={styles.formRow}><Text style={styles.formLabel}>价格</Text><TextInput value={price} onChangeText={setPrice} style={styles.formInput} /></View>
            <View style={styles.formRow}><Text style={styles.formLabel}>所属店铺</Text><Pressable onPress={switchShop} style={styles.formSelect}><Text style={styles.formInputText}>{shop.name}</Text><Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} /></Pressable></View>
            <View style={styles.formRow}><Text style={styles.formLabel}>购买次数</Text><TextInput value={purchases} onChangeText={setPurchases} style={styles.formInput} /></View>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>用户评价</FieldLabel>
          <Input value={note} onChangeText={setNote} multiline />
        </View>
        {existing ? <DeleteButton label="删除商品" onPress={() => onDelete(existing.id)} /> : null}
      </ScreenBody>
    </>
  );
}

function ReviewListPage({ reviews, onOpenReview }: { reviews: Review[]; onOpenReview: (id: string) => void }) {
  const categories = reviewCategories.map((category) => ({
    ...category,
    count: reviews.filter((review) => review.category === category.label).length || category.count
  }));

  return (
    <ScreenBody>
      {categories.map((row) => (
        <Pressable key={row.id} onPress={() => onOpenReview(reviews.find((review) => review.category === row.label)?.id || `category:${row.label}`)} style={styles.categoryRow}>
          <View style={styles.categoryLead}>
            <Ionicons name="bag-handle-outline" size={16} color={ui.colors.coffee} />
            <Text style={styles.bodyStrong}>{row.label}</Text>
          </View>
          <View style={styles.categoryLead}>
            <Text style={styles.bodyText}>{row.count}</Text>
            <Ionicons name="chevron-forward" size={14} color={ui.colors.subtext} />
          </View>
        </Pressable>
      ))}
    </ScreenBody>
  );
}

function ReviewDetailPage({ data, id, onBack, onEdit, onOpenDiary }: { data: AppData; id: string; onBack: () => void; onEdit: () => void; onOpenDiary: (id: string) => void }) {
  const review = data.reviews.find((row) => row.id === id) || data.reviews.find((row) => row.category === id.replace("category:", "")) || data.reviews[0];
  const relatedDiaries = data.diaries.filter((diary) => diary.gear.includes(review.name.split(" ")[0]) || diary.bean.includes(review.name.split(" ")[0])).slice(0, 2);
  return (
    <>
      <PageHeader title={`${review.category.replace("评测", "")}评测详情页`} left="back" onLeft={onBack} rightIcons={[{ icon: "create-outline", onPress: onEdit }]} />
      <ScreenBody>
        <ImageTile source={review.cover} ratio={2.25} />
        <View style={styles.sectionBlock}>
          <Text style={styles.pageTitle}>{review.name}</Text>
          <Text style={styles.helperText}>{review.brand}</Text>
        </View>
        <Card style={styles.reviewCard}>
          <SectionTitle>基本信息</SectionTitle>
          <View style={styles.infoTable}>
            <InfoTableRow label="类型" value={review.category.replace("评测", "")} />
            <InfoTableRow label="价格" value={review.price} highlight />
            <InfoTableRow label="购买日期" value={review.date} />
            <InfoTableRow label="购买渠道" value={review.channel} arrow />
          </View>
        </Card>
        <Card style={styles.reviewCard}>
          <SectionTitle>评分（满分 5 分）</SectionTitle>
          {review.ratings.map(([label, stars]) => (
            <RatingBar key={String(label)} label={String(label)} value={Number(stars)} />
          ))}
        </Card>
        <Card style={styles.reviewCard}>
          <SectionTitle>评测心得</SectionTitle>
          <Text style={styles.bodyText}>{review.note}</Text>
        </Card>
        <Card style={styles.reviewCard}>
          <SectionTitle>图片</SectionTitle>
          <View style={styles.detailStrip}>
            {[review.cover, mockAssets.gear1, mockAssets.coffee1, mockAssets.shop1].map((image, index) => <ImageTile key={index} source={image} width={74} ratio={1.28} />)}
          </View>
        </Card>
        <Card style={styles.reviewCard}>
          <SectionTitle>{`相关日记（${relatedDiaries.length || data.diaries.length}）`}</SectionTitle>
          {(relatedDiaries.length ? relatedDiaries : data.diaries.slice(0, 2)).map((diary) => (
            <Pressable key={diary.id} onPress={() => onOpenDiary(diary.id)} style={styles.relatedDiaryRow}>
              <ImageTile source={diary.gallery[0]} width={54} ratio={1.35} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.bodyStrong}>{diary.title}</Text>
                <Text style={styles.helperText} numberOfLines={1}>{diary.note}</Text>
              </View>
              <Text style={styles.helperText}>{diary.date}</Text>
            </Pressable>
          ))}
        </Card>
      </ScreenBody>
    </>
  );
}

function ReviewEditPage({
  data,
  id,
  onBack,
  onSave,
  onDelete
}: {
  data: AppData;
  id?: string;
  onBack: () => void;
  onSave: (row: Review) => void;
  onDelete: (id: string) => void;
}) {
  const existing = id ? data.reviews.find((row) => row.id === id) : undefined;
  const review = existing || data.reviews[0];
  const [name, setName] = useState(existing?.name || "");
  const [brand, setBrand] = useState(existing?.brand || "");
  const [channel, setChannel] = useState(existing?.channel || "");
  const [price, setPrice] = useState(existing?.price || "¥");
  const [note, setNote] = useState(existing?.note || "");
  return (
    <>
      <PageHeader title="评测编辑页" left="取消" onLeft={onBack} rightText="保存" onRightText={() => onSave({
        ...review,
        id: existing?.id || `review-${Date.now()}`,
        name: name || "新评测",
        brand,
        channel,
        price,
        note
      })} />
      <ScreenBody>
        <Card>
          <FieldLabel>类别</FieldLabel>
          <View style={styles.chipRow}>{reviewCategories.map((item) => <View key={item.id} style={styles.selectionChip}><Text style={styles.helperText}>{item.label}</Text></View>)}</View>
          <FieldLabel>名称</FieldLabel>
          <Input value={name} onChangeText={setName} />
          <FieldLabel>品牌</FieldLabel>
          <Input value={brand} onChangeText={setBrand} />
          <FieldLabel>购买渠道</FieldLabel>
          <Input value={channel} onChangeText={setChannel} />
          <FieldLabel>价格</FieldLabel>
          <Input value={price} onChangeText={setPrice} />
          <FieldLabel>文字评价</FieldLabel>
          <Input value={note} onChangeText={setNote} multiline />
        </Card>
        {existing ? <DeleteButton label="删除评测" onPress={() => onDelete(existing.id)} /> : null}
      </ScreenBody>
    </>
  );
}

function DiaryListPage({ diaries, onOpenDiary }: { diaries: Diary[]; onOpenDiary: (id: string) => void }) {
  return (
    <ScreenBody>
      {diaries.map((item) => (
        <Pressable key={item.id} onPress={() => onOpenDiary(item.id)} style={styles.diaryListRow}>
          <View style={styles.timelineTime}>
            <Text style={styles.bodyText}>{item.date.slice(5).replace("-", ".")}</Text>
            <Text style={styles.helperText}>{item.time}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.bodyStrong}>{item.title}</Text>
            <Text style={styles.helperText}>{item.combo}</Text>
          </View>
          <ImageTile source={item.gallery[0]} width={54} ratio={1} />
        </Pressable>
      ))}
    </ScreenBody>
  );
}

function DiaryDetailPage({ data, id, onBack, onEdit, onOpenReview, onOpenPreview }: { data: AppData; id: string; onBack: () => void; onEdit: () => void; onOpenReview: (id: string) => void; onOpenPreview: (images: GalleryImage[], index: number) => void }) {
  const item = data.diaries.find((row) => row.id === id) || data.diaries[0];
  const beanReview = data.reviews.find((review) => review.name === item.bean || item.bean.includes(review.name) || review.name.includes(item.bean));
  const gearReview = data.reviews.find((review) => review.name === item.gear || item.gear.includes(review.name.split(" ")[0]));
  const galleryImages = item.gallery.map((source, index) => ({
    id: `${item.id}-${index}`,
    source,
    title: item.title,
    subtitle: `${item.date} ${item.time}`,
    group: formatMonthKey(item.date.slice(0, 7)),
    type: "手作" as const,
    tags: ["手作"],
    target: { screen: "diary-detail", id: item.id } as OverlayScreen
  }));
  return (
    <>
      <PageHeader title={`${item.date} ${item.time}`} left="back" onLeft={onBack} rightIcons={[{ icon: "create-outline", onPress: onEdit }]} />
      <ScreenBody>
        <Card style={styles.diaryLinkCard}>
          <Pressable onPress={() => onOpenReview(beanReview?.id || "category:咖啡豆评测")} style={styles.diaryLinkRow}>
            <View style={styles.diaryIconCircle}><Ionicons name="cafe-outline" size={22} color={ui.colors.coffee} /></View>
            <Text style={styles.diaryLinkLabel}>咖啡豆</Text>
            <Text style={styles.diaryLinkValue}>{item.bean}</Text>
            <Ionicons name="chevron-forward" size={18} color={ui.colors.subtext} />
          </Pressable>
          <View style={styles.infoDivider} />
          <Pressable onPress={() => onOpenReview(gearReview?.id || "timemore-c3")} style={styles.diaryLinkRow}>
            <View style={styles.diaryIconCircle}><Ionicons name="flask-outline" size={22} color={ui.colors.coffee} /></View>
            <Text style={styles.diaryLinkLabel}>器具</Text>
            <Text style={styles.diaryLinkValue}>{`${item.gear} / ${item.method}`}</Text>
            <Ionicons name="chevron-forward" size={18} color={ui.colors.subtext} />
          </Pressable>
        </Card>
        <Card>
          <SectionTitle>冲煮参数</SectionTitle>
          <View style={styles.brewGrid}>
            {[
              ["thermometer-outline", "水温", "92°C"],
              ["resize-outline", "粉水比", "1:16"],
              ["git-branch-outline", "粉量", "15g"],
              ["speedometer-outline", "研磨度", "中细研磨"],
              ["water-outline", "水量", "240ml"],
              ["time-outline", "萃取时间", "2:30"]
            ].map(([icon, label, value]) => (
              <View key={label} style={styles.brewCell}>
                <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={16} color={ui.colors.coffee} />
                <Text style={styles.helperText}>{label}</Text>
                <Text style={styles.bodyStrong}>{value}</Text>
              </View>
            ))}
          </View>
        </Card>
        <Card>
          <SectionTitle>记录照片</SectionTitle>
          <View style={styles.thumbRow}>{item.gallery.map((image, index) => (
            <Pressable key={index} onPress={() => onOpenPreview(galleryImages, index)}>
              <ImageTile source={image} width={76} ratio={1} />
            </Pressable>
          ))}</View>
        </Card>
        <Card>
          <SectionTitle>记录内容</SectionTitle>
          <Text style={styles.bodyText}>{item.note}</Text>
        </Card>
      </ScreenBody>
    </>
  );
}

function DiaryEditPage({
  data,
  id,
  onBack,
  onSave,
  onDelete
}: {
  data: AppData;
  id?: string;
  onBack: () => void;
  onSave: (row: Diary) => void;
  onDelete: (id: string) => void;
}) {
  const existing = id ? data.diaries.find((row) => row.id === id) : undefined;
  const item = existing || data.diaries[0];
  const [dateTime, setDateTime] = useState(existing ? `${existing.date} ${existing.time}` : "2026-05-20 10:30");
  const [bean, setBean] = useState(existing?.bean || "");
  const [gear, setGear] = useState(existing?.gear || "");
  const [note, setNote] = useState(existing?.note || "");
  const [gallery, setGallery] = useState(existing?.gallery || [mockAssets.coffee1]);
  const [date, time] = dateTime.split(" ");
  return (
    <>
      <PageHeader title="日记编辑页" left="取消" onLeft={onBack} rightText="保存" onRightText={() => onSave({
        ...item,
        id: existing?.id || `diary-${Date.now()}`,
        date: date || "2026-05-20",
        time: time || "10:30",
        title: bean || "手作记录",
        bean,
        gear,
        gallery,
        note
      })} />
      <ScreenBody>
        <Card>
          <FieldLabel>冲煮时间</FieldLabel>
          <Input value={dateTime} onChangeText={setDateTime} />
          <FieldLabel>关联评测</FieldLabel>
          <View style={styles.chipRow}>
            <View style={styles.selectionChip}><Text style={styles.helperText}>{bean || "咖啡豆"}</Text></View>
            <View style={styles.selectionChip}><Text style={styles.helperText}>{gear || "器具"}</Text></View>
          </View>
          <FieldLabel>咖啡豆</FieldLabel>
          <Input value={bean} onChangeText={setBean} />
          <FieldLabel>器具</FieldLabel>
          <Input value={gear} onChangeText={setGear} />
          <FieldLabel>日记图片</FieldLabel>
          <View style={styles.editImageRow}>
            {gallery.map((image, index) => (
              <Pressable key={index} onPress={() => setGallery((prev) => prev.filter((_, imageIndex) => imageIndex !== index))}>
                <ImageTile source={image} width={76} ratio={1} />
              </Pressable>
            ))}
            <Pressable style={styles.addImageTile} onPress={() => setGallery((prev) => [...prev, imagePool[prev.length % imagePool.length]])}>
              <Ionicons name="add" size={20} color={ui.colors.subtext} />
            </Pressable>
          </View>
          <FieldLabel>手作记录</FieldLabel>
          <Input value={note} onChangeText={setNote} multiline />
        </Card>
        {existing ? <DeleteButton label="删除日记" onPress={() => onDelete(existing.id)} /> : null}
      </ScreenBody>
    </>
  );
}

function CalendarPage({
  data,
  selectedDate,
  month,
  onSelectDate,
  onChangeMonth,
  onOpenCheckin,
  onOpenDiary
}: {
  data: AppData;
  selectedDate: string;
  month: string;
  onSelectDate: (date: string) => void;
  onChangeMonth: (month: string) => void;
  onOpenCheckin: (id: string) => void;
  onOpenDiary: (id: string) => void;
}) {
  const days = Array.from({ length: getDaysInMonth(month) }, (_, index) => index + 1);
  const leadingEmpty = getLeadingEmptyDays(month);
  const cells = [...Array.from({ length: leadingEmpty }, () => null), ...days];
  const dayCheckins = data.checkins.filter((row) => row.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  const dayDiaries = data.diaries.filter((row) => row.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <PageHeader />
      <ScreenBody>
        <View style={styles.calendarTopBar}>
          <Pressable
            style={styles.calendarArrow}
            onPress={() => {
              const nextMonth = addMonths(month, -1);
              onChangeMonth(nextMonth);
              onSelectDate(`${nextMonth}-01`);
            }}
          >
            <Ionicons name="chevron-back" size={24} color={ui.colors.text} />
          </Pressable>
          <Text style={styles.calendarMonthTitle}>{formatMonthKey(month)}</Text>
          <Pressable
            style={styles.calendarArrow}
            onPress={() => {
              const nextMonth = addMonths(month, 1);
              onChangeMonth(nextMonth);
              onSelectDate(`${nextMonth}-01`);
            }}
          >
            <Ionicons name="chevron-forward" size={24} color={ui.colors.text} />
          </Pressable>
        </View>

        <Card style={styles.calendarCard}>
          <View style={styles.weekRow}>{["日", "一", "二", "三", "四", "五", "六"].map((day) => <Text key={day} style={styles.weekLabel}>{day}</Text>)}</View>
          <View style={styles.calendarMatrix}>
            {cells.map((day, index) => {
              const date = day ? `${month}-${String(day).padStart(2, "0")}` : "";
              const selected = date === selectedDate;
              const showCoffee = Boolean(day && data.checkins.some((row) => row.date === date));
              const showHandmade = Boolean(day && data.diaries.some((row) => row.date === date));

              return (
                <Pressable key={`${day ?? "empty"}-${index}`} style={styles.calendarCell} onPress={() => day && onSelectDate(date)}>
                  {!day ? null : (
                    selected ? (
                      <>
                        <View style={styles.calendarSelectedDayBadge}>
                          <Text style={styles.calendarSelectedDay}>{day}</Text>
                        </View>
                        <View style={styles.calendarSelectedIcons}>
                          {showCoffee ? <Ionicons name="cafe-outline" size={18} color={ui.colors.red} /> : null}
                          {showHandmade ? <Ionicons name="flask-outline" size={16} color={ui.colors.red} /> : null}
                        </View>
                      </>
                    ) : (
                      <>
                        <Text style={styles.calendarDayNumber}>{day}</Text>
                        <View style={styles.calendarMarks}>
                          {showCoffee ? <Ionicons name="cafe-outline" size={18} color={ui.colors.coffee} /> : null}
                          {showHandmade ? <Ionicons name="flask-outline" size={16} color={ui.colors.coffee} /> : null}
                        </View>
                      </>
                    )
                  )}
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={styles.calendarAgendaCard}>
          <Text style={styles.calendarAgendaTitle}>{getDateLabel(selectedDate)}</Text>
          {dayCheckins.length === 0 && dayDiaries.length === 0 ? <Text style={styles.helperText}>当日无记录</Text> : null}
          {dayCheckins.map((checkin, index) => {
            const shop = data.shops.find((row) => row.id === checkin.shopId);
            return (
              <View key={checkin.id}>
                {index > 0 ? <View style={styles.calendarAgendaDivider} /> : null}
                <Pressable onPress={() => onOpenCheckin(checkin.id)} style={styles.calendarAgendaRow}>
                  <View style={styles.calendarAgendaIcon}>
                    <Ionicons name="cafe-outline" size={28} color={ui.colors.coffee} />
                  </View>
                  <View style={styles.calendarAgendaText}>
                    <Text style={styles.calendarAgendaMain}>{shop?.name || "已删除店铺"}</Text>
                    <Text style={styles.calendarAgendaSub}>{checkin.time}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={22} color={ui.colors.subtext} />
                </Pressable>
              </View>
            );
          })}
          {dayDiaries.map((diary, index) => (
            <View key={diary.id}>
              {dayCheckins.length || index > 0 ? <View style={styles.calendarAgendaDivider} /> : null}
              <Pressable onPress={() => onOpenDiary(diary.id)} style={styles.calendarAgendaRow}>
                <View style={styles.calendarAgendaIcon}>
                  <Ionicons name="flask-outline" size={26} color={ui.colors.coffee} />
                </View>
                <View style={styles.calendarAgendaText}>
                  <Text style={styles.calendarAgendaMain}>{`手冲日记 - ${diary.bean}`}</Text>
                  <Text style={styles.calendarAgendaSub}>{diary.time}</Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color={ui.colors.subtext} />
              </Pressable>
            </View>
          ))}
        </Card>
      </ScreenBody>
    </>
  );
}

function GalleryPage({
  data,
  mode,
  setMode,
  onOpenPreview,
  onOpenAll
}: {
  data: AppData;
  mode: "grouped" | "diagram";
  setMode: (mode: "grouped" | "diagram") => void;
  onOpenPreview: (images: GalleryImage[], index: number) => void;
  onOpenAll: (filter: GalleryFilter, group?: string) => void;
}) {
  const [filter, setFilter] = useState<GalleryFilter>("日期");
  const [sortNewest, setSortNewest] = useState(true);
  const allImages = makeGalleryImages(data);
  const filteredImages = [...allImages].sort((a, b) => sortNewest ? b.subtitle.localeCompare(a.subtitle) : a.subtitle.localeCompare(b.subtitle));
  const grouped = filteredImages.reduce<Record<string, GalleryImage[]>>((acc, image) => {
    const group = filter === "日期" ? image.group : filter === "类型" ? image.type : filter === "标签" ? image.tags[0] || "未标记" : image.title;
    acc[group] = [...(acc[group] || []), image];
    return acc;
  }, {});
  const groupEntries = Object.entries(grouped).sort(([groupA], [groupB]) => {
    const valueA = groupSortValue(groupA);
    const valueB = groupSortValue(groupB);
    if (valueA || valueB) return sortNewest ? valueB - valueA : valueA - valueB;
    return sortNewest ? groupB.localeCompare(groupA) : groupA.localeCompare(groupB);
  });

  return (
    <>
      <PageHeader title={mode === "grouped" ? "图库" : "图库筛选关系图"} rightIcons={[{ icon: "search-outline", onPress: () => setSortNewest((value) => !value) }]} />
      <ScreenBody>
        <Card style={styles.galleryFilterCard}>
          <View style={styles.toolbar}>
            <Pressable style={styles.selectBox} onPress={() => {
              const filters: GalleryFilter[] = ["日期", "类型", "店铺", "商品", "器具", "标签"];
              setFilter(filters[(filters.indexOf(filter) + 1) % filters.length]);
            }}>
              <View style={styles.selectLabelStack}>
                <Text style={styles.helperText}>分组方式</Text>
                <View style={styles.inlineMeta}><Ionicons name="calendar-outline" size={14} color={ui.colors.coffee} /><Text style={styles.bodyStrong}>{filter}</Text></View>
              </View>
              <Ionicons name="chevron-down" size={15} color={ui.colors.subtext} />
            </Pressable>
            <Pressable style={styles.selectBox} onPress={() => setSortNewest((value) => !value)}>
              <View style={styles.selectLabelStack}>
                <Text style={styles.helperText}>排序方式</Text>
                <View style={styles.inlineMeta}><Ionicons name="swap-vertical-outline" size={14} color={ui.colors.coffee} /><Text style={styles.bodyStrong}>{sortNewest ? "最新优先" : "最早优先"}</Text></View>
              </View>
              <Ionicons name="chevron-down" size={15} color={ui.colors.subtext} />
            </Pressable>
          </View>
          <View style={styles.chipRow}>
            <Pressable onPress={() => setMode("grouped")} style={[styles.selectionChip, mode === "grouped" && styles.selectionChipActive]}><Text style={styles.helperText}>图片</Text></Pressable>
            <Pressable onPress={() => setMode("diagram")} style={[styles.selectionChip, mode === "diagram" && styles.selectionChipActive]}><Text style={styles.helperText}>关系图</Text></Pressable>
          </View>
        </Card>
        {mode === "grouped" ? (
          <>
            {groupEntries.map(([group, items]) => (
              <View key={group} style={styles.gallerySection}>
                <View style={styles.gallerySectionHead}>
                  <Text style={styles.galleryGroupTitle}>{group}</Text>
                  <Pressable onPress={() => onOpenAll(filter, group)} style={styles.inlineMeta}>
                    <Text style={styles.helperText}>{`${items.length} 张照片`}</Text>
                    <Ionicons name="chevron-up" size={14} color={ui.colors.subtext} />
                  </Pressable>
                </View>
                <View style={styles.galleryMasonry}>
                  {items.slice(0, 9).map((item, index) => (
                    <Pressable key={item.id} onPress={() => onOpenPreview(items, index)} style={styles.galleryLargeTile}>
                      <ImageTile source={item.source} ratio={1} />
                      {item.tags[0] ? (
                        <View style={styles.galleryLabelPill}>
                          <Ionicons name={item.tags[0] === "店景" ? "location-outline" : item.tags[0] === "咖啡豆" ? "leaf-outline" : "cafe-outline"} size={11} color={ui.colors.coffee} />
                          <Text style={styles.galleryLabelText}>{item.tags[0]}</Text>
                        </View>
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </>
        ) : (
          <Card>
            <View style={styles.chipRow}>
              {["咖啡店", "手作", "日历", "图库"].map((item, index) => (
                <View key={item} style={[styles.diagramTab, index === 1 && styles.diagramTabActive]}><Text style={styles.helperText}>{item}</Text></View>
              ))}
            </View>
            <View style={styles.diagramTree}>
              <DiagramColumn title="打卡" items={["打卡时间线", "打卡详情页", "打卡编辑页"]} />
              <DiagramColumn title="店铺" items={["店铺列表", "店铺详情页", "编辑页"]} />
              <DiagramColumn title="评测" items={["评测列表", "评测详情"]} />
              <DiagramColumn title="日记" items={["日记列表", "日记详情"]} />
            </View>
          </Card>
        )}
      </ScreenBody>
    </>
  );
}

function GalleryFullPage({
  data,
  filter,
  group,
  onBack,
  onOpenPreview
}: {
  data: AppData;
  filter: GalleryFilter;
  group?: string;
  onBack: () => void;
  onOpenPreview: (images: GalleryImage[], index: number) => void;
}) {
  const images = makeGalleryImages(data).filter((image) => {
    if (!group) return true;
    if (filter === "日期") return image.group === group;
    if (filter === "类型") return image.type === group;
    if (filter === "标签") return image.tags.includes(group);
    return image.title === group;
  });

  return (
    <>
      <PageHeader title={group || "全部图片"} left="back" onLeft={onBack} />
      <ScreenBody>
        <View style={styles.galleryGridWrap}>
          {images.map((image, index) => (
            <Pressable key={image.id} onPress={() => onOpenPreview(images, index)} style={styles.galleryTile}>
              <ImageTile source={image.source} width={104} ratio={1} />
              {image.tags.length ? <View style={styles.galleryBadge}><Ionicons name="pricetag-outline" size={10} color={ui.colors.red} /></View> : null}
            </Pressable>
          ))}
        </View>
      </ScreenBody>
    </>
  );
}

function ImagePreviewPage({
  images,
  index,
  onBack,
  onOpenTarget
}: {
  images: GalleryImage[];
  index: number;
  onBack: () => void;
  onOpenTarget: (target: OverlayScreen) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(index);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [tagOverrides, setTagOverrides] = useState<Record<string, string[]>>({});
  const visibleImages = images.filter((item) => !hiddenIds.includes(item.id));
  const safeIndex = Math.min(currentIndex, Math.max(visibleImages.length - 1, 0));
  const image = visibleImages[safeIndex];
  const tags = image ? tagOverrides[image.id] ?? image.tags : [];

  const addTag = () => {
    if (!image) return;
    const candidates = ["店景", "商品名", "人物", "器具", "手冲过程", "咖啡豆"];
    const next = candidates.find((tag) => !tags.includes(tag)) || candidates[0];
    setTagOverrides((prev) => ({ ...prev, [image.id]: [...tags.filter((tag) => tag !== next), next] }));
  };

  const removeTag = (tag: string) => {
    if (!image) return;
    setTagOverrides((prev) => ({ ...prev, [image.id]: tags.filter((item) => item !== tag) }));
  };

  const removeImageFromPreview = () => {
    if (!image) return;
    setHiddenIds((prev) => [...prev, image.id]);
    setCurrentIndex((value) => Math.max(0, Math.min(value, visibleImages.length - 2)));
  };

  if (!image) {
    return (
      <>
        <PageHeader title="图片预览" left="back" onLeft={onBack} />
        <ScreenBody>
          <Card>
            <Text style={styles.helperText}>当前分组没有可查看的图片。</Text>
          </Card>
        </ScreenBody>
      </>
    );
  }

  return (
    <>
      <PageHeader title={`${safeIndex + 1} / ${visibleImages.length}`} left="back" onLeft={onBack} />
      <ScreenBody>
        <Pressable onPress={() => setCurrentIndex((value) => Math.max(0, value - 1))} style={styles.previewImageWrap}>
          <ImageTile source={image.source} ratio={0.78} />
        </Pressable>
        <Card>
          <Pressable onPress={() => image.target && onOpenTarget(image.target)}>
            <Text style={styles.pageTitle}>{image.title}</Text>
          </Pressable>
          <Text style={styles.helperText}>{image.subtitle}</Text>
          <View style={styles.chipRow}>
            {tags.map((tag) => (
              <Pressable key={tag} onPress={() => removeTag(tag)} style={styles.selectionChip}>
                <Text style={styles.helperText}>{tag} ×</Text>
              </Pressable>
            ))}
            <Pressable onPress={addTag} style={styles.selectionChip}>
              <Text style={styles.helperText}>+ 标记</Text>
            </Pressable>
          </View>
          <View style={styles.previewNavRow}>
            <Pressable style={styles.optionBar} onPress={() => setCurrentIndex((value) => Math.max(0, value - 1))}><Text style={styles.helperText}>上一张</Text></Pressable>
            <Pressable style={styles.optionBar} onPress={() => setCurrentIndex((value) => Math.min(visibleImages.length - 1, value + 1))}><Text style={styles.helperText}>下一张</Text></Pressable>
          </View>
          <DeleteButton label="移出当前预览" onPress={removeImageFromPreview} />
        </Card>
      </ScreenBody>
    </>
  );
}

function DiagramColumn({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={{ alignItems: "center", gap: 10 }}>
      <View style={styles.diagramNode}><Text style={styles.helperText}>{title}</Text></View>
      <View style={styles.diagramLine} />
      {items.map((item) => (
        <View key={item} style={styles.diagramLeaf}><Text style={styles.helperText}>{item}</Text></View>
      ))}
    </View>
  );
}

function InfoPair({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoPair}>
      <Text style={styles.helperText}>{label}</Text>
      <Text style={styles.bodyText}>{value}</Text>
    </View>
  );
}

function InfoTableRow({ label, value, highlight, arrow }: { label: string; value: string; highlight?: boolean; arrow?: boolean }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.formLabel}>{label}</Text>
      <View style={styles.infoValueWrap}>
        <Text style={[styles.bodyText, highlight && styles.redText]}>{value}</Text>
        {arrow ? <Ionicons name="chevron-forward" size={15} color={ui.colors.subtext} /> : null}
      </View>
    </View>
  );
}

function RatingBar({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.ratingRow}>
      <Text style={styles.bodyText}>{label}</Text>
      <View style={styles.ratingTrack}>
        <View style={[styles.ratingFill, { width: `${Math.min(value / 5, 1) * 100}%` }]} />
      </View>
      <Text style={styles.ratingValue}>{value.toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContent: {
    paddingHorizontal: ui.spacing.page,
    paddingTop: 16,
    paddingBottom: ui.size.footer + 64,
    gap: ui.spacing.section
  },
  sectionBlock: {
    gap: 10
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  sectionTitle: {
    fontSize: ui.typography.section,
    fontWeight: "600",
    color: ui.colors.text
  },
  sectionTrailing: {
    fontSize: ui.typography.helper,
    color: ui.colors.subtext
  },
  fieldLabel: {
    fontSize: ui.typography.section,
    fontWeight: "600",
    color: ui.colors.text
  },
  input: {
    height: 40,
    borderRadius: 10,
    backgroundColor: "#f7f1ea",
    borderWidth: 1,
    borderColor: ui.colors.border,
    paddingHorizontal: 12,
    color: ui.colors.text,
    fontSize: ui.typography.body
  },
  selectInput: {
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f7f1ea",
    borderWidth: 1,
    borderColor: ui.colors.border,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  selectInputText: {
    flex: 1,
    fontSize: ui.typography.body,
    color: ui.colors.text
  },
  textarea: {
    height: 96,
    paddingTop: 10,
    textAlignVertical: "top"
  },
  monthTitle: {
    fontSize: ui.typography.section,
    fontWeight: "600",
    color: ui.colors.text
  },
  timelineGroup: {
    gap: 10
  },
  timelineEntry: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 8
  },
  timelineDateCol: {
    width: 44,
    paddingTop: 18,
    gap: 2
  },
  timelineTime: {
    width: 46,
    gap: 2
  },
  timelineDate: {
    fontSize: 13,
    color: ui.colors.text
  },
  timelineClock: {
    fontSize: 12,
    color: ui.colors.subtext
  },
  timelineAxis: {
    width: 12,
    alignItems: "center",
    paddingTop: 22
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#b5885f",
    backgroundColor: ui.colors.card
  },
  timelineAxisLine: {
    width: 1,
    flex: 1,
    marginTop: 6,
    backgroundColor: "#e6d6c4"
  },
  timelineCard: {
    flex: 1,
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10
  },
  timelineInfo: {
    flex: 1,
    gap: 5,
    justifyContent: "center"
  },
  timelineShopName: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
    color: ui.colors.text
  },
  timelineArea: {
    fontSize: 12,
    color: ui.colors.subtext
  },
  bodyText: {
    fontSize: ui.typography.body,
    color: ui.colors.text
  },
  bodyStrong: {
    fontSize: ui.typography.body,
    color: ui.colors.text,
    fontWeight: "600"
  },
  helperText: {
    fontSize: ui.typography.helper,
    color: ui.colors.subtext
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: ui.colors.text
  },
  inlineMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  productRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  detailProductCard: {
    width: 72,
    gap: 6
  },
  checkinShopCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    borderRadius: 16,
    backgroundColor: ui.colors.card,
    borderWidth: 1,
    borderColor: ui.colors.border
  },
  helperTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: ui.colors.text
  },
  thumbRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  moreThumb: {
    width: 76,
    height: 76,
    borderRadius: 10,
    backgroundColor: ui.colors.soft,
    alignItems: "center",
    justifyContent: "center"
  },
  moreText: {
    fontSize: 14,
    fontWeight: "600",
    color: ui.colors.text
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  selectionChip: {
    minHeight: 24,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: ui.colors.soft,
    borderWidth: 1,
    borderColor: ui.colors.border,
    alignItems: "center",
    justifyContent: "center"
  },
  selectionChipActive: {
    backgroundColor: "#f5ece6"
  },
  optionBar: {
    minHeight: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: "#fbf7f1",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10
  },
  editFieldBlock: {
    gap: 10
  },
  editImageRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  editCaption: {
    fontSize: 13,
    color: ui.colors.subtext,
    textAlign: "center"
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  selectBox: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6
  },
  selectLabelStack: {
    gap: 6
  },
  galleryFilterCard: {
    gap: 14
  },
  shopGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14
  },
  shopCard: {
    width: "48%",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    overflow: "hidden",
    shadowColor: ui.colors.shadow,
    shadowOpacity: 0.7,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3
  },
  shopCardText: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4
  },
  shopCardTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: ui.colors.text
  },
  shopCardMeta: {
    fontSize: 12,
    color: ui.colors.subtext
  },
  recordRow: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  recordThumbs: {
    flexDirection: "row",
    gap: 6
  },
  detailStrip: {
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 12
  },
  detailStripItem: {
    width: 72,
    gap: 4
  },
  miniAdd: {
    width: 72,
    height: 72,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.soft,
    alignItems: "center",
    justifyContent: "center"
  },
  heroEditBlock: {
    alignItems: "center",
    gap: 8
  },
  betweenRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  productLead: {
    fontSize: 13,
    color: ui.colors.subtext
  },
  productEditHero: {
    minHeight: 210,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    alignItems: "center",
    justifyContent: "center",
    gap: 12
  },
  productTags: {
    flexDirection: "row",
    gap: 8
  },
  softPill: {
    minHeight: 28,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#f4efe7",
    justifyContent: "center"
  },
  softPillText: {
    fontSize: 12,
    color: ui.colors.text,
    fontWeight: "500"
  },
  softPillGreen: {
    backgroundColor: "#e7f1e7"
  },
  softPillGreenText: {
    color: "#4f7c56"
  },
  infoTable: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    overflow: "hidden"
  },
  infoRow: {
    minHeight: 52,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  infoValueWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6
  },
  redText: {
    color: ui.colors.red
  },
  formTable: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    overflow: "hidden"
  },
  formRow: {
    minHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: ui.colors.border,
    flexDirection: "row",
    alignItems: "center"
  },
  formLabel: {
    width: 96,
    paddingHorizontal: 12,
    fontSize: ui.typography.body,
    color: ui.colors.subtext
  },
  formInput: {
    flex: 1,
    height: 48,
    paddingHorizontal: 12,
    fontSize: ui.typography.body,
    color: ui.colors.text
  },
  formSelect: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  formInputText: {
    flex: 1,
    fontSize: ui.typography.body,
    color: ui.colors.text
  },
  infoDivider: {
    height: 1,
    backgroundColor: ui.colors.border
  },
  categoryRow: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  categoryLead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  diaryListRow: {
    minHeight: 70,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  reviewHero: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center"
  },
  reviewCard: {
    gap: 12
  },
  ratingRow: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  ratingTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#f1e8dd",
    overflow: "hidden"
  },
  ratingFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#e14b43"
  },
  ratingValue: {
    width: 28,
    textAlign: "right",
    fontSize: 12,
    color: ui.colors.red
  },
  relatedDiaryRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  infoPair: {
    gap: 4
  },
  diaryLinkCard: {
    paddingVertical: 4
  },
  diaryLinkRow: {
    minHeight: 74,
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  diaryIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f8f2eb",
    alignItems: "center",
    justifyContent: "center"
  },
  diaryLinkLabel: {
    width: 58,
    fontSize: 16,
    color: ui.colors.coffee,
    fontWeight: "600"
  },
  diaryLinkValue: {
    flex: 1,
    textAlign: "right",
    fontSize: 15,
    lineHeight: 21,
    color: ui.colors.text
  },
  brewGrid: {
    flexDirection: "row",
    flexWrap: "wrap"
  },
  brewCell: {
    width: "50%",
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  calendarTopBar: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4
  },
  calendarArrow: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center"
  },
  calendarMonthTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: ui.colors.text
  },
  calendarCard: {
    padding: 16,
    gap: 14
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  weekLabel: {
    width: "13.5%",
    textAlign: "center",
    fontSize: 11,
    color: ui.colors.subtext
  },
  calendarMatrix: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: "#efe6dc",
    borderRadius: 16,
    overflow: "hidden"
  },
  calendarCell: {
    width: `${100 / 7}%`,
    aspectRatio: 0.86,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#efe6dc",
    paddingTop: 10,
    paddingHorizontal: 8,
    alignItems: "center"
  },
  calendarDayNumber: {
    fontSize: 16,
    fontWeight: "500",
    color: ui.colors.text
  },
  calendarMarks: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  calendarSelectedDayBadge: {
    minWidth: 34,
    height: 28,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#efb8b2",
    backgroundColor: "#fff7f4",
    alignItems: "center",
    justifyContent: "center"
  },
  calendarSelectedDay: {
    fontSize: 16,
    fontWeight: "600",
    color: ui.colors.red
  },
  calendarSelectedIcons: {
    marginTop: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  calendarAgendaCard: {
    padding: 18,
    gap: 0
  },
  calendarAgendaTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: ui.colors.text,
    marginBottom: 14
  },
  calendarAgendaRow: {
    minHeight: 88,
    flexDirection: "row",
    gap: 14,
    alignItems: "center"
  },
  calendarAgendaIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#f8f2eb",
    alignItems: "center",
    justifyContent: "center"
  },
  calendarAgendaText: {
    flex: 1,
    gap: 4
  },
  calendarAgendaMain: {
    fontSize: 15,
    fontWeight: "500",
    color: ui.colors.text
  },
  calendarAgendaSub: {
    fontSize: 12,
    color: ui.colors.subtext
  },
  calendarAgendaDivider: {
    height: 1,
    backgroundColor: ui.colors.border
  },
  galleryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  gallerySection: {
    gap: 10
  },
  gallerySectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  galleryGroupTitle: {
    fontSize: 19,
    fontWeight: "600",
    color: ui.colors.text
  },
  galleryMasonry: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  galleryLargeTile: {
    width: "31.8%",
    position: "relative"
  },
  galleryLabelPill: {
    position: "absolute",
    left: 8,
    bottom: 8,
    minHeight: 24,
    paddingHorizontal: 8,
    borderRadius: 7,
    backgroundColor: "#f2e6d7",
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  galleryLabelText: {
    fontSize: 11,
    color: ui.colors.coffee,
    fontWeight: "600"
  },
  galleryGridWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  galleryTile: {
    position: "relative"
  },
  galleryBadge: {
    position: "absolute",
    right: 5,
    top: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: ui.colors.card,
    borderWidth: 1,
    borderColor: ui.colors.border,
    alignItems: "center",
    justifyContent: "center"
  },
  previewImageWrap: {
    borderRadius: 18,
    overflow: "hidden"
  },
  previewNavRow: {
    flexDirection: "row",
    gap: 10
  },
  diagramTabs: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8
  },
  diagramTab: {
    minWidth: 58,
    minHeight: 26,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.soft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8
  },
  diagramTabActive: {
    backgroundColor: "#e6f3ef"
  },
  diagramTree: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10
  },
  diagramNode: {
    minWidth: 56,
    minHeight: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8
  },
  diagramLeaf: {
    minWidth: 64,
    minHeight: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8
  },
  diagramLine: {
    width: 1,
    height: 16,
    backgroundColor: ui.colors.border
  },
  addImageTile: {
    width: 94,
    height: 94,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card,
    alignItems: "center",
    justifyContent: "center",
    gap: 6
  }
});
