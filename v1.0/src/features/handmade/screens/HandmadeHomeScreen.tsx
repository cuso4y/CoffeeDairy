import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { Chip, EmptyState, EntityRow, Header, Screen, Section, TextButton } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { imageById, reviewCategories } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function HandmadeHomeScreen() {
  const navigation = useNavigation<Navigation>();
  const { data } = useCoffee();
  const [tab, setTab] = useState<"reviews" | "diaries">("reviews");
  const categories = useMemo(() => reviewCategories(data), [data]);

  return (
    <Screen>
      <Header
        title="手作"
        subtitle="把器具、豆子、萃取和日记放进同一个脉络"
        right={<TextButton onPress={() => navigation.navigate(tab === "reviews" ? "EditReview" : "EditDiary", {})}>新增</TextButton>}
      />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Chip label="评测" selected={tab === "reviews"} onPress={() => setTab("reviews")} />
        <Chip label="日记" selected={tab === "diaries"} onPress={() => setTab("diaries")} />
      </View>

      {tab === "reviews" ? (
        <>
          <Section title="分类">
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {categories.length ? categories.map((item) => <Chip key={item.label} label={`${item.label} ${item.count}`} />) : <EmptyState icon="pricetags-outline" title="还没有分类" body="新增评测后会自动生成分类。" />}
            </View>
          </Section>
          <Section title="评测列表">
            {data.reviews.length ? data.reviews.map((review) => (
              <EntityRow
                key={review.id}
                title={review.name}
                subtitle={`${review.category} · ${review.price}`}
                source={imageById(data, review.coverImageId)?.source}
                onPress={() => navigation.navigate("ReviewDetail", { id: review.id })}
              />
            )) : <EmptyState icon="flask-outline" title="还没有评测" body="记录器具、豆子或配件的使用感受。" />}
          </Section>
        </>
      ) : (
        <Section title="日记列表">
          {data.diaries.length ? data.diaries.map((diary) => (
            <EntityRow
              key={diary.id}
              title={diary.title}
              subtitle={`${diary.date} · ${diary.combo}`}
              source={imageById(data, diary.imageIds[0])?.source}
              onPress={() => navigation.navigate("DiaryDetail", { id: diary.id })}
            />
          )) : <EmptyState icon="book-outline" title="还没有手作日记" body="新增一次萃取记录后会显示在这里。" />}
        </Section>
      )}
    </Screen>
  );
}
