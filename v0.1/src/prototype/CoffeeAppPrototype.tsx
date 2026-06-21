import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import { BackHandler, ImageSourcePropType, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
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

/** 查找某张图片被哪些实体引用 */
function findImageReferences(data: AppData, source: ImageSourcePropType): Array<{ type: string; title: string; subtitle: string; target: OverlayScreen }> {
  const refs: Array<{ type: string; title: string; subtitle: string; target: OverlayScreen }> = [];
  // 店铺
  for (const shop of data.shops) {
    if (shop.gallery.includes(source) || shop.cover === source) {
      refs.push({ type: "店铺", title: shop.name, subtitle: shop.address, target: { screen: "shop-detail", id: shop.id } });
    }
  }
  // 商品
  for (const product of data.products) {
    const shop = data.shops.find((s) => s.id === product.shopId);
    if (product.gallery.includes(source) || product.cover === source) {
      refs.push({ type: "商品", title: product.name, subtitle: shop?.name || "", target: { screen: "product-detail", id: product.id } });
    }
  }
  // 打卡
  for (const checkin of data.checkins) {
    const shop = data.shops.find((s) => s.id === checkin.shopId);
    if (checkin.gallery.includes(source)) {
      refs.push({ type: "打卡", title: shop?.name || "已删除店铺", subtitle: `${checkin.date} ${checkin.time}`, target: { screen: "checkin-detail", id: checkin.id } });
    }
  }
  // 评测
  for (const review of data.reviews) {
    if (review.cover === source || ((review as any).gallery || []).includes(source)) {
      refs.push({ type: "评测", title: review.name, subtitle: review.category, target: { screen: "review-detail", id: review.id } });
    }
  }
  // 日记
  for (const diary of data.diaries) {
    if (diary.gallery.includes(source)) {
      refs.push({ type: "日记", title: diary.title || diary.bean || "手作记录", subtitle: `${diary.date} ${diary.time}`, target: { screen: "diary-detail", id: diary.id } });
    }
  }
  return refs;
}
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

async function pickImageFromLibrary(): Promise<ImageSourcePropType | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    console.warn("ImagePicker permission denied");
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: false,
    quality: 1,
  });
  if (!result.canceled && result.assets.length > 0) {
    return { uri: result.assets[0].uri };
  }
  return null;
}

