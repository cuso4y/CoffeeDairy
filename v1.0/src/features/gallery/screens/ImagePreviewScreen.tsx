import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useMemo, useState } from "react";
import { Alert, View } from "react-native";
import { Chip, EmptyState, EntityRow, Field, Header, HeaderBackButton, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { findImageReferences } from "../../../services/images/imageReferences";
import { useCoffee } from "../../../store/CoffeeStore";
import { EntityTarget } from "../../../types/coffee";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ImagePreview">;

export function ImagePreviewScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const [index, setIndex] = useState(route.params.index);
  const current = route.params.images[Math.max(0, Math.min(index, route.params.images.length - 1))];
  const [tagText, setTagText] = useState(current?.tags.join("、") ?? "");
  const refs = useMemo(() => current ? findImageReferences(data, current.imageId) : [], [current, data]);

  useEffect(() => {
    setTagText(current?.tags.join("、") ?? "");
  }, [current?.id, current?.tags]);

  if (!current) return <Screen><Header title="图片不存在" left={<HeaderBackButton onPress={() => navigation.goBack()} />} /></Screen>;

  return (
    <Screen>
      <Header title={`${index + 1} / ${route.params.images.length}`} subtitle={current.title} left={<HeaderBackButton onPress={() => navigation.goBack()} />} />
      <ImageTile source={current.source} ratio={0.78} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextButton disabled={index <= 0} onPress={() => setIndex((value) => Math.max(0, value - 1))}>上一张</TextButton>
        <TextButton disabled={index >= route.params.images.length - 1} onPress={() => setIndex((value) => Math.min(route.params.images.length - 1, value + 1))}>下一张</TextButton>
      </View>
      <Section title="标签">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {current.tags.length ? current.tags.map((tag) => <Chip key={tag} label={tag} />) : <Chip label="未标记" />}
        </View>
        <Field label="编辑标签" value={tagText} onChangeText={setTagText} placeholder="用顿号分隔，如 店景、商品名" />
        <TextButton tone="primary" onPress={saveTags}>保存标签</TextButton>
      </Section>
      <Section title="引用">
        {refs.length ? refs.map((ref) => (
          <EntityRow key={`${ref.type}-${ref.title}-${ref.subtitle}`} title={`${ref.type} · ${ref.title}`} subtitle={ref.subtitle} onPress={() => openTarget(ref.target)} />
        )) : <EmptyState icon="link-outline" title="没有引用记录" body="这张图片暂时没有关联到任何记录。" />}
      </Section>
      <TextButton tone="danger" onPress={confirmDelete}>删除当前引用</TextButton>
    </Screen>
  );

  function saveTags() {
    actions.updateImageReferenceTags(current.target, current.imageId, splitTags(tagText));
    Alert.alert("标签已保存", "这次图片引用的标签已更新。");
  }

  function confirmDelete() {
    const extra = refs.length > 1 ? `这张图片还有 ${refs.length - 1} 个其它引用，本次只会移除当前来源。` : "如果没有其它引用，之后可在图片清理流程中处理物理文件。";
    Alert.alert("删除当前引用", extra, [
      { text: "取消" },
      {
        text: "删除",
        style: "destructive",
        onPress: () => {
          actions.removeImageReference(current.target, current.imageId);
          navigation.goBack();
        }
      }
    ]);
  }

  function openTarget(target: EntityTarget) {
    switch (target.type) {
      case "shop":
        navigation.navigate("ShopDetail", { id: target.id });
        return;
      case "product":
        navigation.navigate("ProductDetail", { id: target.id });
        return;
      case "checkin":
        navigation.navigate("CheckinDetail", { id: target.id });
        return;
      case "review":
        navigation.navigate("ReviewDetail", { id: target.id });
        return;
      case "diary":
        navigation.navigate("DiaryDetail", { id: target.id });
        return;
    }
  }
}

function splitTags(value: string) {
  return value.split("、").map((tag) => tag.trim()).filter(Boolean);
}
