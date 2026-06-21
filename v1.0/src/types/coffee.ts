import { ImageSourcePropType } from "react-native";

export type EntityId = string;

export type MainTab = "coffee" | "handmade" | "calendar" | "gallery";

export type GalleryFilter = "date" | "type" | "shop" | "product" | "gear" | "tag";

export type ImageKind = "shop" | "coffee" | "gear" | "process" | "review";

export type ImageAsset = {
  id: EntityId;
  source: ImageSourcePropType;
  title: string;
  tags: string[];
  kind: ImageKind;
  createdAt: string;
  updatedAt: string;
};

export type RecordImageRef = {
  imageId: EntityId;
  tags: string[];
  linkedProductId?: EntityId;
  linkedReviewId?: EntityId;
  createdAt: string;
};

export type Shop = {
  id: EntityId;
  name: string;
  address: string;
  city: string;
  province: string;
  area: string;
  visits: number;
  coverImageId: EntityId;
  imageIds: EntityId[];
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: EntityId;
  shopId: EntityId;
  name: string;
  price: string;
  purchases: number;
  coverImageId: EntityId;
  imageIds: EntityId[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type Checkin = {
  id: EntityId;
  date: string;
  time: string;
  shopId: EntityId;
  shopSnapshotName: string;
  productIds: EntityId[];
  imageIds: EntityId[];
  imageRefs: RecordImageRef[];
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type Review = {
  id: EntityId;
  name: string;
  brand: string;
  category: string;
  channel: string;
  channelLink: string;
  price: string;
  date: string;
  coverImageId: EntityId;
  imageIds: EntityId[];
  note: string;
  ratings: Array<[string, number]>;
  createdAt: string;
  updatedAt: string;
};

export type Diary = {
  id: EntityId;
  date: string;
  time: string;
  title: string;
  combo: string;
  bean: string;
  gear: string;
  reviewIds: EntityId[];
  beanReviewId: EntityId;
  gearReviewId: EntityId;
  method: string;
  imageIds: EntityId[];
  imageRefs: RecordImageRef[];
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type CoffeeSnapshot = {
  schemaVersion: 1;
  images: ImageAsset[];
  shops: Shop[];
  products: Product[];
  checkins: Checkin[];
  reviews: Review[];
  diaries: Diary[];
};

export type GalleryImage = {
  id: string;
  imageId: EntityId;
  source: ImageSourcePropType;
  title: string;
  subtitle: string;
  group: string;
  dateGroup?: string;
  shopGroup?: string;
  productGroup?: string;
  gearGroup?: string;
  type: "咖啡店" | "手作" | "评测";
  tags: string[];
  target: EntityTarget;
};

export type EntityTarget =
  | { type: "shop"; id: EntityId }
  | { type: "product"; id: EntityId }
  | { type: "checkin"; id: EntityId }
  | { type: "review"; id: EntityId }
  | { type: "diary"; id: EntityId };

export type ImageReference = {
  type: "店铺" | "商品" | "打卡" | "评测" | "日记";
  title: string;
  subtitle: string;
  target: EntityTarget;
};
