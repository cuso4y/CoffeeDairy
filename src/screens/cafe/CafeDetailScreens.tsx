import { Ionicons } from "@expo/vector-icons";
import { ReactNode, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Card, Chip, EmptyState, Field, HelperText, Label, OutlineButton, PageHeader, Screen, SectionTitle, SelectField, SmartImage } from "../../components/UI";
import { formatCurrency, formatDateTime } from "../../lib/format";
import { deleteImageFile, getStoredImageUri, isImageReferenced, pickAndStoreImage } from "../../lib/imageStore";
import { useAppStore } from "../../store/AppStore";
import { getProductByToken, getProductCheckins, getProductGalleryImages, getPurchaseCount, getShopByToken, getShopCheckins, getShopGalleryImages, getShopProducts, getVisitCount } from "../../store/selectors";
import { CafeCheckin, CafeProduct, CafeShop, ImageTag, ProductTag } from "../../types";
import { colors, spacing } from "../../theme";

const createToken = (prefix: string) => `${prefix}-${Date.now()}`;
const productTags: ProductTag[] = ["经典奶咖", "手冲", "意式", "特调", "推荐", "季节限定"];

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

export function CheckinDetailScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state } = useAppStore();
  const token = route.params?.token as string;
  const checkin = state.checkins.find((item) => item.token === token);

  if (!checkin) {
    return <EmptyState title="打卡不存在" description="这条记录可能已经被删除。" />;
  }

  const shop = getShopByToken(state, checkin.shopToken);
  const products = checkin.productTokens.map((productToken) => getProductByToken(state, productToken)).filter(Boolean) as CafeProduct[];

  return (
    <View style={styles.page}>
      <PageHeader
        title="打卡详情页"
        onBack={() => navigation.goBack()}
      />
      <Screen topInset={false}>
        {/* 打卡店铺 */}
        <SectionBlock title="打卡店铺">
          {shop ? (
            <Pressable style={styles.shopCardRow} onPress={() => navigation.navigate("ShopDetail", { token: shop.token })}>
              <SmartImage uri={getStoredImageUri(shop.titleImage)} style={styles.shopCardImage} icon="storefront-outline" />
              <View style={styles.shopCardInfo}>
                <Text style={styles.shopCardName}>{shop.name}</Text>
                <Text style={styles.metaText}>{`${shop.address.city}${shop.address.detail}`}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>{`${getVisitCount(state, shop.token)} 次访问`}</Text>
                  <Ionicons name="chevron-forward" size={14} color={colors.muted} />
                </View>
              </View>
            </Pressable>
          ) : (
            <Text style={styles.bodyText}>{checkin.shopSnapshotName || "已删除店铺"}</Text>
          )}
        </SectionBlock>

        {/* 打卡时间 */}
        <SectionBlock title="打卡时间">
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={16} color={colors.text} />
            <Text style={styles.bodyText}>{formatDateTime(checkin.visitedAt)}</Text>
          </View>
        </SectionBlock>

        {/* 打卡商品 */}
        <SectionBlock title="打卡商品">
          {products.length ? (
            <View style={styles.horizontalGrid}>
              {products.map((product) => (
                <Pressable key={product.token} style={styles.compactCard} onPress={() => navigation.navigate("ProductDetail", { token: product.token })}>
                  <SmartImage uri={getStoredImageUri(product.image)} style={styles.compactImage} icon="cafe-outline" />
                  <Text style={styles.compactTitle}>{product.name}</Text>
                  <Text style={styles.compactPrice}>{formatCurrency(product.price)}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <HelperText>未关联商品</HelperText>
          )}
        </SectionBlock>

        {/* 打卡图片 — 预览 + 查看全部 */}
        <SectionBlock title={`打卡图片 (${checkin.images.length})`} trailing="查看全部" onTrailingPress={() => navigation.navigate("CheckinImages", { token })}>
          {checkin.images.length ? (
            <ThumbGrid items={checkin.images.map((image) => image.path)} emptyLabel="暂无图片" />
          ) : (
            <HelperText>暂无图片</HelperText>
          )}
        </SectionBlock>

        {/* 打卡评价 */}
        <SectionBlock title="打卡评价">
          <Text style={styles.bodyText}>{checkin.note || "暂无评价"}</Text>
        </SectionBlock>
      </Screen>
    </View>
  );
}

export function ShopDetailScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveShop, deleteProduct } = useAppStore();
  const token = route.params?.token as string;
  const shop = getShopByToken(state, token);

  if (!shop) {
    return <EmptyState title="店铺不存在" description="这家店可能已经被删除。" />;
  }

  const products = getShopProducts(state, token);
  const checkins = getShopCheckins(state, token);
  const galleryImages = getShopGalleryImages(state, token);

  const updateHeroImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      saveShop({ ...shop, titleImage: fileName });
    } catch (error) {
      Alert.alert("更换店铺图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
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

        <SectionBlock title="店铺商品" trailing="添加商品" onTrailingPress={() => navigation.navigate("ProductEdit", { shopToken: token })}>
          <View style={styles.horizontalGrid}>
            {products.map((product) => (
              <View key={product.token} style={styles.compactCardWrap}>
                <Pressable style={styles.compactCard} onPress={() => navigation.navigate("ProductDetail", { token: product.token })}>
                  <SmartImage uri={getStoredImageUri(product.image)} style={styles.compactImage} icon="cafe-outline" />
                  <Text style={styles.compactTitle}>{product.name}</Text>
                  <Text style={styles.compactPrice}>{formatCurrency(product.price)}</Text>
                </Pressable>
                <Pressable
                  style={styles.deleteBadge}
                  onPress={() => confirmDelete("删除商品", `确定删除「${product.name}」吗？历史打卡会移除这个商品引用。`, () => deleteProduct(product.token))}
                >
                  <Ionicons name="close" size={12} color="white" />
                </Pressable>
              </View>
            ))}
            <Pressable style={styles.compactCard} onPress={() => navigation.navigate("ProductEdit", { shopToken: token })}>
              <View style={styles.addBox}>
                <Ionicons name="add" size={24} color={colors.muted} />
              </View>
              <Text style={styles.compactTitle}>添加商品</Text>
            </Pressable>
          </View>
        </SectionBlock>

        <SectionBlock title={`图片库 (${galleryImages.length})`} trailing="查看全部" onTrailingPress={() => navigation.navigate("CafeImages", { scope: "shop", token })}>
          <ThumbGrid items={galleryImages.slice(0, 6).map((image) => image.path)} emptyLabel="暂无图片" />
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
  const galleryImages = getProductGalleryImages(state, token);

  const updateHeroImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      saveProduct({ ...product, image: fileName });
    } catch (error) {
      Alert.alert("更换商品图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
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
          <View style={styles.tagRow}>
            {(product.tags || []).map((tag) => <Text key={tag} style={styles.imageTagChip}>{tag}</Text>)}
          </View>
        </View>

        <SectionBlock title={`图片库 (${galleryImages.length})`} trailing="查看全部" onTrailingPress={() => navigation.navigate("CafeImages", { scope: "product", token })}>
          <ThumbGrid items={galleryImages.slice(0, 6).map((image) => image.path)} emptyLabel="暂无图片" />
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
  const [latitude, setLatitude] = useState(current?.address.latitude ? String(current.address.latitude) : "");
  const [longitude, setLongitude] = useState(current?.address.longitude ? String(current.address.longitude) : "");
  const [note, setNote] = useState(current?.note || "");
  const [manualGallery, setManualGallery] = useState<string[]>(current?.manualGallery || []);
  const [titleImage, setTitleImage] = useState(current?.titleImage);

  const pickTitleImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      setTitleImage(fileName);
    } catch (error) {
      Alert.alert("选择店铺大图失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const onSave = () => {
    if (!name.trim()) {
      Alert.alert("无法保存", "店铺名不能为空。");
      return;
    }
    if ((latitude && Number.isNaN(Number(latitude))) || (longitude && Number.isNaN(Number(longitude)))) {
      Alert.alert("无法保存", "经纬度必须是数字。");
      return;
    }
    const payload: CafeShop = {
      token: current?.token || createToken("shop"),
      name: name.trim(),
      address: {
        province,
        city,
        detail,
        latitude: latitude ? Number(latitude) : undefined,
        longitude: longitude ? Number(longitude) : undefined
      },
      note,
      titleImage,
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
          <Pressable onPress={pickTitleImage}>
            <SmartImage uri={getStoredImageUri(titleImage)} style={styles.heroImage} icon="storefront-outline" label="点击选择店铺大图" />
          </Pressable>
          {current ? <OutlineButton label="管理全部图片" onPress={() => navigation.navigate("CafeImages", { scope: "shop", token: current.token })} /> : null}
        </SectionBlock>
        <SectionBlock title="店铺信息">
          <Label>店铺名</Label>
          <Field value={name} onChangeText={setName} placeholder="输入店铺名" />
          <Label>地址</Label>
          <Field value={province} onChangeText={setProvince} placeholder="省份" />
          <Field value={city} onChangeText={setCity} placeholder="城市" />
          <Field value={detail} onChangeText={setDetail} placeholder="详细地址" />
          <Label>地图坐标（可选）</Label>
          <Field value={latitude} onChangeText={setLatitude} placeholder="纬度，例如 31.2104" keyboardType="numeric" />
          <Field value={longitude} onChangeText={setLongitude} placeholder="经度，例如 121.4372" keyboardType="numeric" />
          <Label>用户评价</Label>
          <Field value={note} onChangeText={setNote} placeholder="输入评价" multiline style={{ minHeight: 100, textAlignVertical: "top" }} />
        </SectionBlock>
        {current ? <OutlineButton label="删除店铺" danger onPress={() => confirmDelete("删除店铺", "会删除该店铺和店铺下商品，历史打卡会保留为已删除店铺。", () => { deleteShop(current.token); navigation.popToTop(); })} /> : null}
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
  const [image, setImage] = useState(current?.image);
  const [tags, setTags] = useState<ProductTag[]>(current?.tags || []);

  const pickProductImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName) return;
      setImage(fileName);
    } catch (error) {
      Alert.alert("选择商品图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const toggleProductTag = (tag: ProductTag) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]));
  };

  const onSave = () => {
    if (!name.trim()) {
      Alert.alert("无法保存", "商品名不能为空。");
      return;
    }
    if (!selectedShopToken) {
      Alert.alert("无法保存", "请先选择所属店铺。");
      return;
    }
    if (price && Number.isNaN(Number(price))) {
      Alert.alert("无法保存", "价格必须是数字。");
      return;
    }
    const payload: CafeProduct = {
      token: current?.token || createToken("product"),
      shopToken: selectedShopToken,
      name: name.trim(),
      price: price ? Number(price) : undefined,
      note,
      tags,
      image,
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
          <Pressable onPress={pickProductImage}>
            <SmartImage uri={getStoredImageUri(image)} style={styles.heroImage} icon="cafe-outline" label="点击选择商品主图" />
          </Pressable>
          {current ? <OutlineButton label="管理全部图片" onPress={() => navigation.navigate("CafeImages", { scope: "product", token: current.token })} /> : null}
        </SectionBlock>
        <SectionBlock title="商品信息">
          <Label>商品名</Label>
          <Field value={name} onChangeText={setName} placeholder="输入商品名" />
          <Label>价格</Label>
          <Field value={price} onChangeText={setPrice} placeholder="输入价格" keyboardType="numeric" />
          <Label>所属店铺</Label>
          <SelectField
            value={selectedShopToken}
            options={state.shops.map((shop) => ({ label: shop.name, value: shop.token, description: `${shop.address.city}${shop.address.detail}` }))}
            placeholder="选择所属店铺"
            onChange={setSelectedShopToken}
          />
          <Label>商品标签</Label>
          <View style={styles.choiceWrap}>
            {productTags.map((tag) => (
              <Chip key={tag} label={tag} active={tags.includes(tag)} onPress={() => toggleProductTag(tag)} />
            ))}
          </View>
          <Label>用户评价</Label>
          <Field value={note} onChangeText={setNote} placeholder="输入评价" multiline style={{ minHeight: 100, textAlignVertical: "top" }} />
        </SectionBlock>
        {current ? <OutlineButton label="删除商品" danger onPress={() => confirmDelete("删除商品", "会从历史打卡和图片关联中移除这个商品。", () => { deleteProduct(current.token); navigation.popToTop(); })} /> : null}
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
  const images = current?.images || [];

  const shopProducts = useMemo(
    () => state.products.filter((product) => product.shopToken === shopToken),
    [shopToken, state.products]
  );

  const addProductToCheckin = (productToken: string) => {
    setProductTokens((prev) => (prev.includes(productToken) ? prev : [...prev, productToken]));
  };

  const onSave = () => {
    if (!shopToken) {
      Alert.alert("无法保存", "请先选择店铺。");
      return;
    }
    const parsedVisitedAt = parseDateTimeInput(visitedAt);
    if (!parsedVisitedAt) {
      Alert.alert("无法保存", "请输入有效的打卡时间。");
      return;
    }
    const shop = getShopByToken(state, shopToken);
    const payload: CafeCheckin = {
      token: current?.token || createToken("checkin"),
      visitedAt: parsedVisitedAt,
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
          <SelectField
            value={shopToken}
            options={state.shops.map((shop) => ({ label: shop.name, value: shop.token, description: `${shop.address.city}${shop.address.detail}` }))}
            placeholder="选择店铺"
            onChange={(value) => {
              setShopToken(value);
              setProductTokens([]);
            }}
          />
        </SectionBlock>

        <SectionBlock title="商品">
          <View style={styles.horizontalGrid}>
            {productTokens.map((productToken) => getProductByToken(state, productToken)).filter(Boolean).map((product) => (
              <View key={product!.token} style={styles.compactCardWrap}>
                <Pressable style={[styles.compactCard, styles.compactCardSelected]} onPress={() => navigation.navigate("ProductDetail", { token: product!.token })}>
                  <SmartImage uri={getStoredImageUri(product!.image)} style={styles.compactImage} icon="cafe-outline" />
                  <Text style={styles.compactTitle}>{product!.name}</Text>
                  <Text style={styles.compactPrice}>{formatCurrency(product!.price)}</Text>
                </Pressable>
                <Pressable style={styles.deleteBadge} onPress={() => setProductTokens((prev) => prev.filter((item) => item !== product!.token))}>
                  <Ionicons name="close" size={12} color="white" />
                </Pressable>
              </View>
            ))}
          </View>
          <SelectField
            value={undefined}
            options={[
              ...shopProducts.filter((product) => !productTokens.includes(product.token)).map((product) => ({
                label: product.name,
                value: product.token,
                description: formatCurrency(product.price)
              })),
              { label: "新建商品", value: "__new_product__", description: "先保存商品资料，再回到本次打卡选择" }
            ]}
            placeholder="添加打卡商品"
            onChange={(value) => {
              if (value === "__new_product__") {
                navigation.navigate("ProductEdit", { shopToken });
                return;
              }
              addProductToCheckin(value);
            }}
          />
        </SectionBlock>

        <SectionBlock title="评价">
          <Field value={note} onChangeText={setNote} placeholder="记录今天的环境、风味和感受" multiline style={{ minHeight: 110, textAlignVertical: "top" }} />
        </SectionBlock>

        {current ? <OutlineButton label="删除打卡" danger onPress={() => confirmDelete("删除打卡", "这只会删除本次打卡，不会删除店铺或商品。", () => { deleteCheckin(current.token); navigation.popToTop(); })} /> : null}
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

function SectionBlock({ title, trailing, onTrailingPress, children }: { title: string; trailing?: string; onTrailingPress?: () => void; children: ReactNode }) {
  return (
    <Card style={styles.sectionCard}>
      <SectionTitle trailing={trailing} onTrailingPress={onTrailingPress}>{title}</SectionTitle>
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

export function CheckinImagesScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveCheckin } = useAppStore();
  const token = route.params?.token as string;
  const checkin = state.checkins.find((item) => item.token === token);
  const [editingTagPath, setEditingTagPath] = useState<string | null>(null);

  if (!checkin) {
    return <EmptyState title="打卡不存在" description="这条记录可能已经被删除。" />;
  }

  const allTags: Array<{ key: ImageTag; label: string }> = [
    { key: "人物", label: "人物" },
    { key: "店景", label: "店景" },
    { key: "商品名", label: "商品名" },
    { key: "器具", label: "器具" },
    { key: "咖啡豆", label: "咖啡豆" },
    { key: "手冲过程", label: "手冲过程" },
    { key: "成品", label: "成品" }
  ];

  const addImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName || checkin.images.some((img) => img.path === fileName)) return;
      saveCheckin({
        ...checkin,
        images: [...checkin.images, { path: fileName, tags: [], createdAt: new Date().toISOString() }]
      });
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const removeImage = (path: string) => {
    saveCheckin({
      ...checkin,
      images: checkin.images.filter((img) => img.path !== path)
    });
    if (!isImageReferenced(state, path)) {
      deleteImageFile(path).catch(() => {});
    }
    if (editingTagPath === path) setEditingTagPath(null);
  };

  const toggleTag = (path: string, tag: ImageTag) => {
    const image = checkin.images.find((img) => img.path === path);
    if (!image) return;
    const newTags = image.tags.includes(tag)
      ? image.tags.filter((t) => t !== tag)
      : [...image.tags, tag];
    saveCheckin({
      ...checkin,
      images: checkin.images.map((img) =>
        img.path === path ? { ...img, tags: newTags } : img
      )
    });
  };

  return (
    <View style={styles.page}>
      <PageHeader title="打卡图片" onBack={() => navigation.goBack()} />
      <Screen topInset={false}>
        {/* 图片网格 */}
        <SectionBlock title={`全部图片 (${checkin.images.length})`}>
          <View style={styles.checkinImagesGrid}>
            {checkin.images.map((image) => (
              <View key={image.path} style={styles.checkinImageWrap}>
                <Pressable onPress={() => setEditingTagPath(editingTagPath === image.path ? null : image.path)}>
                  <SmartImage uri={getStoredImageUri(image.path)} style={styles.checkinImageTile} icon="image-outline" />
                  <Pressable style={styles.deleteBadge} onPress={() => removeImage(image.path)}>
                    <Ionicons name="close" size={12} color="white" />
                  </Pressable>
                </Pressable>
                {/* 标签显示 */}
                <View style={styles.tagRow}>
                  {image.tags.slice(0, 2).map((tag) => (
                    <Text key={tag} style={styles.imageTagChip}>{tag}</Text>
                  ))}
                  {image.tags.length > 2 ? <Text style={styles.imageTagMore}>+{image.tags.length - 2}</Text> : null}
                </View>
              </View>
            ))}
            <Pressable style={styles.checkinImageTile} onPress={addImage}>
              <View style={[styles.addTile, { width: "100%", height: "100%" }]}>
                <Ionicons name="add" size={28} color={colors.muted} />
                <Text style={styles.addLabel}>添加图片</Text>
              </View>
            </Pressable>
          </View>
        </SectionBlock>

        {/* 标签编辑区 */}
        {editingTagPath ? (
          <SectionBlock title="编辑标签">
            <Text style={styles.metaText}>点击标签切换选择（可多选）</Text>
            <View style={styles.choiceWrap}>
              {allTags.map((tag) => {
                const image = checkin.images.find((img) => img.path === editingTagPath);
                const active = image?.tags.includes(tag.key) ?? false;
                return (
                  <Chip key={tag.key} label={tag.label} active={active} onPress={() => toggleTag(editingTagPath, tag.key)} />
                );
              })}
            </View>
          </SectionBlock>
        ) : null}
      </Screen>
    </View>
  );
}

export function CafeImagesScreen({ route, navigation }: NativeStackScreenProps<any>) {
  const { state, saveShop, saveProduct } = useAppStore();
  const scope = route.params?.scope as "shop" | "product";
  const token = route.params?.token as string;
  const shop = scope === "shop" ? getShopByToken(state, token) : undefined;
  const product = scope === "product" ? getProductByToken(state, token) : undefined;
  const entity = shop || product;

  if (!entity) {
    return <EmptyState title="图片库不存在" description="对应的店铺或商品可能已经被删除。" />;
  }

  const galleryImages = scope === "shop" ? getShopGalleryImages(state, token) : getProductGalleryImages(state, token);
  const manualGallery = scope === "shop" ? shop!.manualGallery : product!.manualGallery;
  const manualSet = new Set(manualGallery);
  const coverPath = scope === "shop" ? shop!.titleImage : product!.image;
  const manualTag = scope === "shop" ? "店景" : "商品名";

  const addImage = async () => {
    try {
      const fileName = await pickAndStoreImage();
      if (!fileName || manualSet.has(fileName)) return;
      if (scope === "shop") {
        saveShop({ ...shop!, manualGallery: [...shop!.manualGallery, fileName] });
        return;
      }
      saveProduct({ ...product!, manualGallery: [...product!.manualGallery, fileName] });
    } catch (error) {
      Alert.alert("添加图片失败", error instanceof Error ? error.message : "请稍后再试");
    }
  };

  const removeImage = (path: string) => {
    if (!manualSet.has(path)) {
      Alert.alert("无法删除", path === coverPath ? "主图请回到编辑页更换。" : "这张图片来自打卡记录，请到对应打卡图片页中删除。");
      return;
    }
    if (scope === "shop") {
      saveShop({ ...shop!, manualGallery: shop!.manualGallery.filter((item) => item !== path) });
    } else {
      saveProduct({ ...product!, manualGallery: product!.manualGallery.filter((item) => item !== path) });
    }
    if (!isImageReferenced(state, path)) {
      deleteImageFile(path).catch(() => {});
    }
  };

  return (
    <View style={styles.page}>
      <PageHeader title={scope === "shop" ? "店铺图片" : "商品图片"} onBack={() => navigation.goBack()} />
      <Screen topInset={false}>
        <SectionBlock title={`全部图片 (${galleryImages.length})`}>
          <View style={styles.checkinImagesGrid}>
            {galleryImages.map((image) => (
              <View key={image.path} style={styles.checkinImageWrap}>
                <SmartImage uri={getStoredImageUri(image.path)} style={styles.checkinImageTile} icon="image-outline" />
                <Pressable style={styles.deleteBadge} onPress={() => removeImage(image.path)}>
                  <Ionicons name="close" size={12} color="white" />
                </Pressable>
                <View style={styles.tagRow}>
                  <Text style={styles.imageTagChip}>{image.path === coverPath ? "主图" : manualSet.has(image.path) ? manualTag : "打卡归集"}</Text>
                </View>
              </View>
            ))}
            <Pressable style={styles.checkinImageTile} onPress={addImage}>
              <View style={[styles.addTile, { width: "100%", height: "100%" }]}>
                <Ionicons name="add" size={28} color={colors.muted} />
                <Text style={styles.addLabel}>添加图片</Text>
              </View>
            </Pressable>
          </View>
        </SectionBlock>
      </Screen>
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
  compactCardWrap: {
    position: "relative",
    width: 90
  },
  compactCardSelected: {
    backgroundColor: colors.accentSoft,
    borderRadius: 10,
    padding: 4,
    borderWidth: 1.5,
    borderColor: colors.accent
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
  shopCardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    padding: 10
  },
  shopCardImage: {
    width: 64,
    height: 64,
    borderRadius: 10
  },
  shopCardInfo: {
    flex: 1,
    gap: 4
  },
  shopCardName: {
    fontSize: 16,
    fontWeight: "700",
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
  },
  checkinImagesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md
  },
  checkinImageWrap: {
    position: "relative"
  },
  checkinImageTile: {
    width: 96,
    height: 96,
    borderRadius: 10
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4
  },
  imageTagChip: {
    fontSize: 10,
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    overflow: "hidden"
  },
  imageTagMore: {
    fontSize: 10,
    color: colors.muted
  }
});
