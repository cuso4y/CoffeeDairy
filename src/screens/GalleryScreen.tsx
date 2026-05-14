import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Card, Chip, EmptyState, PageHeader, Screen, SmartImage } from "../components/UI";
import { getStoredImageUri } from "../lib/imageStore";
import { useAppStore } from "../store/AppStore";
import { buildGalleryGroups } from "../store/selectors";
import { GalleryGroupMode } from "../types";
import { colors, spacing } from "../theme";

const modes: GalleryGroupMode[] = ["日期", "类型", "店铺", "商品", "器具", "标签"];

export function GalleryScreen() {
  const { state } = useAppStore();
  const [mode, setMode] = useState<GalleryGroupMode>("日期");
  const groups = useMemo(() => buildGalleryGroups(state, mode), [mode, state]);
  const entries = Object.entries(groups);

  return (
    <View style={styles.page}>
      <PageHeader title="图库（按日期分组）" />
      <Screen topInset={false}>
        <Card>
          <Text style={styles.filterTitle}>分组方式</Text>
          <View style={styles.filterRow}>
            {modes.map((item) => (
              <Chip key={item} label={item} active={item === mode} onPress={() => setMode(item)} />
            ))}
          </View>
        </Card>
        {entries.length ? entries.map(([title, items]) => (
          <View key={title} style={styles.groupBlock}>
            <Text style={styles.groupTitle}>{title}</Text>
            <View style={styles.grid}>
              {items.map((item) => (
                <View key={`${title}-${item.image.path}-${item.image.createdAt}`} style={styles.tileWrap}>
                  <SmartImage uri={getStoredImageUri(item.image.path)} style={styles.tile} icon="images-outline" />
                </View>
              ))}
            </View>
          </View>
        )) : <EmptyState title="暂无图片" description="等你添加打卡或日记图片后，这里会自动按分组整理。" />}
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  groupBlock: {
    gap: spacing.md
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  tileWrap: {
    width: "18.4%"
  },
  tile: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8
  }
});
