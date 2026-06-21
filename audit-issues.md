# CoffeeDairy 问题审计清单

> 统一格式说明：`[x]` 表示已经修复并确认；`[ ]` 表示等待确认或仍需处理。用户反馈的问题会逐条确认，确认后再勾选。
> 版本号规则：每个改动标记为 `{条目}-v{序号}`，如 `U-003-v1`、`U-003-v2`，记录在对应条目的备注中。
> git规则：每次改动完进行git add和commit
---

## 已确认修复 / 架构记录

> A-001 至 A-006 来自此前 `RootNavigator + src/screens/*` 版本的审计记录。该版本现已归档到 `v0.1/archive/root-navigator-version/`，后续产品修复以 `v0.1/src/prototype/*` 为准。

### [x] A-001 Compose 弹层返回栈
- 来源：代码审计
- 问题：担心 `navigation.replace("CheckinEdit")` 造成返回栈异常。
- 涉及文件：`v0.1/src/screens/ComposeScreen.tsx`
- 当前状态：无需修复。
- 备注：RootStack 同级跳转行为正常。

### [x] A-002 图库分组缺少去重
- 来源：代码审计
- 问题：`buildGalleryGroups` 可能重复显示同一张图片。
- 涉及文件：`v0.1/src/store/selectors.ts`
- 当前状态：已修复。
- 备注：分组前按 `image.path` 全局去重。

### [x] A-003 删除图片不清理物理文件
- 来源：代码审计
- 问题：删除引用后没有清理本地文件。
- 涉及文件：`v0.1/src/lib/imageStore.ts`、`v0.1/src/screens/cafe/CafeDetailScreens.tsx`、`v0.1/src/screens/handmade/HandmadeScreens.tsx`
- 当前状态：已修复。
- 备注：新增 `deleteImageFile()` 和 `isImageReferenced()`，删除回调会在无引用时尝试清理文件。

### [x] A-004 Gallery 页面标题不随分组变化
- 来源：代码审计
- 问题：图库标题硬编码，不能反映当前分组方式。
- 涉及文件：`v0.1/src/screens/GalleryScreen.tsx`
- 当前状态：已修复。
- 备注：标题改为 `图库（按${mode}分组）`。

### [x] A-005 店铺列表三列布局窄屏折行
- 来源：代码审计
- 问题：店铺卡片宽度偏大，窄屏容易换行错位。
- 涉及文件：`v0.1/src/screens/cafe/CafeScreens.tsx`
- 当前状态：已修复。
- 备注：卡片宽度调整为 `30%`。

### [x] A-006 已删除打卡的日历降级显示
- 来源：代码审计
- 问题：担心日历跳转到已删除打卡时报错。
- 涉及文件：`v0.1/src/screens/CalendarScreen.tsx`、`v0.1/src/screens/cafe/CafeDetailScreens.tsx`
- 当前状态：无需修复。
- 备注：详情页会显示 `EmptyState`。

### [x] A-007 旧原型路由与正式导航并存
- 来源：用户排查
- 问题：仓库同时存在 `RootNavigator` 新实现和用户原始 `CoffeeAppPrototype` 实现，容易让打卡详情页出现两套实现混用。
- 涉及文件：`v0.1/App.tsx`、`v0.1/src/prototype/*`、`v0.1/archive/root-navigator-version/*`
- 当前状态：已切回用户原始版本并隔离新实现。
- 备注：当前 active app 为 `v0.1/App.tsx -> v0.1/src/prototype/CoffeeAppPrototype.tsx`；新 `RootNavigator + src/screens/*` 版本已移动到 `v0.1/archive/root-navigator-version/` 并从 TypeScript 检查中排除。后续修复以旧版本为准。

---

## 用户反馈问题：逐条确认

### [ ] U-001 打卡详情页信息结构
- 来源：用户反馈 1
- 问题：打卡详情页需要明确展示打卡店铺、打卡时间、打卡商品、打卡图片、打卡评价；去掉无用链接图标；打卡图片需要“查看全部”入口。
- 涉及文件：`v0.1/src/prototype/CoffeeAppPrototype.tsx`
- 当前状态：已在旧版本中修复，待用户确认。
- 备注：旧版本打卡详情页已改为打卡店铺、打卡时间、打卡商品、打卡图片、打卡评价分块；右上角已去掉无用链接图标；打卡图片增加“查看全部”并进入 `checkin-images` 页面。

