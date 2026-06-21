import { EntityId, GalleryFilter, GalleryImage, RecordImageRef } from "./coffee";

type CheckinDraft = {
  id?: EntityId;
  date: string;
  time: string;
  shopId?: EntityId;
  productIds: EntityId[];
  imageIds: EntityId[];
  imageRefs?: RecordImageRef[];
  note: string;
};

export type RootStackParamList = {
  MainTabs: undefined;
  ShopDetail: { id: EntityId };
  ProductDetail: { id: EntityId };
  CheckinDetail: { id: EntityId };
  ReviewDetail: { id: EntityId };
  DiaryDetail: { id: EntityId };
  GalleryFull: { filter: GalleryFilter; group?: string };
  ImagePreview: { images: GalleryImage[]; index: number };
  Compose: undefined;
  EditCheckin: { id?: EntityId; draft?: CheckinDraft; createdProductId?: EntityId; createdShopId?: EntityId };
  EditShop: { id?: EntityId; returnToCheckinDraft?: CheckinDraft };
  EditProduct: { id?: EntityId; shopId?: EntityId; returnToCheckinDraft?: CheckinDraft };
  EditReview: { id?: EntityId };
  EditDiary: { id?: EntityId };
};

export type MainTabParamList = {
  Coffee: undefined;
  Handmade: undefined;
  Add: undefined;
  Calendar: undefined;
  Gallery: undefined;
};
