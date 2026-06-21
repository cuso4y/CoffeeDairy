import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { EntityRow, Header, IconButton, Screen, Section, textStyles } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { checkinsForDate, diariesForDate, imageById } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";
import { addMonths, dateLabel, daysInMonth, formatMonthLabel, leadingWeekday, todayKey } from "../../../utils/date";
import { ui } from "../../../theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function CalendarScreen() {
  const navigation = useNavigation<Navigation>();
  const { data } = useCoffee();
  const [month, setMonth] = useState(todayKey().slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const checkins = checkinsForDate(data, selectedDate);
  const diaries = diariesForDate(data, selectedDate);

  const marked = useMemo(() => new Set([...data.checkins.map((row) => row.date), ...data.diaries.map((row) => row.date)]), [data.checkins, data.diaries]);
  const cells = Array.from({ length: leadingWeekday(month) + daysInMonth(month) }, (_, index) => {
    const day = index - leadingWeekday(month) + 1;
    return day > 0 ? `${month}-${String(day).padStart(2, "0")}` : "";
  });

  return (
    <Screen>
      <Header title="日历" subtitle="用日期回看探店和手作轨迹" />
      <View style={styles.monthBar}>
        <IconButton icon="chevron-back" onPress={() => setMonth(addMonths(month, -1))} />
        <Text style={styles.monthTitle}>{formatMonthLabel(month)}</Text>
        <IconButton icon="chevron-forward" onPress={() => setMonth(addMonths(month, 1))} />
      </View>
      <View style={styles.weekRow}>
        {["日", "一", "二", "三", "四", "五", "六"].map((day) => <Text key={day} style={styles.weekLabel}>{day}</Text>)}
      </View>
      <View style={styles.grid}>
        {cells.map((date, index) => {
          const selected = date === selectedDate;
          return (
            <Pressable key={`${date}-${index}`} disabled={!date} onPress={() => setSelectedDate(date)} style={[styles.dayCell, selected && styles.daySelected]}>
              <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{date ? Number(date.slice(-2)) : ""}</Text>
              {date && marked.has(date) ? <View style={[styles.dot, selected && styles.dotSelected]} /> : null}
            </Pressable>
          );
        })}
      </View>
      <Section title={dateLabel(selectedDate)}>
        {checkins.map((checkin) => {
          const shop = data.shops.find((row) => row.id === checkin.shopId);
          return <EntityRow key={checkin.id} title={shop?.name ?? "已删除店铺"} subtitle={checkin.note} source={imageById(data, shop?.coverImageId)?.source} onPress={() => navigation.navigate("CheckinDetail", { id: checkin.id })} />;
        })}
        {diaries.map((diary) => (
          <EntityRow key={diary.id} title={diary.title} subtitle={diary.combo} source={imageById(data, diary.imageIds[0])?.source} onPress={() => navigation.navigate("DiaryDetail", { id: diary.id })} />
        ))}
        {!checkins.length && !diaries.length ? <Text style={textStyles.subtitle}>这一天还没有记录。</Text> : null}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  monthBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  monthTitle: { fontSize: 20, fontWeight: "800", color: ui.colors.text },
  weekRow: { flexDirection: "row" },
  weekLabel: { width: "14.28%", textAlign: "center", color: ui.colors.subtext, fontSize: 12, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 0, borderRadius: ui.radius.lg, overflow: "hidden", borderWidth: 1, borderColor: ui.colors.border },
  dayCell: { width: "14.28%", aspectRatio: 1, alignItems: "center", justifyContent: "center", backgroundColor: ui.colors.card, borderWidth: 0.5, borderColor: ui.colors.border, gap: 4 },
  daySelected: { backgroundColor: ui.colors.coffee },
  dayText: { color: ui.colors.text, fontWeight: "700" },
  dayTextSelected: { color: "#fff" },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: ui.colors.red },
  dotSelected: { backgroundColor: "#fff" }
});