### [x] U-002 打卡编辑页选择和图片管理
- 来源：用户反馈 2
- 问题：店铺和商品应为选择框；图片添加来自本地相册；图片添加/删除移到查看全部页；图片删除应点右上角小叉；点击图片编辑标签；商品栏需更合乎逻辑地添加/删除。
- 涉及文件：`v0.1/src/prototype/CoffeeAppPrototype.tsx`、`v0.1/src/prototype/components.tsx`
- 当前状态：✅ 已完成。
- 备注：店铺弹窗选择、商品网格卡片+从已有选择+新建、图片✕删除+弹层标签编辑（含添加/删除标签管理）。

### [x] U-003 店铺页面筛选框
- 来源：用户反馈 3
- 问题：店铺页面顶部筛选框应点击后进行选择，而不是假筛选或直接平铺。
- 涉及文件：`v0.1/src/prototype/CoffeeAppPrototype.tsx`、`v0.1/src/prototype/components.tsx`
- 当前状态：✅ 已确认。
- 版本：
  - `U-003-v1`：地区筛选+排序改为弹窗选择，地区为级联选择（省份→城市→区域）
  - `U-003-v2`：级联选择返回键改为单个 chevron-back 箭头
- 备注：当前代码已将地区和排序改为弹窗选择，地区为级联选择。

### [x] U-004 店铺详情页评价、打卡跳转提示
- 来源：用户反馈 4
- 问题：店铺详情页需要显示评价；打卡记录需要明确可跳转提示。
- 涉及文件：`v0.1/src/prototype/CoffeeAppPrototype.tsx`
- 当前状态：✅ 已确认。
- 版本：`U-004-v1`：新增用户评价区块，打卡记录加 chevron-forward 箭头

### [x] U-005 店铺编辑页图片选择
- 来源：用户反馈 5
- 问题：店铺大图应从本地图片选择。
- 涉及文件：`v0.1/src/prototype/CoffeeAppPrototype.tsx`
- 当前状态：✅ 已确认。
- 版本：`U-005-v1`：接入 expo-image-picker，点击大图从相册选择

### [x] U-006 商品详情页标签规范和打卡跳转提示
- 来源：用户反馈 6
- 问题：商品标签需要统一规范并可编辑；商品详情页打卡记录需要明确可跳转提示。
- 涉及文件：`v0.1/src/prototype/CoffeeAppPrototype.tsx`、`v0.1/src/prototype/mockData.ts`
- 当前状态：✅ 已确认。
- 版本：`U-006-v1`：商品标签动态显示+编辑页可管理，打卡记录加 chevron-forward 箭头

### [x] U-007 日历选中日期 UI 对齐
- 来源：用户反馈 7
- 问题：点击日期后不应改变格子高度，只应增加选中框。
- 涉及文件：`v0.1/src/prototype/CoffeeAppPrototype.tsx`
- 当前状态：✅ 已确认修复。
- 备注：独立圆角边框正方形格子（13%宽 + aspectRatio:1 + gap:2），选中红色圆形徽标，打卡/手作用 cafe/flask 小图标区分，固定高度标记区保证行高一致。

### [ ] U-008 全局选择/图片/分组交互统一
- 来源：用户反馈 8
- 问题：选择图片、图片添加删除、选择店铺、选择商品、分组等交互需要统一为选择框或明确的管理页，而不是循环遍历或平铺。
- 涉及文件：`v0.1/src/prototype/CoffeeAppPrototype.tsx`、`v0.1/src/prototype/components.tsx`
- 当前状态：待用户确认。
- 备注：当前代码新增通用 `SelectField`，并接入店铺筛选、图库分组/排序、商品所属店铺、打卡店铺和打卡商品选择。

---

## UI/UX 专业审查（ui-ux-pro-max）

> 来自 `ui-ux-pro-max` skill 的自动审查。`[x]` 表示已修复确认，`[ ]` 待处理。

### [ ] UX-001 日历翻页箭头触摸区域过小
- **问题**：`calendarArrow` 宽高 36pt，低于 iOS 44pt 最小触摸目标标准。
- **文件**：`CoffeeAppPrototype.tsx` L2085-2087
- **优先级**：高 · **难度**：简单

