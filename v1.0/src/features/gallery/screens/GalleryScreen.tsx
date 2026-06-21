import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Chip, EmptyState, Header, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { groupGallery, makeGalleryImages } from "../../../store/selectors";
import { GalleryFilter } from "../../../types/coffee";
import { RootStackParamList } from "../../../types/navigation";
import { ui } from "../../../theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

const filters: Array<{ key: GalleryFilter; label: string }> = [
  { key: "date", label: "日期" },
  { key: "type", label: "类型" },
  { key: "shop", label: "店铺" },
  { key: "product", label: "商品" },
  { key: "gear", label: "器具" },
  { key: "tag", label: "标签" }
];

export function GalleryScreen() {
  const navigation = useNavigation<Navigation>();
  const { data } = useCoffee();
  const [filter, setFilter] = useState<GalleryFilter>("date");
  const images = useMemo(() => makeGalleryImages(data), [data]);
  const groups = useMemo(() => groupGallery(images, filter), [filter, images]);

  return (
    <Screen>
      <Header
        title="图库"
        subtitle={`${images.length} 张图片，被店铺、商品、打卡、评测和日记引用`}
        right={<TextButton onPress={() => navigation.navigate("GalleryFull", { filter })}>全部</TextButton>}
      />
      <View style={styles.filters}>
        {filters.map((item) => <Chip key={item.key} label={item.label} selected={item.key === filter} onPress={() => setFilter(item.key)} />)}
      </View>
      {images.length ? Object.entries(groups).map(([group, items]) => (
        <Section key={group} title={group} trailing={<TextButton onPress={() => navigation.navigate("GalleryFull", { filter, group })}>全部</TextButton>}>
          <View style={styles.grid}>
            {items.slice(0, 6).map((image, index) => (
              <Pressable key={image.id} style={styles.tile} onPress={() => navigation.navigate("ImagePreview", { images: items, index })}>
                <ImageTile source={image.source} ratio={1} />
                <Text style={styles.caption} numberOfLines={1}>{image.title}</Text>
              </Pressable>
            ))}
          </View>
        </Section>
      )) : <EmptyState icon="images-outline" title="还没有图片" body="店铺、商品、打卡和手作里的图片会汇总到这里。" />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "30.8%", gap: 5 },
  caption: { fontSize: 11, color: ui.colors.subtext }
});
