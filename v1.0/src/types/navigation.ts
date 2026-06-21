import { EntityId, GalleryFilter, GalleryImage } from "./coffee";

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
  EditCheckin: { id?: EntityId };
  EditShop: { id?: EntityId };
  EditProduct: { id?: EntityId; shopId?: EntityId };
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