### [ ] UX-002 可点击标签 Chip 触摸区域太小
- **问题**：`selectionChip`（24pt）、`softPill`（28pt）、`optionBar`（36pt）等 Pressable 元素触控区域 < 44pt。
- **文件**：`CoffeeAppPrototype.tsx` L1936-1942 等
- **优先级**：高 · **难度**：简单

### [ ] UX-003 记录行高不足
- **问题**：`recordRow` 的 `minHeight: 34pt` < 44pt。
- **文件**：`CoffeeAppPrototype.tsx` L1992
- **优先级**：高 · **难度**：简单

### [ ] UX-004 底部导航按钮缺少最小高度
- **问题**：`navItem` 未设置 `minHeight`，触摸区域可能不足 44pt。
- **文件**：`components.tsx` L336-340
- **优先级**：高 · **难度**：简单

### [ ] UX-005 列表页缺少空状态提示
- **问题**：店铺列表、打卡时间线、日记列表、评测列表、图库等在数据为空时不显示任何友好提示，界面空白。
- **文件**：`CoffeeAppPrototype.tsx` 多处
- **优先级**：高 · **难度**：简单

### [ ] UX-006 缺少加载指示器
- **问题**：`isHydrated` 为 false 时显示白屏，用户看不到加载状态。
- **文件**：`CoffeeAppPrototype.tsx` L85-87
- **优先级**：高 · **难度**：简单

### [ ] UX-007 间距使用硬编码值而非主题体系
- **问题**：多处 `gap`/`padding` 使用硬编码数字（10、8、14、5 等），未引用 `ui.spacing`。
- **文件**：`CoffeeAppPrototype.tsx` 多处
- **优先级**：中 · **难度**：中等

### [ ] UX-008 同类元素圆角不统一
- **问题**：卡片类圆角混用 16/18/14/12，输入框 10/12，无统一标准。
- **文件**：`CoffeeAppPrototype.tsx`、`theme.ts`
- **优先级**：中 · **难度**：中等

### [ ] UX-009 硬编码颜色破坏主题化
- **问题**：约 15 处使用非主题色（`#f7f1ea`、`#efe6dc`、`#e14b43` 等），无法统一换肤。
- **文件**：`CoffeeAppPrototype.tsx`、`theme.ts`
- **优先级**：中 · **难度**：中等

### [ ] UX-010 标题字号层级混乱
- **问题**：5 种不同字号（18/19/16/15/14）用于标题，缺少统一层级系统。
- **文件**：`CoffeeAppPrototype.tsx`、`theme.ts`
- **优先级**：中 · **难度**：中等

### [ ] UX-011 部分卡片缺少阴影
- **问题**：`checkinShopCard` 等卡片样式手动拼凑，没有统一样阴影。
- **文件**：`CoffeeAppPrototype.tsx` L1909
- **优先级**：低 · **难度**：简单

---

## 代码审查问题（code-review skill）

> 来自 `code-review` skill 的自动审查。编号 CR-NNN。`[x]` 表示已修复确认，`[ ]` 待处理。

### [x] CR-001 级联筛选只过滤最终区级，缺少"全城"选项
- **来源**：code-review
- **问题**：省→市→区级联 UI 看起来很好，但 `filteredShops` 只用 `s.area === areaFilter` 做最终区级过滤。选了"上海"后弹窗立即跳到区级选择，没有"全城"选项。用户无法查看某城市下所有区域的结果。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已修复。
- **优先级**：🔴 blocking · **难度**：中等
- **备注**：区级选择层增加 `{areaCity} · 全城` 选项；`filteredShops` 新增 `city:` 前缀匹配逻辑，按城市过滤。

### [x] CR-002 `cityToProvince` 硬编码映射，新增城市会崩溃
- **来源**：code-review
- **问题**：`const cityToProvince: Record<string, string> = { 上海: "上海市", 杭州: "浙江省", 成都: "四川省" }`。新增城市（北京、广州等）不在映射中时，级联导航标签显示异常。
- **涉及文件**：`CoffeeAppPrototype.tsx`、`mockData.ts`
- **当前状态**：✅ 已修复。
- **优先级**：🔴 blocking · **难度**：简单
- **备注**：所有 Shop 增加 `province` 字段；省份/城市列表从 `s.province` 派生，删除 `cityToProvince` 硬编码。

