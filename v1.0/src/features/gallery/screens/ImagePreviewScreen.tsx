import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { Chip, Header, ImageTile, MetaRow, Screen, Section, TextButton } from "../../../components/common/UI";
import { findImageReferences, targetToRoute } from "../../../services/images/imageReferences";
import { useCoffee } from "../../../store/CoffeeStore";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ImagePreview">;

export function ImagePreviewScreen({ navigation, route }: Props) {
  const { data } = useCoffee();
  const [index, setIndex] = useState(route.params.index);
  const current = route.params.images[Math.max(0, Math.min(index, route.params.images.length - 1))];
  const refs = useMemo(() => current ? findImageReferences(data, current.imageId) : [], [current, data]);

  if (!current) return <Screen><Header title="图片不存在" right={<TextButton onPress={navigation.goBack}>返回</TextButton>} /></Screen>;

  return (
    <Screen>
      <Header title={`${index + 1} / ${route.params.images.length}`} subtitle={current.title} />
      <ImageTile source={current.source} ratio={0.78} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextButton onPress={() => setIndex((value) => Math.max(0, value - 1))}>上一张</TextButton>
        <TextButton onPress={() => setIndex((value) => Math.min(route.params.images.length - 1, value + 1))}>下一张</TextButton>
      </View>
      <Section title="标签">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {current.tags.map((tag) => <Chip key={tag} label={tag} />)}
        </View>
      </Section>
      <Section title="引用">
        {refs.map((ref) => {
          const [screen, params] = targetToRoute(ref.target);
          return <MetaRow key={`${ref.type}-${ref.title}`} label={ref.type} value={`${ref.title} · ${ref.subtitle}`} />;
        })}
      </Section>
    </Screen>
  );
}
