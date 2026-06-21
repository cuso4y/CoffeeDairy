import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, EmptyState, Label, PageHeader, Screen, SelectField, SmartImage } from "../components/UI";
import { getStoredImageUri } from "../lib/imageStore";
import { useAppStore } from "../store/AppStore";
import { buildGalleryGroups } from "../store/selectors";
import { GalleryGroupMode } from "../types";
import { colors, spacing } from "../theme";

const modes: GalleryGroupMode[] = ["日期", "类型", "店铺", "商品", "器具", "标签"];

export function GalleryScreen() {
  const { state } = useAppStore();
  const [mode, setMode] = useState<GalleryGroupMode>("日期");
  const [sortOrder, setSortOrder] = useState<"最新优先" | "最早优先">("最新优先");
  const groups = useMemo(() => {
    const built = buildGalleryGroups(state, mode);
    return Object.fromEntries(
      Object.entries(built).map(([key, items]) => [
        key,
        [...items].sort((a, b) => (
          sortOrder === "最新优先"
            ? b.image.createdAt.localeCompare(a.image.createdAt)
            : a.image.createdAt.localeCompare(b.image.createdAt)
        ))
      ])
    );
  }, [mode, sortOrder, state]);
  const entries = Object.entries(groups);

  return (
    <View style={styles.page}>
      <PageHeader title={`图库（按${mode}分组）`} />
      <Screen topInset={false}>
        <Card>
          <Label>分组方式</Label>
          <SelectField value={mode} options={modes.map((item) => ({ label: item, value: item }))} onChange={setMode} />
          <Label>排序方式</Label>
          <SelectField
            value={sortOrder}
            options={[
              { label: "最新优先", value: "最新优先" },
              { label: "最早优先", value: "最早优先" }
            ]}
            onChange={setSortOrder}
          />
        </Card>
        {entries.length ? entries.map(([title, items]) => (
          <View key={title} style={styles.groupBlock}>
            <Text style={styles.groupTitle}>{title}</Text>
            <View style={styles.grid}>
              {items.map((item) => (
                <Pressable key={`${title}-${item.image.path}-${item.image.createdAt}`} style={styles.tileWrap}>
                  <SmartImage uri={getStoredImageUri(item.image.path)} style={styles.tile} icon="images-outline" />
                  {item.image.tags.length ? <Text numberOfLines={1} style={styles.tagBadge}>{item.image.tags[0]}</Text> : null}
                </Pressable>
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
    width: "18.4%",
    position: "relative"
  },
  tile: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8
  },
  tagBadge: {
    position: "absolute",
    right: 4,
    top: 4,
    maxWidth: "80%",
    overflow: "hidden",
    borderRadius: 999,
    paddingHorizontal: 5,
    paddingVertical: 2,
    backgroundColor: "rgba(31, 27, 22, 0.72)",
    color: "white",
    fontSize: 9,
    fontWeight: "700"
  }
});