const STORAGE_KEY = "coffee-dairy.prototype-data.v1";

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
      .catch((err) => {
        console.error("Failed to load persisted data:", err);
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
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch((err) => {
      console.error("Failed to persist data:", err);
    });
  }, [data, isHydrated]);

  // Android 硬件返回键 → 弹出 overlay，不退出应用
  useEffect(() => {
    const onBack = () => {
      if (overlayStack.length > 0) {
        pop();
        return true; // 拦截返回事件
      }
      return false; // 无 overlay 时退出应用
    };
    const subscription = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => subscription.remove();
  }, [overlayStack.length]);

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

  if (!isHydrated) {
    return (
      <AppShell>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
          <Ionicons name="cafe-outline" size={40} color={ui.colors.subtext} />
          <Text style={styles.helperText}>加载中…</Text>
        </View>
      </AppShell>
    );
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

  const reviewImages = data.reviews.flatMap((review) => {
    const all = [review.cover, ...((review as any).gallery || [])].filter(Boolean);
    return all.map((source, index) => ({
      id: `review-${review.id}-${index}`,
      source,
      title: review.name,
      subtitle: review.category,
      group: formatMonthKey(review.date.slice(0, 7)),
      type: "评测" as const,
      tags: [review.category.replace("评测", "")],
      target: { screen: "review-detail", id: review.id } as OverlayScreen
    }));
  });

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
      return <CheckinEditPage data={data} id={overlay.id} onBack={pop} onSave={(row) => { actions.saveCheckin(row); pop(); }} onDelete={(id) => { actions.deleteCheckin(id); pop(); }} onAddProduct={(shopId) => push({ screen: "product-edit", shopId })} />;
    case "checkin-images":
      return <CheckinImagesPage data={data} id={overlay.id} onBack={pop} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "shop-detail":
      return <ShopDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "shop-edit", id: overlay.id })} onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} onOpenProduct={(id) => push({ screen: "product-detail", id })} onAddProduct={() => push({ screen: "product-edit", shopId: overlay.id })} onOpenAll={(group) => push({ screen: "gallery-full", filter: "店铺", group })} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "shop-edit":
      return <ShopEditPage data={data} id={overlay.id} onBack={pop} onSave={(row) => { actions.saveShop(row); pop(); }} onDelete={(id) => { actions.deleteShop(id); pop(); }} onAddProduct={(shopId) => push({ screen: "product-edit", shopId })} />;
    case "product-detail":
      return <ProductDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "product-edit", id: overlay.id })} onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} onOpenAll={(group) => push({ screen: "gallery-full", filter: "商品", group })} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "product-edit":
      return <ProductEditPage data={data} id={overlay.id} initialShopId={overlay.shopId} onBack={pop} onSave={(row) => { actions.saveProduct(row); pop(); }} onDelete={(id) => { actions.deleteProduct(id); pop(); }} />;
    case "review-detail":
      return <ReviewDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "review-edit", id: overlay.id })} onOpenDiary={(id) => push({ screen: "diary-detail", id })} onOpenAll={(group) => push({ screen: "gallery-full", filter: "类型", group })} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "review-edit":
      return <ReviewEditPage data={data} id={overlay.id} onBack={pop} onSave={(row) => { actions.saveReview(row); pop(); }} onDelete={(id) => { actions.deleteReview(id); pop(); }} />;
    case "diary-detail":
      return <DiaryDetailPage data={data} id={overlay.id} onBack={pop} onEdit={() => push({ screen: "diary-edit", id: overlay.id })} onOpenReview={(id) => push({ screen: "review-detail", id })} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} />;
    case "diary-edit":
      return <DiaryEditPage data={data} id={overlay.id} onBack={pop} onSave={(row) => { actions.saveDiary(row); pop(); }} onDelete={(id) => { actions.deleteDiary(id); pop(); }} />;
    case "gallery-full":
      return <GalleryFullPage data={data} filter={overlay.filter} group={overlay.group} onBack={pop} onOpenPreview={(images, index) => push({ screen: "image-preview", images, index })} onDeleteImage={(imageId) => {
        const allImages = makeGalleryImages(data);
        const img = allImages.find((i) => i.id === imageId);
        if (!img) return;
        const target = img.target;
        if (target?.screen === "shop-detail") {
          const shop = data.shops.find((s) => s.id === target.id);
          if (shop) actions.saveShop({ ...shop, gallery: shop.gallery.filter((g) => g !== img.source) });
        } else if (target?.screen === "checkin-detail") {
          const checkin = data.checkins.find((c) => c.id === target.id);
          if (checkin) actions.saveCheckin({ ...checkin, gallery: checkin.gallery.filter((g) => g !== img.source) });
        } else if (target?.screen === "product-detail") {
          const product = data.products.find((p) => p.id === target.id);
          if (product) actions.saveProduct({ ...product, gallery: product.gallery.filter((g) => g !== img.source) });
        } else if (target?.screen === "diary-detail") {
          const diary = data.diaries.find((d) => d.id === target.id);
          if (diary) actions.saveDiary({ ...diary, gallery: diary.gallery.filter((g) => g !== img.source) });
        }
      }} />;
    case "image-preview":
      return <ImagePreviewPage data={data} images={overlay.images} index={overlay.index} onBack={pop} onOpenTarget={(target) => push(target)} onDeleteImage={(imageId) => {
        const img = overlay.images.find((i) => i.id === imageId);
        if (!img) return;
        const target = img.target;
        const path = (img.source as any)?.uri || "";
        if (target?.screen === "shop-detail") {
          const shop = data.shops.find((s) => s.id === target.id);
          if (shop) actions.saveShop({ ...shop, gallery: shop.gallery.filter((g) => g !== img.source) });
        } else if (target?.screen === "checkin-detail") {
          const checkin = data.checkins.find((c) => c.id === target.id);
          if (checkin) actions.saveCheckin({ ...checkin, gallery: checkin.gallery.filter((i) => i !== img.source) });
        } else if (target?.screen === "product-detail") {
          const product = data.products.find((p) => p.id === target.id);
          if (product) actions.saveProduct({ ...product, gallery: product.gallery.filter((g) => g !== img.source) });
        } else if (target?.screen === "diary-detail") {
          const diary = data.diaries.find((d) => d.id === target.id);
          if (diary) actions.saveDiary({ ...diary, gallery: diary.gallery.filter((g) => g !== img.source) });
        }
      }} />;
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

  if (Object.entries(grouped).length === 0) {
    return (
      <ScreenBody>
        <View style={{ alignItems: "center", paddingVertical: 60, gap: 8 }}>
          <Ionicons name="cafe-outline" size={36} color={ui.colors.subtext} />
          <Text style={styles.helperText}>还没有打卡记录</Text>
        </View>
      </ScreenBody>
    );
  }
  return (
    <ScreenBody>
      {Object.entries(grouped).map(([month, items]) => (
        <View key={month} style={styles.sectionBlock}>
          <Text style={styles.monthTitle}>{month}</Text>
          <View style={styles.timelineGroup}>
            {items.map((item, index) => {
            const shop = data.shops.find((shopRow) => shopRow.id === item.shopId);
            return (
              <View key={item.id} style={styles.timelineEntry}>
                <View style={styles.timelineDateCol}>
                  <Text style={styles.timelineDate}>{item.date.slice(5).replace("-", ".")}</Text>
                  <Text style={styles.timelineClock}>{item.time}</Text>
                </View>
                <View style={styles.timelineAxis}>
                  <View style={styles.timelineDot} />
                  {index !== items.length - 1 ? <View style={styles.timelineAxisLine} /> : null}
                </View>
                <Card style={styles.timelineCard}>
                  {/* 上半段：店铺信息 → 点击进入店铺详情 */}
                  <Pressable style={styles.timelineShopSection} onPress={() => shop && onOpenShop(shop.id)}>
                    <ImageTile source={shop?.cover || mockAssets.shop1} width={68} ratio={1} />
                    <View style={styles.timelineInfo}>
                      <Text style={styles.timelineShopName} numberOfLines={1}>{shop?.name || "已删除店铺"}</Text>
                      <Text style={styles.timelineArea} numberOfLines={1}>{shop?.area || "历史打卡"}</Text>
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 2 }}>
                      <Text style={[styles.helperText, { fontSize: 11 }]}>查看店铺</Text>
                      <Ionicons name="chevron-forward" size={14} color={ui.colors.subtext} />
                    </View>
                  </Pressable>
                  {/* 分隔线 */}
                  <View style={styles.timelineDivider} />
                  {/* 下半段：打卡详情 → 点击进入打卡详情页 */}
                  <Pressable style={styles.timelineCheckinSection} onPress={() => onOpenCheckin(item.id)}>
                    <Ionicons name="cafe-outline" size={16} color={ui.colors.coffee} />
                    <Text style={[styles.bodyText, { flex: 1, marginLeft: 6 }]}>查看本次打卡</Text>
                    <Ionicons name="chevron-forward" size={14} color={ui.colors.coffee} />
                  </Pressable>
                </Card>
              </View>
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
  onDelete,
  onAddProduct
}: {
  data: AppData;
  id?: string;
  onBack: () => void;
  onSave: (row: Checkin) => void;
  onDelete: (id: string) => void;
  onAddProduct?: (shopId: string) => void;
}) {
  const existing = id ? data.checkins.find((row) => row.id === id) : undefined;
  const fallbackShop = data.shops[0];
  const [dateTime, setDateTime] = useState(existing ? `${existing.date} ${existing.time}` : "2026-05-20 10:30");
  const [shopId, setShopId] = useState(existing?.shopId || fallbackShop.id);
  const [productIds, setProductIds] = useState(existing?.productIds || data.products.filter((row) => row.shopId === fallbackShop.id).slice(0, 1).map((row) => row.id));
  const [gallery, setGallery] = useState(existing?.gallery || [mockAssets.coffee1]);
  const [note, setNote] = useState(existing?.note || "");
  const shop = data.shops.find((row) => row.id === shopId) || fallbackShop;
  const availableProducts = data.products.filter((row) => row.shopId === shopId);
  const [showShopPicker, setShowShopPicker] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [showTagPicker, setShowTagPicker] = useState<number | null>(null);
  const [tagManageMode, setTagManageMode] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [allImageTags, setAllImageTags] = useState(["店景", "商品名", "人物", "器具", "手冲过程", "成品"]);
  const [galleryTags, setGalleryTags] = useState<Record<number, string[]>>({});
  const toggleTag = (index: number, tag: string) => {
    setGalleryTags((prev) => {
      const current = prev[index] || [];
      const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag];
      return { ...prev, [index]: next };
    });
  };
  // 切换图片时重置标签管理模式
  useEffect(() => {
    setTagManageMode(false);
    setNewTagName("");
  }, [showTagPicker]);
  const selectedProducts = data.products.filter((row) => productIds.includes(row.id));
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
          <SelectInput value={shop.name} onPress={() => setShowShopPicker(true)} />
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>商品</FieldLabel>
          {selectedProducts.length ? (
            <View style={styles.editProductGrid}>
              {selectedProducts.map((product) => (
                <View key={product.id} style={styles.editProductCard}>
                  <ImageTile source={product.cover} ratio={1} />
                  <Pressable style={styles.editProductRemove} onPress={() => setProductIds((prev) => prev.filter((id) => id !== product.id))}>
                    <Ionicons name="close" size={10} color="#fff" />
                  </Pressable>
                  <Text style={styles.editProductName} numberOfLines={1}>{product.name}</Text>
                  <Text style={styles.editProductPrice}>{product.price}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.helperText}>未选择商品</Text>
          )}
          <View style={styles.editProductActions}>
            <Pressable style={styles.editProductAddBtn} onPress={() => setShowProductPicker(true)}>
              <Ionicons name="add-circle-outline" size={16} color={ui.colors.coffee} />
              <Text style={styles.editProductAddText}>从已有选择</Text>
            </Pressable>
            <Pressable style={styles.editProductAddBtn} onPress={() => onAddProduct?.(shopId)}>
              <Ionicons name="add" size={16} color={ui.colors.red} />
              <Text style={[styles.editProductAddText, { color: ui.colors.red }]}>新建商品</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>打卡图片</FieldLabel>
          <View style={styles.editImageRow}>
            {gallery.map((image, index) => (
              <View key={index}>
                <Pressable onPress={() => setShowTagPicker(showTagPicker === index ? null : index)}>
                  <ImageTile source={image} width={94} ratio={1} />
                  <Pressable style={styles.editImageRemove} onPress={() => {
                    setGallery((prev) => prev.filter((_, i) => i !== index));
                    setShowTagPicker((prev) => (prev === index ? null : prev));
                  }}>
                    <Ionicons name="close" size={12} color="#fff" />
                  </Pressable>
                </Pressable>
                {galleryTags[index]?.length ? (
                  <View style={styles.editImageTagRow}>
                    {galleryTags[index].slice(0, 2).map((tag) => (
                      <Text key={tag} style={styles.editImageTagBadge}>{tag}</Text>
                    ))}
                    {galleryTags[index].length > 2 ? <Text style={styles.helperText}>+{galleryTags[index].length - 2}</Text> : null}
                  </View>
                ) : null}
              </View>
            ))}
            <Pressable style={styles.addImageTile} onPress={async () => { const img = await pickImageFromLibrary(); if (img) setGallery((prev) => [...prev, img]); }}>
              <Ionicons name="add" size={20} color={ui.colors.subtext} />
              <Text style={styles.helperText}>添加图片</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <Text style={styles.editCaption}>{`${shop.name.split(" ")[0]}    拿铁`}</Text>
        </View>
        <Input value={note} onChangeText={setNote} multiline />
        {existing ? <DeleteButton label="删除打卡" onPress={() => onDelete(existing.id)} /> : null}
      </ScreenBody>

      {/* 店铺选择弹层 */}
      {showShopPicker ? (
        <Pressable style={styles.overlayBackdrop} onPress={() => setShowShopPicker(false)}>
          <Pressable style={styles.overlayPanel} onPress={() => {}}>
            <Text style={styles.overlayTitle}>选择店铺</Text>
            {data.shops.map((item) => (
              <Pressable
                key={item.id}
                style={[styles.overlayRow, item.id === shopId && styles.overlayRowActive]}
                onPress={() => {
                  setShopId(item.id);
                  setProductIds([]); // 切换店铺时清空商品选择，让用户重新选
                  setShowShopPicker(false);
                }}
              >
                <Text style={[styles.overlayRowText, item.id === shopId && styles.overlayRowTextActive]}>{item.name}</Text>
                {item.id === shopId ? <Ionicons name="checkmark" size={18} color={ui.colors.red} /> : null}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      ) : null}

      {/* 标签编辑弹层 */}
      {showTagPicker !== null ? (
        <Pressable style={styles.overlayBackdrop} onPress={() => { setShowTagPicker(null); setTagManageMode(false); setNewTagName(""); }}>
          <Pressable style={styles.overlayPanel} onPress={() => {}}>
            {tagManageMode ? (
              <>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <Text style={styles.overlayTitle}>管理标签</Text>
                  <Pressable onPress={() => { setTagManageMode(false); setNewTagName(""); }}>
                    <Text style={[styles.helperText, { color: ui.colors.red }]}>完成</Text>
                  </Pressable>
                </View>
                {/* 已有标签列表 */}
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                  {allImageTags.map((tag) => (
                    <View key={tag} style={[styles.editImageTagChip, { flexDirection: "row", alignItems: "center", gap: 4 }]}>
                      <Text style={styles.editImageTagChipText}>{tag}</Text>
                      <Pressable onPress={() => setAllImageTags((prev) => prev.filter((t) => t !== tag))}>
                        <Ionicons name="close" size={12} color={ui.colors.subtext} />
                      </Pressable>
                    </View>
                  ))}
                </View>
                {/* 添加新标签 */}
                <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                  <TextInput value={newTagName} onChangeText={setNewTagName} placeholder="输入新标签" placeholderTextColor={ui.colors.subtext} style={styles.input} />
                  <Pressable
                    onPress={() => {
                      const trimmed = newTagName.trim();
                      if (trimmed && !allImageTags.includes(trimmed)) {
                        setAllImageTags((prev) => [...prev, trimmed]);
                        setNewTagName("");
                      }
                    }}
                    style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: ui.colors.red }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "600", fontSize: 13 }}>添加</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.overlayTitle}>编辑标签</Text>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <Text style={styles.helperText}>点击标签切换选择（可多选）</Text>
                  <Pressable onPress={() => setTagManageMode(true)}>
                    <Text style={[styles.helperText, { color: ui.colors.coffee }]}>管理</Text>
                  </Pressable>
                </View>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                  {allImageTags.map((tag) => {
                    const active = showTagPicker !== null && (galleryTags[showTagPicker]?.includes(tag) ?? false);
                    return (
                      <Pressable key={tag} style={[styles.editImageTagChip, active && styles.editImageTagChipActive]} onPress={() => toggleTag(showTagPicker, tag)}>
                        <Text style={[styles.editImageTagChipText, active && styles.editImageTagChipTextActive]}>{tag}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      ) : null}

      {/* 商品选择弹层 */}
      {showProductPicker ? (
        <Pressable style={styles.overlayBackdrop} onPress={() => setShowProductPicker(false)}>
          <Pressable style={styles.overlayPanel} onPress={() => {}}>
            <Text style={styles.overlayTitle}>选择商品</Text>
            {availableProducts.map((product) => {
              const selected = productIds.includes(product.id);
              return (
                <Pressable
                  key={product.id}
                  style={[styles.overlayRow, selected && styles.overlayRowActive]}
                  onPress={() => setProductIds((prev) => prev.includes(product.id) ? prev.filter((id) => id !== product.id) : [...prev, product.id])}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.overlayRowText}>{product.name}</Text>
                    <Text style={styles.helperText}>{product.price}</Text>
                  </View>
                  {selected ? <Ionicons name="checkmark" size={18} color={ui.colors.red} /> : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      ) : null}
    </>
  );
}

function ShopListPage({ shops, onOpenShop }: { shops: Shop[]; onOpenShop: (id: string) => void }) {
  const [sort, setSort] = useState<"visits" | "area">("visits");
  const [areaFilter, setAreaFilter] = useState("全部地区");
  const [showAreaPicker, setShowAreaPicker] = useState(false);
  const [showSortPicker, setShowSortPicker] = useState(false);
  const [areaLevel, setAreaLevel] = useState<"province" | "city" | "district">("province");
  const [areaProvince, setAreaProvince] = useState<string | null>(null);
  const [areaCity, setAreaCity] = useState<string | null>(null);
  // 从店铺数据构建地区层级
  const provinces = [...new Set(shops.map((s) => s.province))];
  const citiesInProvince = areaProvince ? [...new Set(shops.filter((s) => s.province === areaProvince).map((s) => s.city))] : [];
  const areasInCity = areaCity ? [...new Set(shops.filter((s) => s.city === areaCity).map((s) => s.area))] : [];
  const filteredShops = areaFilter === "全部地区" ? shops : areaFilter.startsWith("city:") ? shops.filter((s) => s.city === areaFilter.replace("city:", "")) : shops.filter((s) => s.area === areaFilter);
  const sortedShops = [...filteredShops].sort((a, b) => sort === "area" ? a.area.localeCompare(b.area) : b.visits - a.visits);

  return (
    <ScreenBody>
      <View style={styles.toolbar}>
        <Pressable style={styles.selectBox} onPress={() => setShowAreaPicker(true)}>
          <Text style={styles.helperText}>{areaFilter}</Text>
          <Ionicons name="chevron-down" size={12} color={ui.colors.subtext} />
        </Pressable>
        <Pressable style={styles.selectBox} onPress={() => setShowSortPicker(true)}>
          <Text style={styles.helperText}>{sort === "visits" ? "按访问次数" : "按地区"}</Text>
          <Ionicons name="chevron-down" size={12} color={ui.colors.subtext} />
        </Pressable>
      </View>
      <View style={styles.shopGrid}>
        {sortedShops.length === 0 ? (
          <View style={{ width: "100%", alignItems: "center", paddingVertical: 40, gap: 8 }}>
            <Ionicons name="storefront-outline" size={36} color={ui.colors.subtext} />
            <Text style={styles.helperText}>暂无店铺</Text>
          </View>
        ) : sortedShops.map((shop) => (
          <Pressable key={shop.id} onPress={() => onOpenShop(shop.id)} style={styles.shopCard}>
            <ImageTile source={shop.cover} ratio={1.16} />
            <View style={styles.shopCardText}>
              <Text style={styles.shopCardTitle} numberOfLines={1}>{shop.name.replace(" 上海", " ")}</Text>
              <Text style={styles.shopCardMeta} numberOfLines={1}>{`${shop.city} ${shop.area}`}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* 地区选择弹层 — 级联选择 */}
      {showAreaPicker ? (
        <Pressable style={styles.overlayBackdrop} onPress={() => { setShowAreaPicker(false); setAreaLevel("province"); setAreaProvince(null); setAreaCity(null); }}>
          <Pressable style={styles.overlayPanel} onPress={() => {}}>
            {/* 顶部导航 */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
              {areaLevel !== "province" ? (
                <Pressable onPress={() => setAreaLevel(areaLevel === "city" ? "province" : "city")} style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}>
                  <Ionicons name="chevron-back" size={20} color={ui.colors.text} />
                </Pressable>
              ) : null}
              <Text style={styles.overlayTitle}>
                {areaLevel === "province" ? "选择省份" : areaLevel === "city" ? "选择城市" : "选择区域"}
              </Text>
            </View>
            {/* 全部地区快捷选项 */}
            {areaLevel === "province" ? (
              <Pressable style={styles.overlayRow} onPress={() => { setAreaFilter("全部地区"); setShowAreaPicker(false); setAreaLevel("province"); setAreaProvince(null); setAreaCity(null); }}>
                <Text style={styles.overlayRowText}>全部地区</Text>
                {areaFilter === "全部地区" ? <Ionicons name="checkmark" size={18} color={ui.colors.red} /> : null}
              </Pressable>
            ) : null}
            {/* 省份列表 */}
            {areaLevel === "province" ? provinces.map((prov) => (
              <Pressable key={prov} style={styles.overlayRow} onPress={() => { setAreaProvince(prov); setAreaLevel("city"); }}>
                <Text style={styles.overlayRowText}>{prov}</Text>
                <Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} />
              </Pressable>
            )) : null}
            {/* 城市列表 */}
            {areaLevel === "city" ? citiesInProvince.map((city) => (
              <Pressable key={city} style={styles.overlayRow} onPress={() => { setAreaCity(city); setAreaLevel("district"); }}>
                <Text style={styles.overlayRowText}>{city}</Text>
                <Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} />
              </Pressable>
            )) : null}
            {/* 区域列表 */}
            {areaLevel === "district" ? (
              <>
                {/* 全城选项 */}
                <Pressable style={[styles.overlayRow, areaFilter === `city:${areaCity}` && styles.overlayRowActive]} onPress={() => { setAreaFilter(`city:${areaCity}`); setShowAreaPicker(false); setAreaLevel("province"); setAreaProvince(null); setAreaCity(null); }}>
                  <Text style={[styles.overlayRowText, areaFilter === `city:${areaCity}` && styles.overlayRowTextActive]}>{areaCity} · 全城</Text>
                  {areaFilter === `city:${areaCity}` ? <Ionicons name="checkmark" size={18} color={ui.colors.red} /> : null}
                </Pressable>
                {areasInCity.map((area) => (
                  <Pressable key={area} style={[styles.overlayRow, area === areaFilter && styles.overlayRowActive]} onPress={() => { setAreaFilter(area); setShowAreaPicker(false); setAreaLevel("province"); setAreaProvince(null); setAreaCity(null); }}>
                    <Text style={[styles.overlayRowText, area === areaFilter && styles.overlayRowTextActive]}>{area}</Text>
                    {area === areaFilter ? <Ionicons name="checkmark" size={18} color={ui.colors.red} /> : null}
                  </Pressable>
                ))}
              </>
            ) : null}
          </Pressable>
        </Pressable>
      ) : null}

      {/* 排序选择弹层 */}
      {showSortPicker ? (
        <Pressable style={styles.overlayBackdrop} onPress={() => setShowSortPicker(false)}>
          <Pressable style={styles.overlayPanel} onPress={() => {}}>
            <Text style={styles.overlayTitle}>排序方式</Text>
            {[{ key: "visits" as const, label: "按访问次数" }, { key: "area" as const, label: "按地区" }].map((item) => (
              <Pressable
                key={item.key}
                style={[styles.overlayRow, sort === item.key && styles.overlayRowActive]}
                onPress={() => { setSort(item.key); setShowSortPicker(false); }}
              >
                <Text style={[styles.overlayRowText, sort === item.key && styles.overlayRowTextActive]}>{item.label}</Text>
                {sort === item.key ? <Ionicons name="checkmark" size={18} color={ui.colors.red} /> : null}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      ) : null}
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
          <Text style={styles.helperText}>{`访问次数 ${records.length}`}</Text>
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
        {/* 用户评价 */}
        <View style={styles.sectionBlock}>
          <SectionTitle>用户评价</SectionTitle>
          <Text style={styles.bodyText}>{shop.note || "暂无评价"}</Text>
        </View>

        <View style={styles.sectionBlock}>
          <SectionTitle>打卡记录</SectionTitle>
          {records.length ? records.map((record) => (
            <Pressable key={record.id} onPress={() => onOpenCheckin(record.id)} style={styles.recordRow}>
              <Text style={styles.bodyText}>{`${record.date} ${record.time}`}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                {record.gallery.slice(0, 2).map((image, index) => <ImageTile key={index} source={image} width={30} ratio={1} />)}
                <Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} />
              </View>
            </Pressable>
          )) : <Text style={styles.helperText}>暂无打卡记录</Text>}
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
  onDelete,
  onAddProduct
}: {
  data: AppData;
  id?: string;
  onBack: () => void;
  onSave: (row: Shop) => void;
  onDelete: (id: string) => void;
  onAddProduct?: (shopId: string) => void;
}) {
  const existing = id ? data.shops.find((row) => row.id === id) : undefined;
  const [name, setName] = useState(existing?.name || "");
  const [address, setAddress] = useState(existing?.address || "");
  const [cover, setCover] = useState(existing?.cover || mockAssets.shop1);
  const [gallery, setGallery] = useState<ImageSourcePropType[]>(existing?.gallery || []);
  const [note, setNote] = useState("空间大，座位舒服，咖啡稳定，推荐拿铁。");
  return (
    <>
      <PageHeader left="取消" onLeft={onBack} rightText="保存" onRightText={() => onSave({
        id: existing?.id || `shop-${Date.now()}`,
        name: name || "新店铺",
        address: address || "待补充地址",
        city: existing?.city || "上海",
        province: existing?.province || "上海市",
        area: existing?.area || "静安区",
        visits: existing?.visits || 0,
        cover,
        note,
        gallery
      })} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>店铺图片</FieldLabel>
          <Pressable style={{ alignItems: "center", gap: 8 }} onPress={async () => {
            const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!perm.granted) return;
            const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.8, mediaTypes: ImagePicker.MediaTypeOptions.Images });
            if (!result.canceled && result.assets[0]) {
              setCover({ uri: result.assets[0].uri });
            }
          }}>
            <ImageTile source={cover} width={160} ratio={1.35} />
            <Text style={styles.helperText}>点击从相册选择</Text>
          </Pressable>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>店铺图库</FieldLabel>
          <View style={styles.editImageRow}>
            {gallery.map((image, index) => (
              <View key={index}>
                <ImageTile source={image} width={76} ratio={1} />
                <Pressable style={styles.editImageRemove} onPress={() => setGallery((prev) => prev.filter((_, i) => i !== index))}>
                  <Ionicons name="close" size={12} color="#fff" />
                </Pressable>
              </View>
            ))}
            <Pressable style={styles.addImageTile} onPress={async () => { const img = await pickImageFromLibrary(); if (img) setGallery((prev) => [...prev, img]); }}>
              <Ionicons name="add" size={20} color={ui.colors.subtext} />
              <Text style={styles.helperText}>添加图片</Text>
            </Pressable>
          </View>
        </View>
        {existing ? (
          <View style={styles.sectionBlock}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <FieldLabel>商品管理</FieldLabel>
              <Pressable onPress={() => onAddProduct?.(existing.id)}><Text style={[styles.helperText, { color: ui.colors.red }]}>+ 新建商品</Text></Pressable>
            </View>
            {data.products.filter((p) => p.shopId === existing.id).map((product) => (
              <View key={product.id} style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 }}>
                <ImageTile source={product.cover} width={44} ratio={1} />
                <Text style={[styles.bodyText, { flex: 1 }]}>{product.name}</Text>
                <Text style={styles.helperText}>{product.price}</Text>
              </View>
            ))}
          </View>
        ) : null}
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
          {item.tags?.length ? (
            <View style={styles.productTags}>
              {item.tags.map((tag: string) => (
                <View key={tag} style={styles.softPill}><Text style={styles.softPillText}>{tag}</Text></View>
              ))}
            </View>
          ) : null}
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
          <Text style={styles.bodyText}>{(item as any).note || "暂无评价"}</Text>
        </View>
        <View style={styles.sectionBlock}>
          <SectionTitle>打卡记录</SectionTitle>
          {records.length ? records.map((record) => (
            <Pressable key={record.id} onPress={() => onOpenCheckin(record.id)} style={styles.recordRow}>
              <Text style={styles.bodyText}>{`${record.date} ${record.time}`}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                {record.gallery.slice(0, 2).map((image, index) => <ImageTile key={index} source={image} width={30} ratio={1} />)}
                <Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} />
              </View>
            </Pressable>
          )) : <Text style={styles.helperText}>暂无打卡记录</Text>}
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
  const [tags, setTags] = useState<string[]>(existing?.tags || []);
  const [newTag, setNewTag] = useState("");
  const [productGallery, setProductGallery] = useState<ImageSourcePropType[]>(existing?.gallery || []);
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
        tags,
        gallery: productGallery
      })} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>商品图片</FieldLabel>
          <Pressable style={styles.productEditHero} onPress={async () => {
            const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!perm.granted) return;
            const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.8, mediaTypes: ImagePicker.MediaTypeOptions.Images });
            if (!result.canceled && result.assets[0]) setCover({ uri: result.assets[0].uri });
          }}>
            <ImageTile source={cover} width={230} ratio={1.7} />
            <Text style={styles.bodyStrong}>点击从相册选择</Text>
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
          <FieldLabel>商品图库</FieldLabel>
          <View style={styles.editImageRow}>
            {productGallery.map((image, index) => (
              <View key={index}>
                <ImageTile source={image} width={76} ratio={1} />
                <Pressable style={styles.editImageRemove} onPress={() => setProductGallery((prev) => prev.filter((_, i) => i !== index))}>
                  <Ionicons name="close" size={12} color="#fff" />
                </Pressable>
              </View>
            ))}
            <Pressable style={styles.addImageTile} onPress={async () => { const img = await pickImageFromLibrary(); if (img) setProductGallery((prev) => [...prev, img]); }}>
              <Ionicons name="add" size={20} color={ui.colors.subtext} />
              <Text style={styles.helperText}>添加图片</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>标签</FieldLabel>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
            {tags.map((tag) => (
              <View key={tag} style={[styles.softPill, { flexDirection: "row", alignItems: "center", gap: 4 }]}>
                <Text style={styles.softPillText}>{tag}</Text>
                <Pressable onPress={() => setTags((prev) => prev.filter((t) => t !== tag))}>
                  <Ionicons name="close" size={12} color={ui.colors.subtext} />
                </Pressable>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
            <TextInput value={newTag} onChangeText={setNewTag} placeholder="输入新标签" placeholderTextColor={ui.colors.subtext} style={[styles.input, { flex: 1 }]} />
            <Pressable
              onPress={() => { const t = newTag.trim(); if (t && !tags.includes(t)) { setTags((prev) => [...prev, t]); setNewTag(""); } }}
              style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: ui.colors.red }}
            >
              <Text style={{ color: "#fff", fontWeight: "600", fontSize: 13 }}>添加</Text>
            </Pressable>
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
  const [filterCategory, setFilterCategory] = useState<string>("全部");
  const categories = ["全部", ...new Set(reviews.map((r) => r.category.replace("评测", "")))];
  const filtered = filterCategory === "全部" ? reviews : reviews.filter((r) => r.category.replace("评测", "") === filterCategory);

  return (
    <ScreenBody>
      {/* 分类筛选 */}
      <View style={styles.chipRow}>
        {categories.map((cat) => (
          <Pressable key={cat} onPress={() => setFilterCategory(cat)} style={[styles.selectionChip, filterCategory === cat && styles.selectionChipActive]}>
            <Text style={styles.helperText}>{cat}</Text>
          </Pressable>
        ))}
      </View>
      {/* 评测网格 */}
      <View style={styles.shopGrid}>
        {filtered.map((review) => (
          <Pressable key={review.id} onPress={() => onOpenReview(review.id)} style={styles.shopCard}>
            <ImageTile source={review.cover} ratio={1.16} />
            <View style={styles.shopCardText}>
              <Text style={styles.shopCardTitle} numberOfLines={1}>{review.name}</Text>
              <Text style={styles.shopCardMeta} numberOfLines={1}>{review.brand}</Text>
              <Text style={styles.shopCardMeta}>{review.category.replace("评测", "")}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScreenBody>
  );
}

function ReviewDetailPage({ data, id, onBack, onEdit, onOpenDiary, onOpenAll, onOpenPreview }: { data: AppData; id: string; onBack: () => void; onEdit: () => void; onOpenDiary: (id: string) => void; onOpenAll?: (group: string) => void; onOpenPreview?: (images: GalleryImage[], index: number) => void }) {
  const review = data.reviews.find((row) => row.id === id) || data.reviews.find((row) => row.category === id.replace("category:", "")) || data.reviews[0];
  const relatedDiaries = data.diaries.filter((diary) => diary.gear.includes(review.name.split(" ")[0]) || diary.bean.includes(review.name.split(" ")[0])).slice(0, 2);
  const reviewGalleryImages = [review.cover, ...((review as any).gallery || [])].filter(Boolean).map((source, index) => ({
    id: `${review.id}-${index}`,
    source,
    title: review.name,
    subtitle: review.category.replace("评测", ""),
    group: review.name,
    type: "评测" as const,
    tags: [review.category.replace("评测", "")],
    target: { screen: "review-detail", id: review.id } as OverlayScreen
  }));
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
          <Pressable onPress={() => onOpenAll?.(review.name)}>
            <SectionTitle trailing="查看全部">图片</SectionTitle>
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.detailStrip}>
              {reviewGalleryImages.map((img, index) => (
                <Pressable key={img.id} onPress={() => onOpenPreview?.(reviewGalleryImages, index)}>
                  <ImageTile source={img.source} width={74} ratio={1.28} />
                </Pressable>
              ))}
            </View>
          </ScrollView>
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
  const [category, setCategory] = useState(((existing as any)?.category || "器具").replace("评测", ""));
  const [cover, setCover] = useState(existing?.cover || mockAssets.coffee1);
  const [reviewGallery, setReviewGallery] = useState<ImageSourcePropType[]>((existing as any)?.gallery || []);
  const [reviewDate, setReviewDate] = useState((existing as any)?.date || "");
  const [channel, setChannel] = useState(existing?.channel || "");
  const [price, setPrice] = useState(existing?.price || "¥");
  const getRatingKeys = (cat: string) => {
    const c = cat.replace("评测", "");
    if (c === "器具") return ["外观设计", "易用程度", "清洁难度", "性价比", "推荐度"];
    if (c === "咖啡豆") return ["香气", "甜感", "干净度", "层次", "推荐度"];
    if (c === "咖啡液") return ["便利性", "浓度", "甜感", "性价比", "推荐度"];
    if (c === "咖啡粉") return ["香气", "便利性", "浓度", "性价比", "推荐度"];
    return ["风味", "性价比", "推荐度"];
  };
  const [ratings, setRatings] = useState<Record<string, number>>(
    Object.fromEntries(((existing as any)?.ratings || getRatingKeys(category).map((k) => [k, 0] as [string, number])).map(([label, stars]: [string, number]) => [label, stars]))
  );
  const [note, setNote] = useState(existing?.note || "");
  const allCategories = [{ id: "器具", label: "器具" }, { id: "咖啡豆", label: "咖啡豆" }, { id: "咖啡液", label: "咖啡液" }, { id: "咖啡粉", label: "咖啡粉" }, { id: "成品咖啡", label: "成品咖啡" }];
  const setRating = (key: string, val: number) => setRatings((prev) => ({ ...prev, [key]: val }));
  return (
    <>
      <PageHeader title="评测编辑页" left="取消" onLeft={onBack} rightText="保存" onRightText={() => onSave({
        ...review,
        id: existing?.id || `review-${Date.now()}`,
        name: name || "新评测",
        brand,
        category: category + "评测",
        cover,
        gallery: reviewGallery,
        date: reviewDate,
        channel,
        price,
        ratings: Object.entries(ratings).filter(([, v]) => v > 0).map(([label, stars]) => [label, stars]),
        note
      } as any)} />
      <ScreenBody>
        {/* 封面图片 — 和店铺编辑页一致 */}
        <View style={styles.sectionBlock}>
          <FieldLabel>封面图片</FieldLabel>
          <Pressable style={{ alignItems: "center", gap: 8 }} onPress={async () => {
            const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!perm.granted) return;
            const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
            if (!result.canceled && result.assets[0]) setCover({ uri: result.assets[0].uri });
          }}>
            <ImageTile source={cover} width={160} ratio={1.35} />
            <Text style={styles.helperText}>点击从相册选择</Text>
          </Pressable>
        </View>
        {/* 图片图库 — 和店铺编辑页一致 */}
        <View style={styles.sectionBlock}>
          <FieldLabel>图片图库</FieldLabel>
          <View style={styles.editImageRow}>
            {reviewGallery.map((image, index) => (
              <View key={index}>
                <ImageTile source={image} width={76} ratio={1} />
                <Pressable style={styles.editImageRemove} onPress={() => setReviewGallery((prev) => prev.filter((_, i) => i !== index))}>
                  <Ionicons name="close" size={12} color="#fff" />
                </Pressable>
              </View>
            ))}
            <Pressable style={styles.addImageTile} onPress={async () => { const img = await pickImageFromLibrary(); if (img) setReviewGallery((prev) => [...prev, img]); }}>
              <Ionicons name="add" size={20} color={ui.colors.subtext} />
              <Text style={styles.helperText}>添加图片</Text>
            </Pressable>
          </View>
        </View>
        {/* 基本信息 */}
        <Card>
          <SectionTitle>基本信息</SectionTitle>
          <FieldLabel>类别</FieldLabel>
          <View style={styles.chipRow}>{allCategories.map((item) => (
            <Pressable key={item.id} onPress={() => setCategory(item.id)} style={[styles.selectionChip, category === item.id && styles.selectionChipActive]}>
              <Text style={styles.helperText}>{item.label}</Text>
            </Pressable>
          ))}</View>
          <FieldLabel>名称</FieldLabel>
          <Input value={name} onChangeText={setName} />
          <FieldLabel>品牌</FieldLabel>
          <Input value={brand} onChangeText={setBrand} />
        </Card>
        {/* 购买信息 */}
        <Card>
          <SectionTitle>购买信息</SectionTitle>
          <FieldLabel>购买日期</FieldLabel>
          <Input value={reviewDate} onChangeText={setReviewDate} />
          <FieldLabel>购买渠道</FieldLabel>
          <Input value={channel} onChangeText={setChannel} />
          <FieldLabel>价格</FieldLabel>
          <Input value={price} onChangeText={setPrice} />
        </Card>
        {/* 评分 */}
        <Card>
          <SectionTitle>评分（满分 5 分）</SectionTitle>
          {getRatingKeys(category).map((key) => (
            <RatingBar key={key} label={key} value={ratings[key] || 0} onPress={(val) => setRating(key, val)} />
          ))}
        </Card>
        {/* 文字评价 */}
        <Card>
          <SectionTitle>评测心得</SectionTitle>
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
      {diaries.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 60, gap: 8 }}>
          <Ionicons name="flask-outline" size={36} color={ui.colors.subtext} />
          <Text style={styles.helperText}>还没有手作记录</Text>
        </View>
      ) : diaries.map((item) => (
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
        <View style={styles.sectionBlock}>
          <Text style={styles.pageTitle}>{item.title}</Text>
        </View>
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
              ["thermometer-outline", "水温", (item as any).waterTemp],
              ["resize-outline", "粉水比", (item as any).brewRatio],
              ["git-branch-outline", "粉量", (item as any).dose],
              ["speedometer-outline", "研磨度", (item as any).grind],
              ["water-outline", "水量", (item as any).waterVolume],
              ["time-outline", "萃取时间", (item as any).extractionTime]
            ].filter(([, , v]) => v).map(([icon, label, value]) => (
              <View key={label} style={styles.brewCell}>
                <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={16} color={ui.colors.coffee} />
                <Text style={styles.helperText}>{label}</Text>
                <Text style={styles.bodyStrong}>{value as string}</Text>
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
  const [method, setMethod] = useState((existing as any)?.method || "");
  const [showReviewPicker, setShowReviewPicker] = useState<"bean" | "gear" | null>(null);
  const [waterTemp, setWaterTemp] = useState((existing as any)?.waterTemp || "");
  const [brewRatio, setBrewRatio] = useState((existing as any)?.brewRatio || "");
  const [dose, setDose] = useState((existing as any)?.dose || "");
  const [grind, setGrind] = useState((existing as any)?.grind || "");
  const [waterVolume, setWaterVolume] = useState((existing as any)?.waterVolume || "");
  const [extractionTime, setExtractionTime] = useState((existing as any)?.extractionTime || "");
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
        method,
        waterTemp,
        brewRatio,
        dose,
        grind,
        waterVolume,
        extractionTime,
        gallery,
        note
      } as any)} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>冲煮时间</FieldLabel>
          <Input value={dateTime} onChangeText={setDateTime} />
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>关联评测</FieldLabel>
          <SelectInput value={bean || "未选择"} onPress={() => setShowReviewPicker("bean")} />
          <View style={{ height: 6 }} />
          <SelectInput value={gear || "未选择"} onPress={() => setShowReviewPicker("gear")} />
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>冲煮方式</FieldLabel>
          <Input value={method} onChangeText={setMethod} />
          <FieldLabel>冲煮参数</FieldLabel>
          {[
            ["水温", waterTemp, setWaterTemp, "如 92°C"],
            ["粉水比", brewRatio, setBrewRatio, "如 1:16"],
            ["粉量", dose, setDose, "如 15g"],
            ["研磨度", grind, setGrind, "如 中细研磨"],
            ["水量", waterVolume, setWaterVolume, "如 240ml"],
            ["萃取时间", extractionTime, setExtractionTime, "如 2:30"]
          ].map(([label, val, setter, placeholder]) => (
            <View key={label as string} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={[styles.helperText, { width: 56 }]}>{label as string}</Text>
              <TextInput value={val as string} onChangeText={setter as any} placeholder={placeholder as string} placeholderTextColor={ui.colors.subtext} style={[styles.input, { flex: 1 }]} />
            </View>
          ))}
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>日记图片</FieldLabel>
          <View style={styles.editImageRow}>
            {gallery.map((image, index) => (
              <View key={index}>
                <ImageTile source={image} width={76} ratio={1} />
                <Pressable style={styles.editImageRemove} onPress={() => setGallery((prev) => prev.filter((_, i) => i !== index))}>
                  <Ionicons name="close" size={12} color="#fff" />
                </Pressable>
              </View>
            ))}
            <Pressable style={styles.addImageTile} onPress={async () => { const img = await pickImageFromLibrary(); if (img) setGallery((prev) => [...prev, img]); }}>
              <Ionicons name="add" size={20} color={ui.colors.subtext} />
              <Text style={styles.helperText}>添加图片</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>手作记录</FieldLabel>
          <Input value={note} onChangeText={setNote} multiline />
        </View>
        {existing ? <DeleteButton label="删除日记" onPress={() => onDelete(existing.id)} /> : null}
      </ScreenBody>

      {/* 关联评测选择弹层 */}
      {showReviewPicker ? (
        <Pressable style={styles.overlayBackdrop} onPress={() => setShowReviewPicker(null)}>
          <Pressable style={styles.overlayPanel} onPress={() => {}}>
            <Text style={styles.overlayTitle}>{showReviewPicker === "bean" ? "选择咖啡豆" : "选择器具"}</Text>
            <Pressable style={styles.overlayRow} onPress={() => { setShowReviewPicker(null); }}>
              <Text style={[styles.overlayRowText, { color: ui.colors.subtext }]}>不关联</Text>
            </Pressable>
            {data.reviews.map((r) => (
              <Pressable
                key={r.id}
                style={styles.overlayRow}
                onPress={() => {
                  if (showReviewPicker === "bean") setBean(r.name);
                  else setGear(r.name);
                  setShowReviewPicker(null);
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.overlayRowText}>{r.name}</Text>
                  <Text style={styles.helperText}>{r.category.replace("评测", "")} · {r.brand}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} />
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      ) : null}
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
          <View style={styles.weekRow}>{["日", "一", "二", "三", "四", "五", "六"].map((day) => <View key={day} style={styles.weekCell}><Text style={styles.weekLabel}>{day}</Text></View>)}</View>
          <View style={styles.calendarMatrix}>
            {cells.map((day, index) => {
              const date = day ? `${month}-${String(day).padStart(2, "0")}` : "";
              const selected = date === selectedDate;
              const showCoffee = Boolean(day && data.checkins.some((row) => row.date === date));
              const showHandmade = Boolean(day && data.diaries.some((row) => row.date === date));

              return (
                <Pressable key={`${day ?? "empty"}-${index}`} style={[styles.calendarCell, selected && styles.calendarCellSelected]} onPress={() => day && onSelectDate(date)}>
                  {!day ? null : (
                    <>
                      <View style={[styles.calendarDayWrap, selected && styles.calendarDayWrapSelected]}>
                        <Text style={[styles.calendarDayNumber, selected && styles.calendarDaySelected]}>{day}</Text>
                      </View>
                      <View style={styles.calendarMarks}>
                        {showCoffee ? <Ionicons name="cafe-outline" size={10} color={ui.colors.coffee} /> : null}
                        {showHandmade ? <Ionicons name="flask-outline" size={10} color={ui.colors.coffee} /> : null}
                        {!showCoffee && !showHandmade ? <View style={{ width: 10 }} /> : null}
                      </View>
                    </>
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
  const [showFilterPicker, setShowFilterPicker] = useState(false);
  const [showSortPicker, setShowSortPicker] = useState(false);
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
      <PageHeader title={mode === "grouped" ? "图库" : "图库筛选关系图"} />
      <ScreenBody>
        <Card style={styles.galleryFilterCard}>
          <View style={styles.toolbar}>
            <Pressable style={styles.selectBox} onPress={() => setShowFilterPicker(true)}>
              <View style={styles.selectLabelStack}>
                <Text style={styles.helperText}>分组方式</Text>
                <View style={styles.inlineMeta}><Ionicons name="calendar-outline" size={14} color={ui.colors.coffee} /><Text style={styles.bodyStrong}>{filter}</Text></View>
              </View>
              <Ionicons name="chevron-down" size={15} color={ui.colors.subtext} />
            </Pressable>
            <Pressable style={styles.selectBox} onPress={() => setShowSortPicker(true)}>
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

      {/* 分组方式选择弹层 */}
      {showFilterPicker ? (
        <Pressable style={styles.overlayBackdrop} onPress={() => setShowFilterPicker(false)}>
          <Pressable style={styles.overlayPanel} onPress={() => {}}>
            <Text style={styles.overlayTitle}>分组方式</Text>
            {(["日期", "类型", "店铺", "商品", "器具", "标签"] as GalleryFilter[]).map((item) => (
              <Pressable key={item} style={[styles.overlayRow, filter === item && styles.overlayRowActive]} onPress={() => { setFilter(item); setShowFilterPicker(false); }}>
                <Text style={[styles.overlayRowText, filter === item && styles.overlayRowTextActive]}>{item}</Text>
                {filter === item ? <Ionicons name="checkmark" size={18} color={ui.colors.red} /> : null}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      ) : null}

      {/* 排序方式选择弹层 */}
      {showSortPicker ? (
        <Pressable style={styles.overlayBackdrop} onPress={() => setShowSortPicker(false)}>
          <Pressable style={styles.overlayPanel} onPress={() => {}}>
            <Text style={styles.overlayTitle}>排序方式</Text>
            {[{ key: true, label: "最新优先" }, { key: false, label: "最早优先" }].map((item) => (
              <Pressable key={item.label} style={[styles.overlayRow, sortNewest === item.key && styles.overlayRowActive]} onPress={() => { setSortNewest(item.key); setShowSortPicker(false); }}>
                <Text style={[styles.overlayRowText, sortNewest === item.key && styles.overlayRowTextActive]}>{item.label}</Text>
                {sortNewest === item.key ? <Ionicons name="checkmark" size={18} color={ui.colors.red} /> : null}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      ) : null}
    </>
  );
}

function GalleryFullPage({
  data,
  filter,
  group,
  onBack,
  onOpenPreview,
  onDeleteImage
}: {
  data: AppData;
  filter: GalleryFilter;
  group?: string;
  onBack: () => void;
  onOpenPreview: (images: GalleryImage[], index: number) => void;
  onDeleteImage?: (imageId: string) => void;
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
          {images.length === 0 ? (
            <View style={{ alignItems: "center", paddingVertical: 60, gap: 8 }}>
              <Ionicons name="images-outline" size={36} color={ui.colors.subtext} />
              <Text style={styles.helperText}>暂无匹配图片</Text>
            </View>
          ) : images.map((image, index) => (
            <View key={image.id} style={styles.galleryTile}>
              <Pressable onPress={() => onOpenPreview(images, index)}>
                <ImageTile source={image.source} width={104} ratio={1} />
              </Pressable>
              {onDeleteImage ? (
                <Pressable style={styles.editImageRemove} onPress={() => onDeleteImage(image.id)}>
                  <Ionicons name="close" size={12} color="#fff" />
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
      </ScreenBody>
    </>
  );
}

function ImagePreviewPage({
  data,
  images,
  index,
  onBack,
  onOpenTarget,
  onDeleteImage
}: {
  data: AppData;
  images: GalleryImage[];
  index: number;
  onBack: () => void;
  onOpenTarget: (target: OverlayScreen) => void;
  onDeleteImage?: (imageId: string) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(index);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [tagOverrides, setTagOverrides] = useState<Record<string, string[]>>({});
  const visibleImages = images.filter((item) => !hiddenIds.includes(item.id));
  const safeIndex = Math.min(currentIndex, Math.max(visibleImages.length - 1, 0));
  const image = visibleImages[safeIndex];
  const tags = image ? tagOverrides[image.id] ?? image.tags : [];
  const references = image ? findImageReferences(data, image.source) : [];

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
    onDeleteImage?.(image.id);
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
          <SectionTitle>图片来源</SectionTitle>
          {references.length === 0 ? (
            <Text style={styles.helperText}>未关联到任何记录</Text>
          ) : references.map((ref, idx) => (
            <Pressable key={idx} onPress={() => onOpenTarget(ref.target)} style={styles.recordRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.inlineMeta}>
                  <Ionicons name={ref.type === "店铺" ? "storefront-outline" : ref.type === "商品" ? "cafe-outline" : ref.type === "打卡" ? "location-outline" : ref.type === "评测" ? "flask-outline" : "book-outline"} size={14} color={ui.colors.coffee} />
                  <Text style={[styles.helperText, { color: ui.colors.coffee }]}>{ref.type}</Text>
                </View>
                <Text style={styles.bodyText}>{ref.title}</Text>
                <Text style={styles.helperText}>{ref.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={ui.colors.subtext} />
            </Pressable>
          ))}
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
          <DeleteButton label="删除这张图片" onPress={removeImageFromPreview} />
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

function RatingBar({ label, value, onPress }: { label: string; value: number; onPress?: (value: number) => void }) {
  const [trackWidth, setTrackWidth] = useState(0);
  return (
    <View style={styles.ratingRow}>
      <Text style={styles.bodyText}>{label}</Text>
      <Pressable
        onPress={onPress ? (e) => {
          const ratio = Math.max(0, Math.min(1, e.nativeEvent.locationX / (trackWidth || 1)));
          onPress(Math.round(ratio * 5));
        } : undefined}
        style={styles.ratingTrack}
        onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      >
        <View style={[styles.ratingFill, { width: `${Math.min((value || 0) / 5, 1) * 100}%` }]} />
      </Pressable>
      <Text style={styles.ratingValue}>{value ? `${value.toFixed(1)}` : "未评分"}</Text>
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
    backgroundColor: ui.colors.soft,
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
    borderColor: ui.colors.coffee,
    backgroundColor: ui.colors.card
  },
  timelineAxisLine: {
    width: 1,
    flex: 1,
    marginTop: 6,
    backgroundColor: ui.colors.border
  },
  timelineCard: {
    flex: 1,
    overflow: "hidden"
  },
  timelineShopSection: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10
  },
  timelineCheckinSection: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  timelineDivider: {
    height: 1,
    backgroundColor: ui.colors.border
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
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: ui.colors.soft,
    borderWidth: 1,
    borderColor: ui.colors.border,
    alignItems: "center"
  },
  selectionChipActive: {
    backgroundColor: ui.colors.soft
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
  editImageRemove: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(23, 20, 18, 0.65)",
    alignItems: "center",
    justifyContent: "center"
  },
  editImageTagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 2,
    marginTop: 4
  },
  editImageTagBadge: {
    fontSize: 9,
    color: ui.colors.red,
    backgroundColor: ui.colors.soft,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
    overflow: "hidden"
  },
  editImageTagChip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: ui.colors.soft
  },
  editImageTagChipActive: {
    backgroundColor: ui.colors.red
  },
  editImageTagChipText: {
    fontSize: 11,
    color: ui.colors.text
  },
  editImageTagChipTextActive: {
    color: "#fff",
    fontWeight: "600"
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
    minHeight: 44,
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
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: ui.colors.soft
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
    backgroundColor: ui.colors.red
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
    backgroundColor: ui.colors.soft,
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
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  calendarMonthTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: ui.colors.text
  },
  calendarCard: {
    gap: 12
  },
  weekRow: {
    flexDirection: "row",
    gap: 2
  },
  weekCell: {
    width: "12.9%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4
  },
  weekLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: ui.colors.subtext
  },
  calendarMatrix: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 2,
    justifyContent: "flex-start"
  },
  calendarCell: {
    width: "12.9%",
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: ui.colors.border,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center"
  },
  calendarCellSelected: {
    backgroundColor: ui.colors.soft,
    borderColor: ui.colors.coffee
  },
  calendarDayWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center"
  },
  calendarDayWrapSelected: {
    backgroundColor: ui.colors.red
  },
  calendarDayNumber: {
    fontSize: 14,
    fontWeight: "500",
    color: ui.colors.text
  },
  calendarDaySelected: {
    color: "#fff",
    fontWeight: "600"
  },
  calendarMarks: {
    height: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3
  },
  calendarAgendaCard: {
    gap: 0
  },
  calendarAgendaTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: ui.colors.text,
    marginBottom: 14
  },
  calendarAgendaRow: {
    minHeight: 72,
    flexDirection: "row",
    gap: 14,
    alignItems: "center"
  },
  calendarAgendaIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: ui.colors.soft,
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
    minHeight: 44,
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
    minHeight: 44,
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
    minHeight: 44,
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
  },
  editProductActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4
  },
  editProductAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: ui.radius.input,
    borderWidth: 1,
    borderColor: ui.colors.border,
    backgroundColor: ui.colors.card
  },
  editProductAddText: {
    fontSize: 13,
    fontWeight: "500",
    color: ui.colors.red
  },
  editProductRemove: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(23, 20, 18, 0.6)",
    alignItems: "center",
    justifyContent: "center"
  },
  editProductGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  editProductCard: {
    width: 82,
    gap: 4
  },

  editProductName: {
    fontSize: 12,
    fontWeight: "600",
    color: ui.colors.text
  },
  editProductPrice: {
    fontSize: 11,
    color: ui.colors.subtext
  },

  overlayBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(23, 20, 18, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100
  },
  overlayPanel: {
    width: "80%",
    maxHeight: "60%",
    backgroundColor: ui.colors.card,
    borderRadius: ui.radius.card,
    borderWidth: 1,
    borderColor: ui.colors.border,
    padding: 16,
    gap: 4,
    shadowColor: ui.colors.shadowFloat,
    shadowOpacity: 1,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8
  },
  overlayTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: ui.colors.text,
    marginBottom: 8
  },
  overlayRow: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  overlayRowActive: {
    backgroundColor: ui.colors.soft
  },
  overlayRowText: {
    fontSize: 15,
    color: ui.colors.text
  },
  overlayRowTextActive: {
    color: ui.colors.red,
    fontWeight: "600"
  }
});