### [x] CR-003 `tagManageMode` 状态在切换图片时未重置
- **来源**：code-review
- **问题**：关闭标签选择器的 backdrop 时调用了 `setTagManageMode(false)`，但切换不同图片时旧状态的 `tagManageMode` 会残留。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已修复。
- **优先级**：🔴 blocking · **难度**：简单
- **备注**：添加 `useEffect(() => { setTagManageMode(false); setNewTagName(""); }, [showTagPicker])`。

### [x] CR-004 切换店铺时静默清空已选商品
- **来源**：code-review
- **问题**：用户在打卡编辑页选了 3 个商品后切换店铺，所有已选商品被静默清空并替换为新店铺的第一个商品。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已修复。
- **优先级**：🟠 important · **难度**：简单
- **备注**：切换店铺时 `setProductIds([])` 而非自动选中第一个商品，避免静默丢失用户选择。

### [x] CR-005 多处 `as any` 绕过类型检查
- **来源**：code-review
- **问题**：`(shop as any).note`、`(item as any).tags` 多处使用 `as any` 访问不在类型定义中的字段。mock 数据虽包含这些字段，但 TypeScript 类型未更新，导致类型安全失效。
- **涉及文件**：`CoffeeAppPrototype.tsx`、`mockData.ts`
- **当前状态**：✅ 已修复。
- **优先级**：🟠 important · **难度**：简单
- **备注**：所有 Shop 加 `note` 字段（空串兜底），所有 Product 加 `tags` 字段（空数组兜底）；删除 3 处 `as any` 断言。

### [x] CR-006 图片选择仍用 mock 循环，未接入 `expo-image-picker`
- **来源**：code-review
- **问题**：U-002 要求"图片添加来自本地相册"，但当前实现仍用 `imagePool[prev.length % imagePool.length]` 循环 mock 图片。`expo-image-picker` 虽已 import 但未使用。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已修复。
- **优先级**：🟠 important · **难度**：中等
- **备注**：新增 `pickImageFromLibrary()` 工具函数调用 `ImagePicker.launchImageLibraryAsync`；两处添加图片按钮改为 async handler 调用此函数；删除 `imagePool` 常量及死代码 `nextImage` 函数。

### [x] CR-007 `overlayPanel` 用 `onPress={() => {}}` 阻止冒泡
- **来源**：code-review
- **问题**：多处弹窗背景使用 `<Pressable style={styles.overlayPanel} onPress={() => {}}>` 来阻止 touch 冒泡。空 handler 不直观。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已确认无需修改。
- **优先级**：🟡 nit · **难度**：简单
- **备注**：React Native 中 `Pressable` 空 `onPress` 阻止冒泡是惯用写法，`View` 不拦截 touch 会导致点击穿透到 backdrop。

### [x] CR-008 `sort === "time"` 但标签显示"按访问次数"
- **来源**：code-review
- **问题**：排序变量名为 `"time"`，但排序逻辑是按 `b.visits - a.visits`（访问次数降序），显示标签也是"按访问次数"。命名与实际不符。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已修复。
- **优先级**：🟡 nit · **难度**：简单
- **备注**：sort 类型和默认值从 `"time"` 改为 `"visits"`，排序选项 key 同步更新。

### [x] CR-009 `calendarArrow` 仍 36pt（UX-001 未修复）
- **来源**：code-review
- **问题**：日历翻页箭头宽高 36pt，仍低于 iOS 44pt 最小触摸目标标准。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已确认已修复（当前代码为 44pt）。
- **优先级**：🟡 nit · **难度**：简单
- **备注**：`calendarArrow` 当前 `width: 44, height: 44`，已达标。

### [x] CR-010 `recordRow` minHeight 34 仍不够（UX-003 未修复）
- **来源**：code-review
- **问题**：记录行 `minHeight: 34pt` 仍低于 44pt 标准。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已确认已修复（当前代码为 44pt）。
- **优先级**：🟡 nit · **难度**：简单
- **备注**：`recordRow` 当前 `minHeight: 44`，已达标。

