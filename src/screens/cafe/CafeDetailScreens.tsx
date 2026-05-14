import { Ionicons } from "@expo/vector-icons";
import { ReactNode, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Card, Chip, EmptyState, Field, HelperText, Label, OutlineButton, PageHeader, PrimaryButton, Screen, SectionTitle, SmartImage } from "../../components/UI";
import { formatCurrency, formatDateTime } from "../../lib/format";
import { getStoredImageUri, pickAndStoreImage } from "../../lib/imageStore";
import { useAppStore } from "../../store/AppStore";
import { getProductByToken, getProductCheckins, getPurchaseCount, getShopByToken, getShopCheckins, getShopProducts, getVisitCount } from "../../store/selectors";
import { CafeCheckin, CafeProduct, CafeShop, ImageRef } from "../../types";
import { colors, spacing } from "../../theme";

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

export function CheckinDetailScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveCheckin } = useAppStore();
  const token = route.params?.token as string;
  const checkin = state.checkins.find((item) => item.token === token);

  if (!checkin) {
    return <EmptyState title="打卡不存在" description="这条记录可能已经被删除。" />;
  }

  const shop = getShopByToken(state, checkin.shopToken);
  const products = checkin.productTokens.map((productToken) => getProductByToken(state, productToken)).filter(Boolean) as CafeProduct[];

  const addCheckinImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName || checkin.images.some((image) => image.path === fileName)) return;
      saveCheckin({
        ...checkin,
        images: [...checkin.images, { path: fileName, tags: [], createdAt: new Date().toISOString() }]
      });
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const removeCheckinImage = (path: string) => {
    saveCheckin({
      ...checkin,
      images: checkin.images.filter((image) => image.path !== path)
    });
  };

  return (
    <View style={styles.page}>
      <PageHeader
        title="打卡详情页"
        onBack={() => navigation.goBack()}
        rightIcons={[{ icon: "create-outline", onPress: () => navigation.navigate("CheckinEdit", { token }) }]}
      />
      <Screen topInset={false}>
        <View style={styles.headerBlock}>
          <Text style={styles.detailTitle}>{shop?.name || checkin.shopSnapshotName || "未命名打卡"}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={14} color={colors.muted} />
            <Text style={styles.metaText}>{formatDateTime(checkin.visitedAt)}</Text>
          </View>
        </View>

        <SectionBlock title="本次商品">
          <View style={styles.horizontalGrid}>
            {products.map((product) => (
              <Pressable key={product.token} style={styles.compactCard} onPress={() => navigation.navigate("ProductDetail", { token: product.token })}>
                <SmartImage uri={getStoredImageUri(product.image)} style={styles.compactImage} icon="cafe-outline" />
                <Text style={styles.compactTitle}>{product.name}</Text>
                <Text style={styles.compactPrice}>{formatCurrency(product.price)}</Text>
              </Pressable>
            ))}
          </View>
        </SectionBlock>

        <SectionBlock title="打卡图片">
          <EditableThumbGrid items={checkin.images.map((image) => image.path)} onAdd={addCheckinImage} onRemove={removeCheckinImage} />
        </SectionBlock>

        <SectionBlock title="评价">
          <Text style={styles.bodyText}>{checkin.note || "暂无评价"}</Text>
        </SectionBlock>
      </Screen>
    </View>
  );
}

