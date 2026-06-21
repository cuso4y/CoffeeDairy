import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, View } from "react-native";
import { Field, Header, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { pickImageAsset } from "../../../services/images/imageService";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";
import { nowTime, todayKey } from "../../../utils/date";

type Props = NativeStackScreenProps<RootStackParamList, "EditDiary">;

export function EditDiaryScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const existing = route.params.id ? data.diaries.find((row) => row.id === route.params.id) : undefined;
  const [title, setTitle] = useState(existing?.title ?? "");
  const [date, setDate] = useState(existing?.date ?? todayKey());
  const [time, setTime] = useState(existing?.time ?? nowTime());
  const [bean, setBean] = useState(existing?.bean ?? "");
  const [gear, setGear] = useState(existing?.gear ?? "");
  const [method, setMethod] = useState(existing?.method ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [imageIds, setImageIds] = useState(existing?.imageIds ?? []);

  async function addImage() {
    const image = await pickImageAsset(["手作"]);
    if (!image) return;
    actions.addImage(image);
    setImageIds((prev) => [...prev, image.id]);
  }

  function save() {
    if (!title.trim()) {
      Alert.alert("需要标题", "请给这条手作记录一个标题。");
      return;
    }
    const diary = actions.saveDiary({ ...existing, title, date, time, bean, gear, method, combo: `${gear}${gear && method ? " + " : ""}${method}`, imageIds, note });
    navigation.replace("DiaryDetail", { id: diary.id });
  }

  return (
    <Screen>
      <Header title={existing ? "编辑日记" : "新增日记"} right={<TextButton tone="primary" onPress={save}>保存</TextButton>} />
      <Field label="标题" value={title} onChangeText={setTitle} />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}><Field label="日期" value={date} onChangeText={setDate} /></View>
        <View style={{ flex: 1 }}><Field label="时间" value={time} onChangeText={setTime} /></View>
      </View>
      <Field label="豆子" value={bean} onChangeText={setBean} />
      <Field label="器具" value={gear} onChangeText={setGear} />
      <Field label="方法" value={method} onChangeText={setMethod} />
      <Section title="图片" trailing={<TextButton onPress={addImage}>添加</TextButton>}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {imageIds.map((id) => {
            const image = imageById(data, id);
            return image ? <ImageTile key={id} source={image.source} size={74} label={image.tags[0]} /> : null;
          })}
        </View>
      </Section>
      <Field label="记录" value={note} onChangeText={setNote} multiline />
    </Screen>
  );
}
