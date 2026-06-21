export type EntityToken = string;

export type Address = {
  province: string;
  city: string;
  detail: string;
  latitude?: number;
  longitude?: number;
};

export type ImageTag =
  | "人物"
  | "店景"
  | "商品名"
  | "器具"
  | "咖啡豆"
  | "手冲过程"
  | "成品";

export type ProductTag = "经典奶咖" | "手冲" | "意式" | "特调" | "推荐" | "季节限定";

export type ImageRef = {
  path: string;
  tags: ImageTag[];
  linkedProductToken?: EntityToken;
  linkedReviewToken?: EntityToken;
  createdAt: string;
};

export type CafeShop = {
  token: EntityToken;
  name: string;
  address: Address;
  note: string;
  titleImage?: string;
  manualGallery: string[];
  createdAt: string;
};

export type CafeProduct = {
  token: EntityToken;
  shopToken: EntityToken;
  name: string;
  price?: number;
  note: string;
  tags: ProductTag[];
  image?: string;
  manualGallery: string[];
  createdAt: string;
};

export type CafeCheckin = {
  token: EntityToken;
  visitedAt: string;
  shopToken?: EntityToken;
  shopSnapshotName?: string;
  productTokens: EntityToken[];
  note: string;
  images: ImageRef[];
};

export type ReviewCategory = "器具" | "咖啡豆" | "咖啡液" | "咖啡粉" | "成品咖啡";
export type GearSubCategory = "摩卡壶" | "咖啡机" | "手冲壶" | "磨豆器" | "小件/其他";
export type BeanType = "单品" | "拼配" | "意式";
export type RoastLevel = "浅" | "中" | "深";

export type PurchaseInfo = {
  channel: string;
  link?: string;
  price?: number;
  purchasedAt?: string;
};

export type HandmadeReview = {
  token: EntityToken;
  category: ReviewCategory;
  subCategory?: GearSubCategory;
  name: string;
  brand?: string;
  beanType?: BeanType;
  roastLevel?: RoastLevel;
  origin?: string;
  ratings: Record<string, number | undefined>;
  purchase: PurchaseInfo;
  note: string;
  image?: string;
  gallery: string[];
  createdAt: string;
};

export type BrewParameter = {
  key: string;
  value: string;
};

export type HandmadeDiary = {
  token: EntityToken;
  brewedAt: string;
  reviewTokens: EntityToken[];
  beanToken?: EntityToken;
  gearToken?: EntityToken;
  parameters: BrewParameter[];
  note: string;
  images: ImageRef[];
};

export type GalleryGroupMode = "日期" | "类型" | "店铺" | "商品" | "器具" | "标签";

export type AppState = {
  shops: CafeShop[];
  products: CafeProduct[];
  checkins: CafeCheckin[];
  reviews: HandmadeReview[];
  diaries: HandmadeDiary[];
};
