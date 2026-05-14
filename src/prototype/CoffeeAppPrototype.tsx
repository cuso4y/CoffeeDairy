import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { AppShell, BottomNav, Card, DeleteButton, FloatingAddMenu, ImageTile, PageHeader, TopTabs } from "./components";
import { checkins, diaries, galleryGroups, products, reviewCategories, reviews, shops } from "./mockData";
import { ui } from "./theme";

type MainTab = "coffee" | "handmade" | "calendar" | "gallery";
type OverlayScreen =
  | { screen: "checkin-detail"; id: string }
  | { screen: "checkin-edit"; id?: string }
  | { screen: "shop-detail"; id: string }
  | { screen: "shop-edit"; id?: string }
  | { screen: "product-detail"; id: string }
  | { screen: "product-edit"; id?: string }
  | { screen: "review-detail"; id: string }
  | { screen: "review-edit"; id?: string }
  | { screen: "diary-detail"; id: string }
  | { screen: "diary-edit"; id?: string };

export function CoffeeAppPrototype() {
  const initial = getInitialPrototypeState();
  const [mainTab, setMainTab] = useState<MainTab>(initial.mainTab);
  const [coffeeTab, setCoffeeTab] = useState<"timeline" | "shops">(initial.coffeeTab);
  const [handmadeTab, setHandmadeTab] = useState<"reviews" | "diaries">(initial.handmadeTab);
  const [galleryMode, setGalleryMode] = useState<"grouped" | "diagram">(initial.galleryMode);
  const [addOpen, setAddOpen] = useState(false);
  const [overlayStack, setOverlayStack] = useState<OverlayScreen[]>(initial.overlay ? [initial.overlay] : []);

  const overlay = overlayStack[overlayStack.length - 1];

  const push = (screen: OverlayScreen) => setOverlayStack((prev) => [...prev, screen]);
  const pop = () => setOverlayStack((prev) => prev.slice(0, -1));
  const popOrClose = () => {
    if (overlayStack.length) pop();
  };
  const selectMainTab = (tab: MainTab) => {
    setMainTab(tab);
    setOverlayStack([]);
  };

  const content = overlay ? renderOverlay(overlay, push, popOrClose) : renderMain();

  function renderMain() {
    if (mainTab === "coffee") {
      return (
        <>
          <TopTabs items={[{ key: "timeline", label: "打卡" }, { key: "shops", label: "店铺" }]} active={coffeeTab} onChange={(key) => setCoffeeTab(key as "timeline" | "shops")} />
          {coffeeTab === "timeline" ? <TimelinePage onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} /> : <ShopListPage onOpenShop={(id) => push({ screen: "shop-detail", id })} />}
        </>
      );
    }

    if (mainTab === "handmade") {
      return (
        <>
          <TopTabs items={[{ key: "reviews", label: "评测" }, { key: "diaries", label: "日记" }]} active={handmadeTab} onChange={(key) => setHandmadeTab(key as "reviews" | "diaries")} />
          {handmadeTab === "reviews" ? <ReviewListPage onOpenReview={(id) => push({ screen: "review-detail", id })} /> : <DiaryListPage onOpenDiary={(id) => push({ screen: "diary-detail", id })} />}
        </>
      );
    }

    if (mainTab === "calendar") {
      return <CalendarPage onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} onOpenDiary={(id) => push({ screen: "diary-detail", id })} />;
    }

    return <GalleryPage mode={galleryMode} setMode={setGalleryMode} />;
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
    case "calendar":
      return { mainTab: "calendar", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "grouped" };
    default:
      return { mainTab: "coffee", coffeeTab: "timeline", handmadeTab: "reviews", galleryMode: "grouped" };
  }
}

