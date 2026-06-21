import { View } from "react-native";
import { ImageAsset } from "../../types/coffee";
import { Card, EmptyState, ImageTile, TextButton } from "./UI";

type Props = {
  images: ImageAsset[];
  coverImageId?: string;
  emptyTitle: string;
  emptyBody: string;
  onSetCover?: (imageId: string) => void;
  onRemove?: (imageId: string) => void;
};

export function ImageGalleryEditor({ images, coverImageId, emptyTitle, emptyBody, onSetCover, onRemove }: Props) {
  if (!images.length) {
    return <EmptyState icon="image-outline" title={emptyTitle} body={emptyBody} />;
  }

  return (
    <View style={{ gap: 10 }}>
      {images.map((image) => {
        const isCover = image.id === coverImageId;
        return (
          <Card key={image.id}>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <ImageTile source={image.source} size={72} label={isCover ? "封面" : image.title} />
              <View style={{ flex: 1, gap: 8 }}>
                {onSetCover ? (
                  <TextButton disabled={isCover} tone={isCover ? "primary" : "plain"} onPress={() => onSetCover(image.id)}>
                    {isCover ? "当前封面" : "设为封面"}
                  </TextButton>
                ) : null}
                {onRemove ? <TextButton tone="danger" onPress={() => onRemove(image.id)}>移除图片</TextButton> : null}
              </View>
            </View>
          </Card>
        );
      })}
    </View>
  );
}
