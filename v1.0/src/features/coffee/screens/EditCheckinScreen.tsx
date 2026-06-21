import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useState } from "react";
import { Alert, View } from "react-native";
import { Chip, Field, Header, ImageTile, Screen, Section, TextButton } from "../../../components/common/UI";
import { pickImageAsset } from "../../../services/images/imageService";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById, productsForShop } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";
import { nowTime, todayKey } from "../../../utils/date";

type Props = NativeStackScreenProps<RootStackParamList, "EditCheckin">;

export function EditCheckinScreen({ navigation, route }: Props) {
  const { data, actions } = useCoffee();
  const existing = route.params.id ? data.checkins.find((row) => row.id === route.params.id) : undefined;
  const [date, setDate] = useState(existing?.date ?? todayKey());
  const [time, setTime] = useState(existing?.time ?? nowTime());
  const [shopId, setShopId] = useState(existing?.shopId ?? data.shops[0]?.id);
  const [productIds, setProductIds] = useState(existing?.productIds ?? []);
  const [imageIds, setImageIds] = useState(existing?.imageIds ?? []);
  const [note, setNote] = useState(existing?.note ?? "");
  const products = useMemo(() => productsForShop(data, shopId), [data, shopId]);

  async function addImage() {
    const image = await pickImageAsset(["打卡"]);
    if (!image) return;
    actions.addImage(image);
    setImageIds((prev) => [...prev, image.id]);
  }

  function toggleProduct(id: string) {
    setProductIds((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  }

  function save() {
    if (!shopId) {
      Alert.alert("需要店铺", "请先选择打卡店铺。");
      return;
    }
    const checkin = actions.saveCheckin({ ...existing, date, time, shopId, productIds, imageIds, note });
    navigation.replace("CheckinDetail", { id: checkin.id });
  }

  return (
    <Screen>
      <Header title={existing ? "编辑打卡" : "新增打卡"} right={<TextButton tone="primary" onPress={save}>保存</TextButton>} />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}><Field label="日期" value={date} onChangeText={setDate} /></View>
        <View style={{ flex: 1 }}><Field label="时间" value={time} onChangeText={setTime} /></View>
      </View>
      <Section title="店铺">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {data.shops.map((shop) => <Chip key={shop.id} label={shop.name} selected={shop.id === shopId} onPress={() => { setShopId(shop.id); setProductIds([]); }} />)}
        </View>
      </Section>
      <Section title="商品">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {products.map((product) => <Chip key={product.id} label={product.name} selected={productIds.includes(product.id)} onPress={() => toggleProduct(product.id)} />)}
          <Chip label="新增商品" onPress={() => navigation.navigate("EditProduct", { shopId })} />
        </View>
      </Section>
      <Section title="图片" trailing={<TextButton onPress={addImage}>添加</TextButton>}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {imageIds.map((id) => {
            const image = imageById(data, id);
            return image ? <ImageTile key={id} source={image.source} size={74} label={image.tags[0]} /> : null;
          })}
        </View>
      </Section>
      <Field label="评价" value={note} onChangeText={setNote} multiline />
    </Screen>
  );
}
