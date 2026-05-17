# CoffeeDairy 问题审计清单

> 统一格式说明：`[x]` 表示已经修复并确认；`[ ]` 表示等待确认或仍需处理。用户反馈的问题会逐条确认，确认后再勾选。

---

## 已确认修复 / 架构记录

> A-001 至 A-006 来自此前 `RootNavigator + src/screens/*` 版本的审计记录。该版本现已归档到 `archive/root-navigator-version/`，后续产品修复以 `src/prototype/*` 为准。

### [x] A-001 Compose 弹层返回栈
- 来源：代码审计
- 问题：担心 `navigation.replace("CheckinEdit")` 造成返回栈异常。
- 涉及文件：`src/screens/ComposeScreen.tsx`
- 当前状态：无需修复。
- 备注：RootStack 同级跳转行为正常。

### [x] A-002 图库分组缺少去重
- 来源：代码审计
- 问题：`buildGalleryGroups` 可能重复显示同一张图片。
- 涉及文件：`src/store/selectors.ts`
- 当前状态：已修复。
- 备注：分组前按 `image.path` 全局去重。

### [x] A-003 删除图片不清理物理文件
- 来源：代码审计
- 问题：删除引用后没有清理本地文件。
- 涉及文件：`src/lib/imageStore.ts`、`src/screens/cafe/CafeDetailScreens.tsx`、`src/screens/handmade/HandmadeScreens.tsx`
- 当前状态：已修复。
- 备注：新增 `deleteImageFile()` 和 `isImageReferenced()`，删除回调会在无引用时尝试清理文件。

### [x] A-004 Gallery 页面标题不随分组变化
- 来源：代码审计
- 问题：图库标题硬编码，不能反映当前分组方式。
- 涉及文件：`src/screens/GalleryScreen.tsx`
- 当前状态：已修复。
- 备注：标题改为 `图库（按${mode}分组）`。

### [x] A-005 店铺列表三列布局窄屏折行
- 来源：代码审计
- 问题：店铺卡片宽度偏大，窄屏容易换行错位。
- 涉及文件：`src/screens/cafe/CafeScreens.tsx`
- 当前状态：已修复。
- 备注：卡片宽度调整为 `30%`。

### [x] A-006 已删除打卡的日历降级显示
- 来源：代码审计
- 问题：担心日历跳转到已删除打卡时报错。
- 涉及文件：`src/screens/CalendarScreen.tsx`、`src/screens/cafe/CafeDetailScreens.tsx`
- 当前状态：无需修复。
- 备注：详情页会显示 `EmptyState`。

### [x] A-007 旧原型路由与正式导航并存
- 来源：用户排查
- 问题：仓库同时存在 `RootNavigator` 新实现和用户原始 `CoffeeAppPrototype` 实现，容易让打卡详情页出现两套实现混用。
- 涉及文件：`App.tsx`、`src/prototype/*`、`archive/root-navigator-version/*`
- 当前状态：已切回用户原始版本并隔离新实现。
- 备注：当前 active app 为 `App.tsx -> src/prototype/CoffeeAppPrototype.tsx`；新 `RootNavigator + src/screens/*` 版本已移动到 `archive/root-navigator-version/` 并从 TypeScript 检查中排除。后续修复以旧版本为准。

---

## 用户反馈问题：逐条确认

### [ ] U-001 打卡详情页信息结构
- 来源：用户反馈 1
- 问题：打卡详情页需要明确展示打卡店铺、打卡时间、打卡商品、打卡图片、打卡评价；去掉无用链接图标；打卡图片需要“查看全部”入口。
- 涉及文件：`src/prototype/CoffeeAppPrototype.tsx`
- 当前状态：已在旧版本中修复，待用户确认。
- 备注：旧版本打卡详情页已改为打卡店铺、打卡时间、打卡商品、打卡图片、打卡评价分块；右上角已去掉无用链接图标；打卡图片增加“查看全部”并进入 `checkin-images` 页面。

### [ ] U-002 打卡编辑页选择和图片管理
- 来源：用户反馈 2
- 问题：店铺和商品应为选择框；图片添加来自本地相册；图片添加/删除移到查看全部页；图片删除应点右上角小叉；点击图片编辑标签；商品栏需更合乎逻辑地添加/删除。
- 涉及文件：`src/prototype/CoffeeAppPrototype.tsx`、`src/prototype/components.tsx`
- 当前状态：待用户确认。
- 备注：当前代码已新增 `SelectField`，打卡编辑页使用店铺/商品选择框；打卡图片页负责添加、删除和标签编辑。

### [ ] U-003 店铺页面筛选框
- 来源：用户反馈 3
- 问题：店铺页面顶部筛选框应点击后进行选择，而不是假筛选或直接平铺。
- 涉及文件：`src/prototype/CoffeeAppPrototype.tsx`、`src/prototype/components.tsx`
- 当前状态：待用户确认。
- 备注：当前代码已将地区和排序改为 `SelectField`。

### [ ] U-004 店铺详情页评价、打卡跳转提示、商品栏管理
- 来源：用户反馈 4
- 问题：店铺详情页需要显示评价；打卡记录需要明确可跳转提示；商品栏添加和删除需要和打卡侧保持一致。
- 涉及文件：`src/prototype/CoffeeAppPrototype.tsx`
- 当前状态：待用户确认。
- 备注：当前代码显示“用户评价”，打卡记录保留箭头提示，店铺商品卡支持添加和删除。

### [ ] U-005 店铺编辑页图片选择和图片管理页
- 来源：用户反馈 5
- 问题：店铺大图应从本地图片选择；图片查看全部页面应采用与打卡图片一致的添加/删除方式。
- 涉及文件：`src/prototype/CoffeeAppPrototype.tsx`
- 当前状态：待用户确认。
- 备注：当前代码支持本地选择店铺大图，并新增 `CafeImagesScreen` 管理店铺图片。

### [ ] U-006 商品详情页标签规范和打卡跳转提示
- 来源：用户反馈 6
- 问题：商品标签需要统一规范并可编辑；商品详情页打卡记录需要明确可跳转提示。
- 涉及文件：`src/prototype/CoffeeAppPrototype.tsx`、`src/prototype/mockData.ts`
- 当前状态：待用户确认。
- 备注：当前代码新增 `ProductTag`，商品编辑页可维护标签，商品详情页显示标签并保留打卡记录跳转箭头。

### [ ] U-007 日历选中日期 UI 对齐
- 来源：用户反馈 7
- 问题：点击日期后不应改变格子高度，只应增加选中框。
- 涉及文件：`src/prototype/CoffeeAppPrototype.tsx`
- 当前状态：待用户确认。
- 备注：当前代码为普通日期预留透明边框，选中时只改变边框颜色和背景。

### [ ] U-008 全局选择/图片/分组交互统一
- 来源：用户反馈 8
- 问题：选择图片、图片添加删除、选择店铺、选择商品、分组等交互需要统一为选择框或明确的管理页，而不是循环遍历或平铺。
- 涉及文件：`src/prototype/CoffeeAppPrototype.tsx`、`src/prototype/components.tsx`
- 当前状态：待用户确认。
- 备注：当前代码新增通用 `SelectField`，并接入店铺筛选、图库分组/排序、商品所属店铺、打卡店铺和打卡商品选择。
