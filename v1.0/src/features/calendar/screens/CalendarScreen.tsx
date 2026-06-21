import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, Screen } from "../../../components/common/UI";
import { useCoffee } from "../../../store/CoffeeStore";
import { checkinsForDate, diariesForDate } from "../../../store/selectors";
import { RootStackParamList } from "../../../types/navigation";
import { addMonths, dateLabel, daysInMonth, formatMonthLabel, leadingWeekday, todayKey } from "../../../utils/date";
import { ui } from "../../../theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function CalendarScreen() {
  const navigation = useNavigation<Navigation>();
  const { data } = useCoffee();
  const initialDate = latestRecordDate(data) ?? todayKey();
  const [month, setMonth] = useState(initialDate.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const checkins = checkinsForDate(data, selectedDate);
  const diaries = diariesForDate(data, selectedDate);

  const coffeeDates = useMemo(() => new Set(data.checkins.map((row) => row.date)), [data.checkins]);
  const handmadeDates = useMemo(() => new Set(data.diaries.map((row) => row.date)), [data.diaries]);
  const leadingEmpty = leadingWeekday(month);
  const cells = [
    ...Array.from({ length: leadingEmpty }, () => null),
    ...Array.from({ length: daysInMonth(month) }, (_, index) => index + 1)
  ];

  return (
    <Screen>
      <View style={styles.calendarTopBar}>
        <Pressable style={styles.calendarArrow} onPress={() => changeMonth(-1)}>
          <Ionicons name="chevron-back" size={24} color={ui.colors.text} />
        </Pressable>
        <Text style={styles.calendarMonthTitle}>{formatMonthLabel(month)}</Text>
        <Pressable style={styles.calendarArrow} onPress={() => changeMonth(1)}>
          <Ionicons name="chevron-forward" size={24} color={ui.colors.text} />
        </Pressable>
      </View>

      <Card style={styles.calendarCard}>
        <View style={styles.weekRow}>
          {["日", "一", "二", "三", "四", "五", "六"].map((day) => (
            <View key={day} style={styles.weekCell}>
              <Text style={styles.weekLabel}>{day}</Text>
            </View>
          ))}
        </View>
        <View style={styles.calendarMatrix}>
          {cells.map((day, index) => {
            const date = day ? `${month}-${String(day).padStart(2, "0")}` : "";
            const selected = date === selectedDate;
            const showCoffee = Boolean(day && coffeeDates.has(date));
            const showHandmade = Boolean(day && handmadeDates.has(date));
            return (
              <Pressable key={`${day ?? "empty"}-${index}`} disabled={!day} onPress={() => date && setSelectedDate(date)} style={[styles.calendarCell, selected && styles.calendarCellSelected]}>
                {!day ? null : (
                  <>
                    <View style={[styles.calendarDayWrap, selected && styles.calendarDayWrapSelected]}>
                      <Text style={[styles.calendarDayNumber, selected && styles.calendarDaySelected]}>{day}</Text>
                    </View>
                    <View style={styles.calendarMarks}>
                      {showCoffee ? <Ionicons name="cafe-outline" size={10} color={ui.colors.coffee} /> : null}
                      {showHandmade ? <Ionicons name="flask-outline" size={10} color={ui.colors.coffee} /> : null}
                      {!showCoffee && !showHandmade ? <View style={styles.emptyMark} /> : null}
                    </View>
                  </>
                )}
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card style={styles.calendarAgendaCard}>
        <Text style={styles.calendarAgendaTitle}>{dateLabel(selectedDate)}</Text>
        {!checkins.length && !diaries.length ? <Text style={styles.helperText}>当日无记录</Text> : null}
        {checkins.map((checkin, index) => {
          const shop = data.shops.find((row) => row.id === checkin.shopId);
          const showDivider = index < checkins.length - 1 || diaries.length > 0;
          return (
            <View key={checkin.id}>
              <Pressable onPress={() => navigation.navigate("CheckinDetail", { id: checkin.id })} style={styles.calendarAgendaRow}>
                <View style={styles.calendarAgendaIcon}>
                  <Ionicons name="cafe-outline" size={28} color={ui.colors.coffee} />
                </View>
                <View style={styles.calendarAgendaText}>
                  <Text style={styles.calendarAgendaMain} numberOfLines={1}>{shop?.name ?? (checkin.shopSnapshotName || "已删除店铺")}</Text>
                  <Text style={styles.calendarAgendaSub}>{checkin.time}</Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color={ui.colors.subtext} />
              </Pressable>
              {showDivider ? <View style={styles.calendarAgendaDivider} /> : null}
            </View>
          );
        })}
        {diaries.map((diary, index) => (
          <View key={diary.id}>
            <Pressable onPress={() => navigation.navigate("DiaryDetail", { id: diary.id })} style={styles.calendarAgendaRow}>
              <View style={styles.calendarAgendaIcon}>
                <Ionicons name="flask-outline" size={26} color={ui.colors.coffee} />
              </View>
              <View style={styles.calendarAgendaText}>
                <Text style={styles.calendarAgendaMain} numberOfLines={1}>{`手冲日记 - ${diary.bean || diary.title}`}</Text>
                <Text style={styles.calendarAgendaSub}>{diary.time}</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={ui.colors.subtext} />
            </Pressable>
            {index !== diaries.length - 1 ? <View style={styles.calendarAgendaDivider} /> : null}
          </View>
        ))}
      </Card>
    </Screen>
  );

  function changeMonth(amount: number) {
    const nextMonth = addMonths(month, amount);
    setMonth(nextMonth);
    setSelectedDate(`${nextMonth}-01`);
  }
}

function latestRecordDate(data: ReturnType<typeof useCoffee>["data"]) {
  const dates = [...data.checkins.map((row) => row.date), ...data.diaries.map((row) => row.date)].filter(Boolean).sort();
  return dates.at(-1);
}

const styles = StyleSheet.create({
  calendarTopBar: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4
  },
  calendarArrow: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  calendarMonthTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: ui.colors.text
  },
  calendarCard: {
    gap: 12
  },
  weekRow: {
    flexDirection: "row",
    gap: 2
  },
  weekCell: {
    width: "12.9%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4
  },
  weekLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: ui.colors.subtext
  },
  calendarMatrix: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 2,
    justifyContent: "flex-start"
  },
  calendarCell: {
    width: "12.9%",
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: ui.colors.border,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center"
  },
  calendarCellSelected: {
    backgroundColor: ui.colors.soft,
    borderColor: ui.colors.coffee
  },
  calendarDayWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center"
  },
  calendarDayWrapSelected: {
    backgroundColor: ui.colors.red
  },
  calendarDayNumber: {
    fontSize: 14,
    fontWeight: "500",
    color: ui.colors.text
  },
  calendarDaySelected: {
    color: "#fff",
    fontWeight: "600"
  },
  calendarMarks: {
    height: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3
  },
  emptyMark: {
    width: 10
  },
  calendarAgendaCard: {
    gap: 0
  },
  calendarAgendaTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: ui.colors.text,
    marginBottom: 14
  },
  calendarAgendaRow: {
    minHeight: 72,
    flexDirection: "row",
    gap: 14,
    alignItems: "center"
  },
  calendarAgendaIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: ui.colors.soft,
    alignItems: "center",
    justifyContent: "center"
  },
  calendarAgendaText: {
    flex: 1,
    gap: 4
  },
  calendarAgendaMain: {
    fontSize: 15,
    fontWeight: "500",
    color: ui.colors.text
  },
  calendarAgendaSub: {
    fontSize: 12,
    color: ui.colors.subtext
  },
  calendarAgendaDivider: {
    height: 1,
    backgroundColor: ui.colors.border
  },
  helperText: {
    fontSize: ui.typography.helper,
    color: ui.colors.subtext
  }
});