function renderOverlay(overlay: OverlayScreen, push: (screen: OverlayScreen) => void, pop: () => void) {
  switch (overlay.screen) {
    case "checkin-detail":
      return <CheckinDetailPage id={overlay.id} onBack={pop} onEdit={() => push({ screen: "checkin-edit", id: overlay.id })} onOpenProduct={(id) => push({ screen: "product-detail", id })} />;
    case "checkin-edit":
      return <CheckinEditPage onBack={pop} />;
    case "shop-detail":
      return <ShopDetailPage id={overlay.id} onBack={pop} onEdit={() => push({ screen: "shop-edit", id: overlay.id })} onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} onOpenProduct={(id) => push({ screen: "product-detail", id })} onAddProduct={() => push({ screen: "product-edit" })} />;
    case "shop-edit":
      return <ShopEditPage onBack={pop} />;
    case "product-detail":
      return <ProductDetailPage id={overlay.id} onBack={pop} onEdit={() => push({ screen: "product-edit", id: overlay.id })} onOpenCheckin={(id) => push({ screen: "checkin-detail", id })} />;
    case "product-edit":
      return <ProductEditPage onBack={pop} />;
    case "review-detail":
      return <ReviewDetailPage id={overlay.id} onBack={pop} onEdit={() => push({ screen: "review-edit", id: overlay.id })} />;
    case "review-edit":
      return <ReviewEditPage onBack={pop} />;
    case "diary-detail":
      return <DiaryDetailPage id={overlay.id} onBack={pop} onEdit={() => push({ screen: "diary-edit", id: overlay.id })} />;
    case "diary-edit":
      return <DiaryEditPage onBack={pop} />;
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

function Input({ value }: { value: string }) {
  return <TextInput value={value} editable={false} style={styles.input} />;
}

function TimelinePage({ onOpenCheckin }: { onOpenCheckin: (id: string) => void }) {
  const grouped = useMemo(() => {
    return checkins.reduce<Record<string, typeof checkins>>((acc, item) => {
      acc[item.month] = [...(acc[item.month] || []), item];
      return acc;
    }, {});
  }, []);

  return (
    <ScreenBody>
      {Object.entries(grouped).map(([month, items]) => (
        <View key={month} style={styles.sectionBlock}>
          <Text style={styles.monthTitle}>{month}</Text>
          <View style={styles.timelineGroup}>
            {items.map((item, index) => {
            const shop = shops.find((shopRow) => shopRow.id === item.shopId)!;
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
                  <ImageTile source={shop.cover} width={68} ratio={1} />
                  <View style={styles.timelineInfo}>
                    <Text style={styles.timelineShopName} numberOfLines={1}>{shop.name}</Text>
                    <Text style={styles.timelineArea} numberOfLines={1}>{shop.area}</Text>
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
  id,
  onBack,
  onEdit,
  onOpenProduct
}: {
  id: string;
  onBack: () => void;
  onEdit: () => void;
  onOpenProduct: (id: string) => void;
}) {
  const item = checkins.find((row) => row.id === id)!;
  const shop = shops.find((row) => row.id === item.shopId)!;
  const currentProducts = products.filter((row) => item.productIds.includes(row.id));

  return (
    <>
      <PageHeader title="打卡详情页" left="back" onLeft={onBack} rightIcons={[{ icon: "create-outline", onPress: onEdit }, { icon: "link-outline", onPress: () => undefined }]} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <Text style={styles.pageTitle}>{shop.name}</Text>
          <View style={styles.inlineMeta}>
            <Ionicons name="time-outline" size={12} color={ui.colors.subtext} />
            <Text style={styles.helperText}>{`${item.date} ${item.time}`}</Text>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionTitle>本次商品</SectionTitle>
          <View style={styles.productRow}>
            {currentProducts.map((product) => (
              <Pressable key={product.id} onPress={() => onOpenProduct(product.id)} style={styles.detailProductCard}>
                <ImageTile source={product.cover} ratio={1} />
                <Text style={styles.helperTitle}>{product.name}</Text>
                <Text style={styles.helperText}>{product.price}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionTitle>打卡图片</SectionTitle>
          <View style={styles.thumbRow}>
            {item.gallery.map((image, index) => (
              <ImageTile key={index} source={image} width={76} ratio={1} />
            ))}
            <View style={styles.moreThumb}><Text style={styles.moreText}>+6</Text></View>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionTitle>评价</SectionTitle>
          <Text style={styles.bodyText}>{item.note}</Text>
        </View>
      </ScreenBody>
    </>
  );
}

function CheckinEditPage({ onBack }: { onBack: () => void }) {
  const item = checkins[0];
  const shop = shops.find((row) => row.id === item.shopId)!;
  const currentProducts = products.filter((row) => item.productIds.includes(row.id));

  return (
    <>
      <PageHeader left="取消" onLeft={onBack} rightText="保存" onRightText={onBack} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>打卡时间</FieldLabel>
          <Input value={`${item.date} ${item.time}`} />
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>店铺</FieldLabel>
          <Input value={shop.name} />
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>商品</FieldLabel>
          <View style={styles.editFieldBlock}>
            <View style={styles.chipRow}>
              {currentProducts.map((product) => (
                <View key={product.id} style={styles.selectionChip}><Text style={styles.helperText}>{product.name}</Text></View>
              ))}
            </View>
            <View style={styles.optionBar}>
              <Ionicons name="add" size={14} color={ui.colors.subtext} />
              <Text style={styles.helperText}>选择商品</Text>
            </View>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>打卡图片</FieldLabel>
          <View style={styles.editImageRow}>
            {item.gallery.slice(0, 2).map((image, index) => (
              <ImageTile key={index} source={image} width={94} ratio={1} />
            ))}
            <View style={styles.addImageTile}>
              <Ionicons name="add" size={20} color={ui.colors.subtext} />
              <Text style={styles.helperText}>添加图片</Text>
            </View>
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
        <DeleteButton label="删除打卡" onPress={onBack} />
      </ScreenBody>
    </>
  );
}

function ShopListPage({ onOpenShop }: { onOpenShop: (id: string) => void }) {
  return (
    <ScreenBody>
      <View style={styles.toolbar}>
        <View style={styles.selectBox}><Text style={styles.helperText}>全部地区</Text><Ionicons name="chevron-down" size={12} color={ui.colors.subtext} /></View>
        <View style={styles.selectBox}><Text style={styles.helperText}>按时间</Text><Ionicons name="chevron-down" size={12} color={ui.colors.subtext} /></View>
      </View>
      <View style={styles.shopGrid}>
        {shops.map((shop) => (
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
  id,
  onBack,
  onEdit,
  onOpenCheckin,
  onOpenProduct,
  onAddProduct
}: {
  id: string;
  onBack: () => void;
  onEdit: () => void;
  onOpenCheckin: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onAddProduct: () => void;
}) {
  const shop = shops.find((row) => row.id === id)!;
  const items = products.filter((row) => row.shopId === id);
  const records = checkins.filter((row) => row.shopId === id);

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
          <SectionTitle trailing="+ 添加商品">店铺商品</SectionTitle>
          <View style={styles.detailStrip}>
            {items.map((item) => (
              <Pressable key={item.id} onPress={() => onOpenProduct(item.id)} style={styles.detailStripItem}>
                <ImageTile source={item.cover} width={72} ratio={1} />
                <Text style={styles.helperTitle}>{item.name}</Text>
                <Text style={styles.helperText}>{item.price}</Text>
              </Pressable>
            ))}
            <Pressable onPress={onAddProduct} style={styles.detailStripItem}>
              <View style={styles.miniAdd}><Ionicons name="add" size={18} color={ui.colors.subtext} /></View>
              <Text style={styles.helperText}>添加商品</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <SectionTitle trailing="查看全部">图片库（28）</SectionTitle>
          <View style={styles.detailStrip}>{shop.gallery.map((image, index) => <ImageTile key={index} source={image} width={72} ratio={1} />)}</View>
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

function ShopEditPage({ onBack }: { onBack: () => void }) {
  const shop = shops[0];
  return (
    <>
      <PageHeader left="取消" onLeft={onBack} rightText="保存" onRightText={onBack} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>店铺图片</FieldLabel>
          <View style={styles.heroEditBlock}>
            <ImageTile source={shop.cover} width={130} ratio={1.35} />
            <Text style={styles.helperText}>更换图片</Text>
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>店铺信息</FieldLabel>
          <Input value={shop.name} />
          <Input value={shop.address} />
          <TextInput multiline editable={false} style={[styles.input, styles.textarea]} value="空间大，座位舒服，咖啡稳定，推荐拿铁。" />
        </View>
        <DeleteButton label="删除店铺" onPress={onBack} />
      </ScreenBody>
    </>
  );
}

function ProductDetailPage({ id, onBack, onEdit, onOpenCheckin }: { id: string; onBack: () => void; onEdit: () => void; onOpenCheckin: (id: string) => void }) {
  const item = products.find((row) => row.id === id)!;
  const shop = shops.find((row) => row.id === item.shopId)!;
  const records = checkins.filter((row) => row.productIds.includes(id));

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
          <SectionTitle trailing="查看全部">图片库（12）</SectionTitle>
          <View style={styles.detailStrip}>{item.gallery.map((image, index) => <ImageTile key={index} source={image} width={72} ratio={1} />)}</View>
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

function ProductEditPage({ onBack }: { onBack: () => void }) {
  const item = products[0];
  const shop = shops[0];
  return (
    <>
      <PageHeader left="取消" onLeft={onBack} rightText="保存" onRightText={onBack} />
      <ScreenBody>
        <View style={styles.sectionBlock}>
          <FieldLabel>商品图片</FieldLabel>
          <View style={styles.heroEditBlock}>
            <ImageTile source={item.cover} width={130} ratio={1.1} />
          </View>
        </View>
        <View style={styles.sectionBlock}>
          <FieldLabel>商品信息</FieldLabel>
          <Input value={item.name} />
          <Input value={item.price} />
          <Input value={shop.name} />
          <Input value="8" />
          <TextInput multiline editable={false} style={[styles.input, styles.textarea]} value="气味：奶香与坚果香气明显\n浓度：平衡，酸度低\n整体评价：日常喝很舒服" />
        </View>
        <DeleteButton label="删除商品" onPress={onBack} />
      </ScreenBody>
    </>
  );
}

function ReviewListPage({ onOpenReview }: { onOpenReview: (id: string) => void }) {
  return (
    <ScreenBody>
      {reviewCategories.map((row) => (
        <Pressable key={row.id} onPress={() => onOpenReview("timemore-c3")} style={styles.categoryRow}>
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

function ReviewDetailPage({ id, onBack, onEdit }: { id: string; onBack: () => void; onEdit: () => void }) {
  const review = reviews.find((row) => row.id === id)!;
  return (
    <>
      <PageHeader title="器具评测详情页" left="back" onLeft={onBack} rightIcons={[{ icon: "create-outline", onPress: onEdit }]} />
      <ScreenBody>
        <Card>
          <View style={styles.reviewHero}>
            <ImageTile source={review.cover} width={54} ratio={1.15} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.bodyStrong}>{review.name}</Text>
              <Text style={styles.helperText}>{review.brand}</Text>
            </View>
          </View>
          <InfoPair label="购买信息" value={review.channel} />
          <InfoPair label="价格" value={review.price} />
          <InfoPair label="购买时间" value={review.date} />
          {review.ratings.map(([label, stars]) => (
            <InfoPair key={String(label)} label={String(label)} value={"★".repeat(Number(stars))} />
          ))}
          <Text style={styles.bodyText}>{review.note}</Text>
        </Card>
      </ScreenBody>
    </>
  );
}

function ReviewEditPage({ onBack }: { onBack: () => void }) {
  const review = reviews[0];
  return (
    <>
      <PageHeader title="评测编辑页" left="取消" onLeft={onBack} rightText="保存" onRightText={onBack} />
      <ScreenBody>
        <Card>
          <FieldLabel>类别</FieldLabel>
          <View style={styles.chipRow}>{reviewCategories.map((item) => <View key={item.id} style={styles.selectionChip}><Text style={styles.helperText}>{item.label}</Text></View>)}</View>
          <FieldLabel>名称</FieldLabel>
          <Input value={review.name} />
          <FieldLabel>品牌</FieldLabel>
          <Input value={review.brand} />
          <FieldLabel>购买渠道</FieldLabel>
          <Input value={review.channel} />
          <FieldLabel>价格</FieldLabel>
          <Input value={review.price} />
        </Card>
        <DeleteButton label="删除评测" onPress={onBack} />
      </ScreenBody>
    </>
  );
}

function DiaryListPage({ onOpenDiary }: { onOpenDiary: (id: string) => void }) {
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

function DiaryDetailPage({ id, onBack, onEdit }: { id: string; onBack: () => void; onEdit: () => void }) {
  const item = diaries.find((row) => row.id === id)!;
  return (
    <>
      <PageHeader title="日记详情页" left="back" onLeft={onBack} rightIcons={[{ icon: "create-outline", onPress: onEdit }]} />
      <ScreenBody>
        <Text style={styles.bodyText}>{`${item.date} ${item.time}`}</Text>
        <Card>
          <InfoPair label="咖啡豆" value={item.bean} />
          <InfoPair label="器具" value={item.gear} />
        </Card>
        <Card>
          <SectionTitle>记录图片</SectionTitle>
          <View style={styles.thumbRow}>{item.gallery.map((image, index) => <ImageTile key={index} source={image} width={68} ratio={1} />)}</View>
        </Card>
        <Card>
          <SectionTitle>记录内容</SectionTitle>
          <Text style={styles.bodyText}>{item.note}</Text>
        </Card>
      </ScreenBody>
    </>
  );
}

function DiaryEditPage({ onBack }: { onBack: () => void }) {
  const item = diaries[0];
  return (
    <>
      <PageHeader title="日记编辑页" left="取消" onLeft={onBack} rightText="保存" onRightText={onBack} />
      <ScreenBody>
        <Card>
          <FieldLabel>冲煮时间</FieldLabel>
          <Input value={`${item.date} ${item.time}`} />
          <FieldLabel>关联评测</FieldLabel>
          <View style={styles.chipRow}>
            <View style={styles.selectionChip}><Text style={styles.helperText}>{item.bean}</Text></View>
            <View style={styles.selectionChip}><Text style={styles.helperText}>{item.gear}</Text></View>
          </View>
          <FieldLabel>手作记录</FieldLabel>
          <TextInput multiline editable={false} style={[styles.input, styles.textarea]} value={item.note} />
        </Card>
        <DeleteButton label="删除日记" onPress={onBack} />
      </ScreenBody>
    </>
  );
}

function CalendarPage({ onOpenCheckin, onOpenDiary }: { onOpenCheckin: (id: string) => void; onOpenDiary: (id: string) => void }) {
  const days = Array.from({ length: 31 }, (_, index) => index + 1);
  const leadingEmpty = 5;
  const cells = [...Array.from({ length: leadingEmpty }, () => null), ...days];

  return (
    <>
      <PageHeader />
      <ScreenBody>
        <View style={styles.calendarTopBar}>
          <Pressable style={styles.calendarArrow}>
            <Ionicons name="chevron-back" size={24} color={ui.colors.text} />
          </Pressable>
          <Text style={styles.calendarMonthTitle}>2026年5月</Text>
          <Pressable style={styles.calendarArrow}>
            <Ionicons name="chevron-forward" size={24} color={ui.colors.text} />
          </Pressable>
        </View>

        <Card style={styles.calendarCard}>
          <View style={styles.weekRow}>{["日", "一", "二", "三", "四", "五", "六"].map((day) => <Text key={day} style={styles.weekLabel}>{day}</Text>)}</View>
          <View style={styles.calendarMatrix}>
            {cells.map((day, index) => {
              const selected = day === 20;
              const showCoffee = day && [2, 3, 6, 9, 11, 13, 16, 19, 20, 24, 27, 30, 31].includes(day);
              const showHandmade = day && [4, 8, 9, 12, 15, 17, 20, 23, 26, 29, 30].includes(day);

              return (
                <View key={`${day ?? "empty"}-${index}`} style={styles.calendarCell}>
                  {!day ? null : (
                    selected ? (
                      <>
                        <View style={styles.calendarSelectedDayBadge}>
                          <Text style={styles.calendarSelectedDay}>20</Text>
                        </View>
                        <View style={styles.calendarSelectedIcons}>
                          <Ionicons name="cafe-outline" size={18} color={ui.colors.red} />
                          <Ionicons name="flask-outline" size={16} color={ui.colors.red} />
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
                </View>
              );
            })}
          </View>
        </Card>

        <Card style={styles.calendarAgendaCard}>
          <Text style={styles.calendarAgendaTitle}>5月20日 星期三</Text>
          <Pressable onPress={() => onOpenCheckin("c1")} style={styles.calendarAgendaRow}>
            <View style={styles.calendarAgendaIcon}>
              <Ionicons name="cafe-outline" size={28} color={ui.colors.coffee} />
            </View>
            <View style={styles.calendarAgendaText}>
              <Text style={styles.calendarAgendaMain}>M Stand 上海静安店</Text>
              <Text style={styles.calendarAgendaSub}>10:30</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={ui.colors.subtext} />
          </Pressable>
          <View style={styles.calendarAgendaDivider} />
          <Pressable onPress={() => onOpenDiary("d1")} style={styles.calendarAgendaRow}>
            <View style={styles.calendarAgendaIcon}>
              <Ionicons name="flask-outline" size={26} color={ui.colors.coffee} />
            </View>
            <View style={styles.calendarAgendaText}>
              <Text style={styles.calendarAgendaMain}>手冲日记 - 埃塞俄比亚 日晒</Text>
              <Text style={styles.calendarAgendaSub}>10:30</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={ui.colors.subtext} />
          </Pressable>
        </Card>
      </ScreenBody>
    </>
  );
}

function GalleryPage({
  mode,
  setMode
}: {
  mode: "grouped" | "diagram";
  setMode: (mode: "grouped" | "diagram") => void;
}) {
  return (
    <>
      <PageHeader title={mode === "grouped" ? "图库（按日期分组）" : "图库筛选关系图"} />
      <ScreenBody>
        <Card>
          <View style={styles.toolbar}>
            <View style={styles.selectBox}><Text style={styles.helperText}>分组方式</Text></View>
            <View style={styles.chipRow}>
              <Pressable onPress={() => setMode("grouped")} style={[styles.selectionChip, mode === "grouped" && styles.selectionChipActive]}><Text style={styles.helperText}>日期</Text></Pressable>
              <Pressable onPress={() => setMode("diagram")} style={[styles.selectionChip, mode === "diagram" && styles.selectionChipActive]}><Text style={styles.helperText}>关系图</Text></Pressable>
            </View>
          </View>
        </Card>
        {mode === "grouped" ? (
          <>
            {galleryGroups.map((group) => (
              <View key={group.title} style={styles.sectionBlock}>
                <Text style={styles.sectionTitle}>{group.title}</Text>
                <View style={styles.galleryGrid}>
                  {group.items.map((item, index) => <ImageTile key={index} source={item} width={52} ratio={1} />)}
                </View>
              </View>
            ))}
          </>
        ) : (
          <Card>
            <View style={styles.diagramTabs}>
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
    gap: 12
  },
  detailProductCard: {
    width: 72,
    gap: 6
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
  infoPair: {
    gap: 4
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
