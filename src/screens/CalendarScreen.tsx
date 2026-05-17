import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, EmptyState, PageHeader, Screen } from "../components/UI";
import { formatDateTime } from "../lib/format";
import { useAppStore } from "../store/AppStore";
import { getReviewByToken, getShopByToken } from "../store/selectors";
import { colors, spacing } from "../theme";

const weekLabels = ["一", "二", "三", "四", "五", "六", "日"];

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDayTitle(key: string) {
  const [year, month, day] = key.split("-");
  return `${year}年${month}月${day}日 记录`;
}

function monthDays(anchor: Date) {
  const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  return Array.from({ length: last.getDate() }, (_, index) => new Date(anchor.getFullYear(), anchor.getMonth(), index + 1));
}

function leadingEmptyCells(anchor: Date) {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const day = first.getDay();
  return day === 0 ? 6 : day - 1;
}

export function CalendarScreen({ navigation }: any) {
  const { state } = useAppStore();
  const [month, setMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(dateKey(new Date()));
  const days = useMemo(() => monthDays(month), [month]);
  const leadingDays = useMemo(() => leadingEmptyCells(month), [month]);

  const records = [
    ...state.checkins.map((checkin) => ({
      type: "Cafe",
      date: checkin.visitedAt.slice(0, 10),
      title: getShopByToken(state, checkin.shopToken)?.name || "已删除店铺",
      time: checkin.visitedAt,
      target: ["CheckinDetail", checkin.token] as const
    })),
    ...state.diaries.map((diary) => ({
      type: "HandMade",
      date: diary.brewedAt.slice(0, 10),
      title: getReviewByToken(state, diary.beanToken)?.name || "手作日记",
      time: diary.brewedAt,
      target: ["DiaryDetail", diary.token] as const
    }))
  ];

  const dayRecords = records.filter((record) => record.date === selectedDay).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <View style={styles.page}>
      <PageHeader title="日历（月视图）" />
      <Screen topInset={false}>
        <Card>
          <View style={styles.monthHead}>
            <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
              <Ionicons name="chevron-back" size={18} color={colors.text} />
            </Pressable>
            <Text style={styles.monthTitle}>{`${month.getFullYear()}年${month.getMonth() + 1}月`}</Text>
            <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
              <Ionicons name="chevron-forward" size={18} color={colors.text} />
            </Pressable>
          </View>
          <View style={styles.weekRow}>
            {weekLabels.map((label) => (
              <Text key={label} style={styles.weekLabel}>{label}</Text>
            ))}
          </View>
          <View style={styles.grid}>
            {Array.from({ length: leadingDays }).map((_, index) => (
              <View key={`empty-${index}`} style={styles.emptyCell} />
            ))}
            {days.map((day) => {
              const key = dateKey(day);
              const dayItems = records.filter((record) => record.date === key);
              const active = selectedDay === key;
              return (
                <Pressable key={key} style={[styles.dayCell, active && styles.dayCellActive]} onPress={() => setSelectedDay(key)}>
                  <Text style={[styles.dayNumber, active && styles.dayNumberActive]}>{day.getDate()}</Text>
                  <View style={styles.markRow}>
                    {dayItems.some((item) => item.type === "Cafe") ? <View style={[styles.markDot, { backgroundColor: colors.accent }]} /> : null}
                    {dayItems.some((item) => item.type === "HandMade") ? <View style={[styles.markDot, { backgroundColor: colors.handmade }]} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card>
          <Text style={styles.detailHeading}>{formatDayTitle(selectedDay)}</Text>
          {dayRecords.length ? dayRecords.map((record) => (
            <Pressable
              key={`${record.type}-${record.time}`}
              style={styles.recordRow}
              onPress={() => navigation.navigate(record.target[0], { token: record.target[1] })}
            >
              <Text style={styles.recordTime}>{record.time.slice(11, 16)}</Text>
              <View style={styles.recordBody}>
                <Text style={styles.recordTitle}>{record.title}</Text>
                <Text style={[styles.recordType, record.type === "Cafe" ? styles.cafeText : styles.handmadeText]}>{record.type}</Text>
              </View>
            </Pressable>
          )) : <EmptyState title="暂无记录" description="选中的日期暂时没有打卡或手作日记。" />}
        </Card>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background
  },
  monthHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  weekLabel: {
    width: "13.5%",
    textAlign: "center",
    fontSize: 12,
    color: colors.muted
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 8
  },
  emptyCell: {
    width: "13.5%",
    aspectRatio: 1
  },
  dayCell: {
    width: "13.5%",
    aspectRatio: 1,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6
  },
  dayCellActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft
  },
  dayNumber: {
    fontSize: 15,
    color: colors.text
  },
  dayNumberActive: {
    color: colors.accent,
    fontWeight: "600"
  },
  markRow: {
    flexDirection: "row",
    gap: 4
  },
  markDot: {
    width: 4,
    height: 4,
    borderRadius: 2
  },
  detailHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text
  },
  recordRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
    minHeight: 36
  },
  recordTime: {
    width: 40,
    fontSize: 13,
    color: colors.text
  },
  recordBody: {
    flex: 1,
    gap: 4
  },
  recordTitle: {
    fontSize: 14,
    color: colors.text
  },
  recordType: {
    fontSize: 12
  },
  cafeText: {
    color: colors.accent
  },
  handmadeText: {
    color: colors.handmade
  }
});