export function ShopDetailScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveShop } = useAppStore();
  const token = route.params?.token as string;
  const shop = getShopByToken(state, token);

  if (!shop) {
    return <EmptyState title="店铺不存在" description="这家店可能已经被删除。" />;
  }

  const products = getShopProducts(state, token);
  const checkins = getShopCheckins(state, token);

  const updateHeroImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      saveShop({ ...shop, titleImage: fileName });
    } catch (error) {
      Alert.alert("更换店铺图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const addGalleryImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName || shop.manualGallery.includes(fileName)) return;
      saveShop({ ...shop, manualGallery: [...shop.manualGallery, fileName] });
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const removeGalleryImage = (path: string) => {
    saveShop({ ...shop, manualGallery: shop.manualGallery.filter((item) => item !== path) });
  };

  return (
    <View style={styles.page}>
      <PageHeader
        title="店铺详情页"
        onBack={() => navigation.goBack()}
        rightIcons={[{ icon: "create-outline", onPress: () => navigation.navigate("ShopEdit", { token }) }]}
      />
      <Screen topInset={false}>
        <Pressable onPress={updateHeroImage}>
          <SmartImage uri={getStoredImageUri(shop.titleImage)} style={styles.heroImage} icon="storefront-outline" />
        </Pressable>
        <View style={styles.headerBlock}>
          <Text style={styles.detailTitle}>{shop.name}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={14} color={colors.muted} />
            <Text style={styles.metaText}>{`${shop.address.city}${shop.address.detail}`}</Text>
          </View>
          <Text style={styles.metaText}>{`访问次数 ${getVisitCount(state, token)}`}</Text>
        </View>

        <SectionBlock title="店铺商品" trailing="添加商品">
          <View style={styles.horizontalGrid}>
            {products.map((product) => (
              <Pressable key={product.token} style={styles.compactCard} onPress={() => navigation.navigate("ProductDetail", { token: product.token })}>
                <SmartImage uri={getStoredImageUri(product.image)} style={styles.compactImage} icon="cafe-outline" />
                <Text style={styles.compactTitle}>{product.name}</Text>
                <Text style={styles.compactPrice}>{formatCurrency(product.price)}</Text>
              </Pressable>
            ))}
            <Pressable style={styles.compactCard} onPress={() => navigation.navigate("ProductEdit", { shopToken: token })}>
              <View style={styles.addBox}>
                <Ionicons name="add" size={24} color={colors.muted} />
              </View>
              <Text style={styles.compactTitle}>添加商品</Text>
            </Pressable>
          </View>
        </SectionBlock>

        <SectionBlock title={`图片库 (${shop.manualGallery.length})`} trailing="查看全部">
          <EditableThumbGrid items={shop.manualGallery} onAdd={addGalleryImage} onRemove={removeGalleryImage} />
        </SectionBlock>

        <SectionBlock title="打卡记录">
          <View style={styles.recordList}>
            {checkins.map((checkin) => (
              <Pressable key={checkin.token} style={styles.inlineRow} onPress={() => navigation.navigate("CheckinDetail", { token: checkin.token })}>
                <Text style={styles.inlineMain}>{formatDateTime(checkin.visitedAt)}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        </SectionBlock>

        <SectionBlock title="用户评价">
          <Text style={styles.bodyText}>{shop.note || "暂无评价"}</Text>
        </SectionBlock>
      </Screen>
    </View>
  );
}

export function ProductDetailScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveProduct } = useAppStore();
  const token = route.params?.token as string;
  const product = getProductByToken(state, token);

  if (!product) {
    return <EmptyState title="商品不存在" description="这个商品可能已经被删除。" />;
  }

  const shop = getShopByToken(state, product.shopToken);
  const checkins = getProductCheckins(state, token);

  const updateHeroImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      saveProduct({ ...product, image: fileName });
    } catch (error) {
      Alert.alert("更换商品图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const addGalleryImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName || product.manualGallery.includes(fileName)) return;
      saveProduct({ ...product, manualGallery: [...product.manualGallery, fileName] });
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const removeGalleryImage = (path: string) => {
    saveProduct({ ...product, manualGallery: product.manualGallery.filter((item) => item !== path) });
  };

  return (
    <View style={styles.page}>
      <PageHeader
        title="商品详情页"
        onBack={() => navigation.goBack()}
        rightIcons={[{ icon: "create-outline", onPress: () => navigation.navigate("ProductEdit", { token }) }]}
      />
      <Screen topInset={false}>
        <Pressable onPress={updateHeroImage}>
          <SmartImage uri={getStoredImageUri(product.image)} style={styles.heroImage} icon="cafe-outline" />
        </Pressable>
        <View style={styles.headerBlock}>
          <View style={styles.titleLine}>
            <Text style={styles.detailTitle}>{product.name}</Text>
            <Text style={styles.detailPrice}>{formatCurrency(product.price)}</Text>
          </View>
          <Text style={styles.metaText}>{`所属店铺 ${shop?.name || "未关联店铺"}`}</Text>
          <Text style={styles.metaText}>{`购买次数 ${getPurchaseCount(state, token)}`}</Text>
        </View>

        <SectionBlock title={`图片库 (${product.manualGallery.length})`} trailing="查看全部">
          <EditableThumbGrid items={product.manualGallery} onAdd={addGalleryImage} onRemove={removeGalleryImage} />
        </SectionBlock>

        <SectionBlock title="用户评价">
          <Text style={styles.bodyText}>{product.note || "暂无评价"}</Text>
        </SectionBlock>

        <SectionBlock title="打卡记录">
          <View style={styles.recordList}>
            {checkins.map((checkin) => (
              <Pressable key={checkin.token} style={styles.inlineRow} onPress={() => navigation.navigate("CheckinDetail", { token: checkin.token })}>
                <Text style={styles.inlineMain}>{formatDateTime(checkin.visitedAt)}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        </SectionBlock>
      </Screen>
    </View>
  );
}

export function ShopEditorScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveShop, deleteShop } = useAppStore();
  const token = route.params?.token as string | undefined;
  const current = token ? getShopByToken(state, token) : undefined;
  const [name, setName] = useState(current?.name || "");
  const [province, setProvince] = useState(current?.address.province || "");
  const [city, setCity] = useState(current?.address.city || "");
  const [detail, setDetail] = useState(current?.address.detail || "");
  const [note, setNote] = useState(current?.note || "");
  const [manualGallery, setManualGallery] = useState<string[]>(current?.manualGallery || []);

  const addGalleryImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      setManualGallery((prev) => (prev.includes(fileName) ? prev : [...prev, fileName]));
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const onSave = () => {
    const payload: CafeShop = {
      token: current?.token || createToken("shop"),
      name,
      address: { province, city, detail },
      note,
      titleImage: current?.titleImage,
      manualGallery,
      createdAt: current?.createdAt || new Date().toISOString()
    };
    saveShop(payload);
    finishEdit(navigation, "ShopDetail", { token: payload.token }, Boolean(current));
  };

  return (
    <View style={styles.page}>
      <EditorHeader
        title="店铺编辑页"
        onCancel={() => navigation.goBack()}
        onSave={onSave}
      />
      <Screen topInset={false}>
        <SectionBlock title="店铺图片">
          <ThumbGrid items={current?.titleImage ? [current.titleImage] : []} emptyLabel="头图请在详情页顶部更换" />
          <EditableThumbGrid items={manualGallery} onAdd={addGalleryImage} onRemove={(path) => setManualGallery((prev) => prev.filter((item) => item !== path))} />
        </SectionBlock>
        <SectionBlock title="店铺信息">
          <Label>店铺名</Label>
          <Field value={name} onChangeText={setName} placeholder="输入店铺名" />
          <Label>地址</Label>
          <Field value={province} onChangeText={setProvince} placeholder="省份" />
          <Field value={city} onChangeText={setCity} placeholder="城市" />
          <Field value={detail} onChangeText={setDetail} placeholder="详细地址" />
          <Label>用户评价</Label>
          <Field value={note} onChangeText={setNote} placeholder="输入评价" multiline style={{ minHeight: 100, textAlignVertical: "top" }} />
        </SectionBlock>
        {current ? <OutlineButton label="删除店铺" danger onPress={() => { deleteShop(current.token); navigation.popToTop(); }} /> : null}
      </Screen>
    </View>
  );
}

export function ProductEditorScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveProduct, deleteProduct } = useAppStore();
  const token = route.params?.token as string | undefined;
  const current = token ? getProductByToken(state, token) : undefined;
  const shopToken = route.params?.shopToken as string | undefined;
  const [name, setName] = useState(current?.name || "");
  const [price, setPrice] = useState(current?.price ? String(current.price) : "");
  const [note, setNote] = useState(current?.note || "");
  const [selectedShopToken, setSelectedShopToken] = useState(current?.shopToken || shopToken || state.shops[0]?.token || "");
  const [manualGallery, setManualGallery] = useState<string[]>(current?.manualGallery || []);

  const addGalleryImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      setManualGallery((prev) => (prev.includes(fileName) ? prev : [...prev, fileName]));
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const onSave = () => {
    const payload: CafeProduct = {
      token: current?.token || createToken("product"),
      shopToken: selectedShopToken,
      name,
      price: price ? Number(price) : undefined,
      note,
      image: current?.image,
      manualGallery,
      createdAt: current?.createdAt || new Date().toISOString()
    };
    saveProduct(payload);
    finishEdit(navigation, "ProductDetail", { token: payload.token }, Boolean(current));
  };

  return (
    <View style={styles.page}>
      <EditorHeader title="商品编辑页" onCancel={() => navigation.goBack()} onSave={onSave} />
      <Screen topInset={false}>
        <SectionBlock title="商品图片">
          <ThumbGrid items={current?.image ? [current.image] : []} emptyLabel="主图请在详情页顶部更换" />
          <EditableThumbGrid items={manualGallery} onAdd={addGalleryImage} onRemove={(path) => setManualGallery((prev) => prev.filter((item) => item !== path))} />
        </SectionBlock>
        <SectionBlock title="商品信息">
          <Label>商品名</Label>
          <Field value={name} onChangeText={setName} placeholder="输入商品名" />
          <Label>价格</Label>
          <Field value={price} onChangeText={setPrice} placeholder="输入价格" keyboardType="numeric" />
          <Label>所属店铺</Label>
          <View style={styles.choiceWrap}>
            {state.shops.map((shop) => (
              <Chip key={shop.token} label={shop.name} active={shop.token === selectedShopToken} onPress={() => setSelectedShopToken(shop.token)} />
            ))}
          </View>
          <Label>用户评价</Label>
          <Field value={note} onChangeText={setNote} placeholder="输入评价" multiline style={{ minHeight: 100, textAlignVertical: "top" }} />
        </SectionBlock>
        {current ? <OutlineButton label="删除商品" danger onPress={() => { deleteProduct(current.token); navigation.popToTop(); }} /> : null}
      </Screen>
    </View>
  );
}

export function CheckinEditorScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveCheckin, deleteCheckin } = useAppStore();
  const token = route.params?.token as string | undefined;
  const current = token ? state.checkins.find((item) => item.token === token) : undefined;
  const [visitedAt, setVisitedAt] = useState(current?.visitedAt || new Date().toISOString().slice(0, 16));
  const [note, setNote] = useState(current?.note || "");
  const [shopToken, setShopToken] = useState(current?.shopToken || state.shops[0]?.token);
  const [productTokens, setProductTokens] = useState<string[]>(current?.productTokens || []);
  const [images, setImages] = useState<ImageRef[]>(current?.images || []);

  const shopProducts = useMemo(
    () => state.products.filter((product) => product.shopToken === shopToken),
    [shopToken, state.products]
  );

  const toggleProduct = (productToken: string) => {
    setProductTokens((prev) => (prev.includes(productToken) ? prev.filter((token) => token !== productToken) : [...prev, productToken]));
  };

  const addCheckinImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      setImages((prev) => (
        prev.some((item) => item.path === fileName)
          ? prev
          : [...prev, { path: fileName, tags: [], createdAt: new Date().toISOString() }]
      ));
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const onSave = () => {
    const shop = getShopByToken(state, shopToken);
    const payload: CafeCheckin = {
      token: current?.token || createToken("checkin"),
      visitedAt: visitedAt.includes("T") ? new Date(visitedAt).toISOString() : new Date().toISOString(),
      shopToken,
      shopSnapshotName: shop?.name,
      productTokens,
      note,
      images
    };
    saveCheckin(payload);
    finishEdit(navigation, "CheckinDetail", { token: payload.token }, Boolean(current));
  };

  return (
    <View style={styles.page}>
      <EditorHeader title="打卡编辑页" onCancel={() => navigation.goBack()} onSave={onSave} />
      <Screen topInset={false}>
        <SectionBlock title="打卡时间">
          <Field value={visitedAt} onChangeText={setVisitedAt} placeholder="2026-05-20 10:30" />
        </SectionBlock>

        <SectionBlock title="店铺">
          <View style={styles.choiceWrap}>
            {state.shops.map((shop) => (
              <Chip key={shop.token} label={shop.name} active={shop.token === shopToken} onPress={() => setShopToken(shop.token)} />
            ))}
          </View>
        </SectionBlock>

        <SectionBlock title="商品">
          <View style={styles.choiceWrap}>
            {shopProducts.map((product) => (
              <Chip key={product.token} label={product.name} active={productTokens.includes(product.token)} onPress={() => toggleProduct(product.token)} />
            ))}
          </View>
        </SectionBlock>

        <SectionBlock title="打卡图片">
          <EditableThumbGrid items={images.map((image) => image.path)} onAdd={addCheckinImage} onRemove={(path) => setImages((prev) => prev.filter((item) => item.path !== path))} />
        </SectionBlock>

        <SectionBlock title="评价">
          <Field value={note} onChangeText={setNote} placeholder="记录今天的环境、风味和感受" multiline style={{ minHeight: 110, textAlignVertical: "top" }} />
        </SectionBlock>

        {current ? <OutlineButton label="删除打卡" danger onPress={() => { deleteCheckin(current.token); navigation.popToTop(); }} /> : null}
      </Screen>
    </View>
  );
}

