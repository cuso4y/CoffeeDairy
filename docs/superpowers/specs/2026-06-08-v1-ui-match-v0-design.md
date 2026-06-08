# CoffeeDairy v1.0 UI 对齐 v0.1 设计规格

日期：2026-06-08

## 目标

把 `v1.0` 的视觉和交互风格向 `v0.1` 靠拢，同时保留 `v1.0` 已经成熟化的工程结构、数据层、导航参数、持久化、删除规则和图片引用规则。

第一轮实现只做全局壳层和通用组件层面的统一，让打开 `v1.0` 后整体感觉更像 `v0.1`。具体页面布局后续再按页面分批迁移。

## UI 参考来源

以 `v0.1/src/prototype` 作为视觉参考：

- `theme.ts`：米色背景、红色强调色、咖啡棕、柔和卡片、阴影、间距和字号。
- `components.tsx`：`AppShell`、悬浮底部导航、中间加号按钮、`FloatingAddMenu`、`TopTabs`、`PageHeader`、卡片、图片块和删除按钮。
- `CoffeeAppPrototype.tsx`：具体页面布局方向，尤其是 Cafe 时间线、店铺网格、详情页分区、日历、图库和编辑表单。

以 `v1.0` 作为产品和工程准则：

- 保留 React Navigation 的路由和参数。
- 保留 `CoffeeStore`、selectors、repository、schema、图片服务，以及最近修好的删除店铺保留历史打卡等规则。
- 保留 `v1.0` 按业务域拆分 screen 的结构，不恢复 `v0.1` 那种单文件原型结构。

## 推荐方案

采用“两层迁移”。

第一层先迁移全局壳层和通用 UI 语言：

- 主题 token。
- 通用组件。
- 底部导航。
- Compose 新增弹层。
- 顶部栏/header 风格。
- 卡片、按钮、chip、图片、表单、空状态和加载状态。

第二层再分页面迁移布局：

1. Cafe 首页：打卡时间线和店铺网格。
2. Cafe 详情/编辑页：打卡、店铺、商品、选择器和图片区域。
3. Calendar 日历页。
4. Gallery 图库页。
5. HandMade 评测和日记页。

这样可以让 `v1.0` 的观感逐步靠近 `v0.1`，同时不破坏 `v1.0` 已经稳定下来的数据和业务规则。

## 第一轮范围

第一轮只改共享视觉层，不做大规模页面重排。

### 主题

更新 `v1.0/src/theme/index.ts`，对齐 `v0.1/src/prototype/theme.ts`：

- 背景：温暖的米白色。
- 卡片：接近白色的奶油色。
- 柔和底色：浅米色。
- 主色：咖啡棕。
- 危险/新增强调色：红色。
- 正文：偏暖的深色。
- 次要文字和边框：低饱和暖棕色。
- 圆角、间距、阴影要接近 `v0.1` 的柔和风格。

尽量保留 `v1.0` 现有 token 名称，避免为了改 UI 做大量机械重写。

### 通用组件

更新 `v1.0/src/components/common/UI.tsx`，让现有 `v1.0` 组件名字不变，但视觉表现靠近 `v0.1`：

- `Screen` 保留安全区和滚动逻辑。
- web 或大屏上可以居中显示接近 `v0.1` 的手机画布；真机手机上保持全宽，不加奇怪的设备边框。
- `Header` 更接近 `PageHeader`：标题居中、左右操作区、紧凑高度、轻量间距。
- `Card`、`Section`、`TextButton`、`IconButton`、`Chip`、`ImageTile`、`EntityRow`、`Field`、`EmptyState`、`LoadingScreen` 使用 `v0.1` 的颜色、圆角、阴影、字号和间距语言。
- 能做到的地方保持 44pt 以上触摸区域。

第一轮不在这些组件里新增业务行为。

### 底部导航

更新 `v1.0/src/application/RootNavigator.tsx` 的 tab bar，让它接近 `v0.1` 的悬浮底栏：

