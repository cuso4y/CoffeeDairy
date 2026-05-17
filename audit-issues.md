# CoffeeDairy 代码审计问题清单

> 项目全面审计 + 用户反馈问题汇总。`[x]` 表示已修复。

---

## ✅ 已修复

### [x] #2 图库 `buildGalleryGroups` 缺少去重
**文件**: `src/store/selectors.ts`
**修复**: 在分组 reduce 前用 `Set` 对 `image.path` 全局去重。

### [x] #3 删除图片不清理物理文件
**文件**: `src/lib/imageStore.ts` + 各 Screen
**修复**: 新增 `deleteImageFile()` + `isImageReferenced()`，集成到 CafeDetailScreens 和 HandmadeScreens 全部移除回调。

### [x] #4 Gallery 页面标题不随分组模式变化
**文件**: `src/screens/GalleryScreen.tsx`
**修复**: 硬编码 → 动态 `图库（按${mode}分组）`。

### [x] #5 Cafe 店铺列表「地区」假下拉按钮
**文件**: `src/screens/cafe/CafeScreens.tsx`
**修复**: 移除无功能 `Pressable`，改为纯文本 `View`。

### [x] #6 店铺列表三列布局窄屏折行
**文件**: `src/screens/cafe/CafeScreens.tsx`
**修复**: `width: "30.5%"` → `"30%"`。

### [x] #10 打卡详情页数据块缺标签
**文件**: `src/screens/cafe/CafeDetailScreens.tsx` — `CheckinDetailScreen`
**修复**: 重构为独立区块：打卡店铺（卡片含店名/地址/访问次数/跳转箭头）、打卡时间、打卡商品、打卡图片（预览+查看全部）、打卡评价。

### [x] #11 打卡详情页右上角去掉编辑图标
**文件**: `src/screens/cafe/CafeDetailScreens.tsx`
**修复**: 移除 `rightIcons`。

### [x] #12 打卡图片增加「查看全部」入口 + 标签编辑
**文件**: `src/screens/cafe/CafeDetailScreens.tsx` (新增 `CheckinImagesScreen`) + `src/navigation/RootNavigator.tsx`
**修复**: 新建 `CheckinImagesScreen`：大图网格（3列）、右上角 ✕ 删除、点击图片弹出标签编辑（7种标签多选）、添加图片按钮。已在 RootNavigator 注册。

### [x] #14 打卡编辑页商品栏规范化
**文件**: `src/screens/cafe/CafeDetailScreens.tsx` — `CheckinEditorScreen`
**修复**: Chip 列表 → 网格卡片（图+名+价），选中高亮（红框+背景 +accentSoft），底部「添加商品」按钮跳转 ProductEdit。

### [x] #15 日历选中日期 UI 不对齐
**文件**: `src/screens/CalendarScreen.tsx`
**修复**: 去掉 `fontWeight: "700"` 加粗 → `borderWidth: 2` 红框 + `fontWeight: "600"`，不改变格子尺寸。

---

## 🔍 无需修复

### [x] #1 Compose 弹层返回栈
`navigation.replace("CheckinEdit")` 在 RootStack 同级之间工作正常，返回栈无异常。

### [x] #8 日历已删除打卡优雅降级
`CheckinDetailScreen` 显示 `<EmptyState />`，预期行为。

---

## 📋 待定 / 未来改进

以下为已记录但未在当前批次修复的问题：

### [ ] #9 商品详情页打卡记录跳转提示
`ProductDetailScreen` 已有 `chevron-forward` 箭头，但标签规范不明确。

### [ ] #13 店铺/商品选择改为模态选择框
目前打卡编辑页用 Chip 遍历店铺，店铺多时会过长。需要新增 `PickerModal` 组件统一使用。

### [ ] #16 店铺编辑页头图更换交互
已实现点击更换，交互清晰度待验证。