### [ ] CR-011 将内联弹窗提取为独立子组件
- **来源**：code-review
- **问题**：CheckinEditPage 内有 3 个大型内联弹窗（店铺选择器、标签编辑器、商品选择器），每个 40-70 行 JSX + 独立状态。提取为子组件会提高可读性和可测试性。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：待处理。
- **优先级**：🔵 suggestion · **难度**：中等

### [x] U-009 店铺/商品详情页缺少图片库和商品编辑
- **来源**：用户新反馈
- **问题**：店铺详情页无法编辑图片库和商品；商品详情页同样无法编辑图片库。
- **涉及文件**：`v0.1/src/prototype/CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已修复。
- **版本**：`U-009-v1`：商品区/图片库加「管理」「添加」「查看全部」按钮

### [x] U-010 打卡时间线中店铺页和打卡详情页入口区分不清
- **来源**：用户新反馈
- **问题**：打卡时间线列表中点击进入店铺详情和打卡详情视觉上区分不明显。
- **涉及文件**：`v0.1/src/prototype/CoffeeAppPrototype.tsx`
- **当前状态**：✅ 已修复（ui-ux-pro-max 审查指导）。
- **版本**：`U-010-v1`：卡片分上下两段（查看店铺 / 查看本次打卡），分隔线，无嵌套 Pressable

### [x] DE-001 访问次数改为自动计算
- **版本**：`DE-001-v2`：ShopDetailPage 改为显示 `records.length`（基于打卡记录自动统计），编辑页无需此字段
- **字段**：`visits`（访问次数）
- **DetailPage**：✅ 自动计算展示
- **EditPage**：❌ 不显示（无需编辑）
- **建议**：已改为从打卡记录自动计算

### [x] DE-002 ShopEditPage 缺 gallery 多图管理
- **版本**：`DE-002-v1`：增加多图添加/删除组件
- **字段**：`gallery`（店铺图库）
- **当前状态**：✅ 已修复

### [x] DE-003 ProductEditPage 缺 gallery 多图管理
- **版本**：`DE-003-v1`：增加多图添加/删除组件
- **字段**：`gallery`（商品图库）
- **当前状态**：✅ 已修复

### [x] DE-004 ProductDetailPage note 不同步
- **版本**：`DE-004-v1`：DetailPage 改用 `item.note` 显示，替换硬编码文本
- **字段**：`note`（用户评价）
- **DetailPage**：❌ 硬编码静态文本
- **EditPage**：✅ 有输入框并保存
- **建议**：DetailPage 改为读取 `item.note`

### [x] DE-005~DE-008 ReviewEditPage 多项编辑缺失
- **版本**：`DE-005~008-v1`：封面本地选择、类别可点击选中、购买日期输入、星级评分控件
- **字段**：`cover`/`category`/`date`/`ratings`
- **当前状态**：✅ 已修复

### [x] DE-009 DiaryEditPage 缺 method 编辑
- **版本**：`DE-009-v1`：新增冲煮方式输入框
- **字段**：`method`
- **当前状态**：✅ 已修复

### [x] HAND-v2 Diary 冲煮参数非数据驱动
- **版本**：`HAND-v2`：新增 6 个冲煮参数输入框，DetailPage 改为读取数据
- **当前状态**：✅ 已修复

### [x] HAND-v3 日记标题不显示
- **版本**：`HAND-v3`：DiaryDetailPage 顶部新增 `item.title` 显示
- **当前状态**：✅ 已修复

### [x] HAND-v4 ReviewDetailPage 图片硬编码 mock
- **版本**：`HAND-v4`：只显示 `review.cover`，去掉硬编码 mock 图片
- **当前状态**：✅ 已修复

### [x] HAND-v5 器具评分键值与 mock 数据不匹配
- **版本**：`HAND-v5`：`getRatingKeys` 内部去掉「评测」后缀再匹配；category state 初始化去后缀；保存时加回后缀
- **当前状态**：✅ 已修复

### [x] UX-012~016 触摸目标全部修复
- **版本**：`UX-012~016-v1`：headerIcon 24→44pt, timelineCheckinSection 38→44pt, diagramTab/Node/Leaf 26-28→44pt, editImageRemove/editProductRemove 20/18→28pt
- **当前状态**：✅ 已修复

### [ ] UX-017 硬编码间距未用 `ui.spacing`
- **文件**：全文件多处
- **优先级**：高 · **难度**：中等

### [x] UX-018 部分硬编码颜色已替换
- **版本**：`UX-018-v1`：替换 #f7f1ea→soft, #b5885f→coffee, #e6d6c4→border, #e14b43→red, #f5ece6→soft, #f8f2eb→soft, #efb8b2→red+40
- **当前状态**：✅ 已修复
- **优先级**：高 · **难度**：中等

### [ ] UX-019 圆角未用 `ui.radius`
- **文件**：全文件多处
- **优先级**：中 · **难度**：中等

### [ ] UX-020 字号未用 `ui.typography`
- **文件**：全文件多处
- **优先级**：中 · **难度**：中等

### [ ] UX-021 卡片阴影不一致
- **文件**：`CoffeeAppPrototype.tsx` L2721
- **优先级**：中 · **难度**：简单

### [x] UX-023 AsyncStorage 错误静默忽略
- **版本**：`UX-023-v1`：catch 添加 console.error
- **当前状态**：✅ 已修复

### [x] UX-024 ImagePicker 静默失败
- **版本**：`UX-024-v1`：pickImageFromLibrary 增加权限检查 + console.warn
- **当前状态**：✅ 已修复

### [x] UX-022 列表页缺空状态提示
- **版本**：`UX-022-v1`：TimelinePage/ShopListPage/DiaryListPage 增加空状态
- **当前状态**：✅ 已修复
- **文件**：TimelinePage / ShopListPage / DiaryListPage / ReviewListPage / GalleryPage
- **优先级**：中 · **难度**：简单

### [x] UX-023 AsyncStorage 错误静默忽略
- **版本**：`UX-023-v1`：catch 添加 console.error
- **当前状态**：✅ 已修复

### [x] UX-024 ImagePicker 静默失败
- **版本**：`UX-024-v1`：pickImageFromLibrary 增加权限检查 + console.warn
- **当前状态**：✅ 已修复

### [x] ANDROID-001 Android 返回键直接退出应用
- **版本**：`ANDROID-001-v1`：BackHandler 监听硬件返回键，有 overlay 时 pop 栈顶
- **当前状态**：✅ 已修复

### [x] CALENDAR-001 选中日期圆形徽标变方
- **版本**：`CALENDAR-001-v1`：calendarDayWrap 改为固定 30×30 + borderRadius 15
- **当前状态**：✅ 已修复

### [x] GALLERY-001 图库图片无法从来源删除
- **版本**：`GALLERY-001-v1`：ImagePreviewPage 新增 onDeleteImage 回调，从对应实体删除图片
- **当前状态**：✅ 已修复

### [x] GALLERY-002 图库右上角搜索图标误导
- **版本**：`GALLERY-002-v1`：移除搜索图标（实际为排序功能）
- **当前状态**：✅ 已修复

### [x] GALLERY-003 图库每张图右上角无用标签图案
- **版本**：`GALLERY-003-v1`：移除 galleryBadge / galleryLabelPill 无用标签
- **当前状态**：✅ 已修复

### [x] GALLERY-004 GalleryFullPage 图库网格无删除按钮
- **版本**：`GALLERY-004-v1`：GalleryFullPage 新增 onDeleteImage + 每图 ✕ 按钮

### [x] GALLERY-005 图片预览页展示所有来源
- **版本**：`GALLERY-005-v1`：新增 `findImageReferences` 扫描所有实体，展示每张图片的全部关联来源
- **当前状态**：✅ 已修复
- **版本**：`GALLERY-005-v1`：图片详情卡片顶部加类型标签（咖啡店/手作/评测）+ 来源名称 + 时间
- **版本**：`GALLERY-004-v1`：GalleryFullPage 新增 onDeleteImage + 每图 ✕ 按钮

### [ ] CR-012 用 `useCallback` 包装 `toggleTag`
- **来源**：code-review
- **问题**：`toggleTag` 作为回调传给子 Pressable，每次渲染都会重新创建。
- **涉及文件**：`CoffeeAppPrototype.tsx`
- **当前状态**：待处理。
- **优先级**：🔵 suggestion · **难度**：简单
