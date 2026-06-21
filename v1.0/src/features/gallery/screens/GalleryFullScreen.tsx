import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Header, ImageTile, Screen } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { groupGallery, makeGalleryImages } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";
import { ui } from "../../../theme";

type Props = NativeStackScreenProps<RootStackParamList, "GalleryFull">;

export function GalleryFullScreen({ navigation, route }: Props) {
  const { data } = useCoffee();
  const images = makeGalleryImages(data);
  const visible = route.params.group ? groupGallery(images, route.params.filter)[route.params.group] ?? [] : images;

  return (
    <Screen>
      <Header title={route.params.group ?? "全部图片"} subtitle={`${visible.length} 张`} />
      <View style={styles.grid}>
        {visible.map((image, index) => (
          <Pressable key={image.id} style={styles.tile} onPress={() => navigation.navigate("ImagePreview", { images: visible, index })}>
            <ImageTile source={image.source} ratio={1} />
            <Text style={styles.caption} numberOfLines={1}>{image.title}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "30.8%", gap: 5 },
  caption: { fontSize: 11, color: ui.colors.subtext }
});