function EditorHeader({ title, onCancel, onSave }: { title: string; onCancel: () => void; onSave: () => void }) {
  return (
    <PageHeader
      title={title}
      leftText="取消"
      rightText="保存"
      onRightTextPress={onSave}
      rightIcons={[]}
      onBack={onCancel}
    />
  );
}

function SectionBlock({ title, trailing, children }: { title: string; trailing?: string; children: ReactNode }) {
  return (
    <Card style={styles.sectionCard}>
      <SectionTitle trailing={trailing}>{title}</SectionTitle>
      {children}
    </Card>
  );
}

function ThumbGrid({ items, emptyLabel }: { items: string[]; emptyLabel?: string }) {
  if (!items.length) {
    return (
      <View style={styles.thumbGrid}>
        <View style={[styles.thumbTile, styles.emptyTile]}>
          <Ionicons name="add" size={22} color={colors.muted} />
          <HelperText>{emptyLabel || "暂无图片"}</HelperText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.thumbGrid}>
      {items.map((path) => (
        <SmartImage key={path} uri={getStoredImageUri(path)} style={styles.thumbTile} icon="image-outline" />
      ))}
    </View>
  );
}

function EditableThumbGrid({
  items,
  onAdd,
  onRemove
}: {
  items: string[];
  onAdd: () => void;
  onRemove: (path: string) => void;
}) {
  return (
    <View style={styles.thumbGrid}>
      {items.map((path) => (
        <View key={path} style={styles.editableTileWrap}>
          <SmartImage uri={getStoredImageUri(path)} style={styles.thumbTile} icon="image-outline" />
          <Pressable onPress={() => onRemove(path)} style={styles.deleteBadge}>
            <Ionicons name="close" size={12} color="white" />
          </Pressable>
        </View>
      ))}
      <Pressable onPress={onAdd} style={[styles.thumbTile, styles.addTile]}>
        <Ionicons name="add" size={24} color={colors.muted} />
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
  headerBlock: {
    gap: 4
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text
  },
  detailPrice: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text
  },
  titleLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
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
  heroImage: {
    width: "100%",
    aspectRatio: 1.55,
    borderRadius: 14
  },
  sectionCard: {
    padding: 12,
    gap: 10
  },
  horizontalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  compactCard: {
    width: 82,
    gap: 5
  },
  compactImage: {
    width: 82,
    height: 64,
    borderRadius: 8
  },
  compactTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text
  },
  compactPrice: {
    fontSize: 12,
    color: colors.text
  },
  addBox: {
    width: 82,
    height: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center"
  },
  thumbGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md
  },
  editableTileWrap: {
    position: "relative"
  },
  thumbTile: {
    width: 76,
    height: 76,
    borderRadius: 8
  },
  emptyTile: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border
  },
  addTile: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
    gap: 4
  },
  addLabel: {
    fontSize: 10,
    color: colors.muted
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
  recordList: {
    gap: 2
  },
  inlineRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  inlineMain: {
    fontSize: 14,
    color: colors.text
  },
  choiceWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  }
});
