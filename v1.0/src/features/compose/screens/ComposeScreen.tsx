import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Header, Screen, TextButton } from "../../../components/common/UI";
import { RootStackParamList } from "../../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Compose">;

export function ComposeScreen({ navigation }: Props) {
  return (
    <Screen>
      <Header title="新增记录" subtitle="选择这次要记录的内容" />
      <TextButton tone="primary" onPress={() => navigation.replace("EditCheckin", {})}>店铺打卡</TextButton>
      <TextButton tone="primary" onPress={() => navigation.replace("EditDiary", {})}>手作日记</TextButton>
      <TextButton onPress={() => navigation.replace("EditReview", {})}>评测</TextButton>
      <TextButton onPress={() => navigation.replace("EditShop", {})}>店铺</TextButton>
    </Screen>
  );
}