- 底部是悬浮圆角胶囊。
- 四个普通 tab 分布在中间加号两侧。
- 中间是红色圆形 `+`，视觉上高出底栏。
- 选中状态用红色图标和文字。
- 未选中状态用次要文字色。
- 保留 React Navigation tabs 和现有 `Compose` 路由。

目标是视觉像 `v0.1`，不是把导航系统换回 `v0.1` 的手写 overlay stack。

### Compose 新增弹层

更新 `v1.0/src/features/compose/screens/ComposeScreen.tsx`，让它接近 `v0.1` 的新增菜单：

- 半透明背景。
- 底部附近的柔和圆角面板。
- 两个入口：`店铺打卡` 和 `手作记录`。
- 每个入口有图标、标题和一句短描述。
- 点击背景关闭弹层。
- 点击入口进入对应编辑页，并且不要在返回栈里留下空白弹层。

### 必须保留的行为

第一轮必须保留：

- `v1.0` 路由和 route params。
- 当前 store actions 和 selectors。
- AsyncStorage repository 行为。
- 图片选择和图片引用行为。
- 删除规则，尤其是删除店铺后历史打卡继续保留。
- 空状态、加载状态和错误提示。

## 第一轮不做的事

第一轮不完整重写页面布局。

明确暂缓：

- Cafe 时间线卡片结构的大改。
- 店铺列表改成 `v0.1` 的网格。
- 详情页区块重排。
- 编辑页选择器/弹窗行为大改。
- Calendar 日历视觉重做。
- Gallery 图库关系图/筛选器重做。
- HandMade 列表和详情页布局重做。
- 数据 schema 改动。
- 新图片管理行为。
- 用 `v0.1` overlay stack 替换 React Navigation。

## 后续页面迁移顺序

第一轮完成后，每一组页面都作为单独 fix round 处理，并按 `AGENTS.md` 记录问题和验证结果。

### Cafe 首页

对齐 `v0.1` 的顶部分段 tab、时间线视觉层级和店铺网格。保留 `v1.0` selectors 和派生统计。

### Cafe 详情和编辑页

对齐 `v0.1` 的详情分区顺序和编辑表单手感：店铺/商品选择、图片区、删除按钮样式和卡片密度。保留 `v1.0` 校验、店铺快照名、删除规则和图片引用。

### Calendar

对齐 `v0.1` 的稳定正方形日期格、选中日期样式、记录列表和月份控制。保留 `v1.0` 日期排序和异常日期兜底。

### Gallery

对齐 `v0.1` 的筛选控件、分组图片网格、全部图片页和图片预览体验。保留 `v1.0` 图库引用和跳转目标。

### HandMade

对齐 `v0.1` 的分类、列表、详情页密度和视觉处理。保留 `v1.0` 拆分 screen、校验和持久化。

## 验证

每一轮实现后，在 `v1.0` 目录运行：

```bash
npm run lint
npm run typecheck
npm run test
npm run check
```

手动检查至少包括：

- App 打开后整体壳层像 `v0.1`。
- 底部导航悬浮，中间加号能打开 Compose。
- Compose 背景点击可关闭。
- Compose 两个入口能进入打卡/日记编辑页。
- Cafe、HandMade、Calendar、Gallery 仍能正常渲染。
- 删除店铺后的历史打卡显示仍然正确。
- 没有新的 TypeScript 错误。

## 问题记录

实现前，如果发现新的 UI 差异或风险，要记录到 `docs/known-issues.md`。

实现后，要追加修复记录到 `docs/improvement-log.md`，包括：

- Issue。
- Spec Reference。
- Root Cause。
- Fix。
- Files Changed。
- Validation。
- Remaining Risks。

## 验收标准

第一轮完成时应满足：

- `v1.0` 在主题、壳层、导航和通用组件层面明显接近 `v0.1`。
- App 仍然使用 `v1.0` 架构和成熟数据流。
- Compose 和底部导航的感觉接近 `v0.1`。
- 标准验证命令通过。
- 持久化记录文件已更新。

