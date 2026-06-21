import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { EmptyState, Header, HeaderBackButton, ImageTile, Screen } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { groupGallery, makeGalleryImages } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";
import { ui } from "../../../theme";

type Props = NativeStackScreenProps<RootStackParamList, "GalleryFull">;

export function GalleryFullScreen({ navigation, route }: Props) {
  const { data } = useCoffee();
  const images = makeGalleryImages(data);
  const visible = route.params.group ? groupGallery(images, route.params.filter)[route.params.group] ?? [] : images;
  const scope = route.params.group ? route.params.group : `全部图片 · ${filterLabel(route.params.filter)}`;

  return (
    <Screen>
      <Header title={scope} subtitle={`${visible.length} 张`} left={<HeaderBackButton onPress={() => navigation.goBack()} />} />
      {visible.length ? (
        <View style={styles.grid}>
          {visible.map((image, index) => (
            <Pressable key={image.id} style={styles.tile} onPress={() => navigation.navigate("ImagePreview", { images: visible, index })}>
              <ImageTile source={image.source} ratio={1} />
              <Text style={styles.caption} numberOfLines={1}>{image.title}</Text>
            </Pressable>
          ))}
        </View>
      ) : <EmptyState icon="images-outline" title="没有可查看的图片" body="这个分组暂时没有图片。" />}
    </Screen>
  );
}

function filterLabel(filter: RootStackParamList["GalleryFull"]["filter"]) {
  switch (filter) {
    case "date":
      return "按日期";
    case "type":
      return "按类型";
    case "shop":
      return "按店铺";
    case "product":
      return "按商品";
    case "gear":
      return "按器具";
    case "tag":
      return "按标签";
  }
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "30.8%", gap: 5 },
  caption: { fontSize: 11, color: ui.colors.subtext }
});
