import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Alert, View } from "react-native";
import { Header, ImageTile, MetaRow, Screen, Section, TextButton } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "DiaryDetail">;

export function DiaryDetailScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const diary = data.diaries.find((row) => row.id === route.params.id);
  if (!diary) return <Screen><Header title="日记不存在" right={<TextButton onPress={navigation.goBack}>返回</TextButton>} /></Screen>;

  return (
    <Screen>
      <Header title={diary.title} subtitle={`${diary.date} ${diary.time}`} right={<TextButton onPress={() => navigation.navigate("EditDiary", { id: diary.id })}>编辑</TextButton>} />
      <Section title="冲煮组合">
        <MetaRow icon="leaf-outline" label="豆子" value={diary.bean || "未记录"} />
        <MetaRow icon="construct-outline" label="器具" value={diary.gear || "未记录"} />
        <MetaRow icon="water-outline" label="方法" value={diary.method || "未记录"} />
        <MetaRow icon="reader-outline" label="记录" value={diary.note || "暂无记录"} />
      </Section>
      <Section title="图片">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {diary.imageIds.map((id) => {
            const image = imageById(data, id);
            return image ? <ImageTile key={id} source={image.source} size={86} label={image.tags[0]} /> : null;
          })}
        </View>
      </Section>
      <TextButton
        tone="danger"
        onPress={() => Alert.alert("删除日记", "这条手作日记会被移除。", [{ text: "取消" }, { text: "删除", style: "destructive", onPress: () => { actions.deleteDiary(diary.id); navigation.goBack(); } }])}
      >
        删除日记
      </TextButton>
    </Screen>
  );
}
