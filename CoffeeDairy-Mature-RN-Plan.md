# CoffeeDairy React Native 成熟化方案

日期：2026-06-08

## 1. 目标

这份方案的目标不是把 CoffeeDairy 一次性重写成“大厂级工程”，而是把当前可运行的原型，稳步升级成一个可以长期维护、可以发布、可以继续加功能的 React Native / Expo 应用。

最终目标状态：

- 产品体验稳定：咖啡店、打卡、手作、日历、图库这些核心入口清晰可用。
- 工程结构稳定：页面、组件、状态、数据、图片、导航各有边界。
- 数据可演进：本地数据有版本、迁移、备份和未来同步空间。
- 质量可控制：每次改动都有 typecheck、lint、单元测试和关键流程测试。
- 发布可重复：开发包、预览包、正式包使用明确的 EAS profile 和环境配置。
- 后续功能好加：地图、搜索、标签、统计、云同步、导入导出都能接入，而不是继续堆进一个大文件。

## 2. 参考基准

对比对象分三类：

- 真实生产级开源 App：Mattermost Mobile、Rocket.Chat ReactNative、Expensify App。
- 成熟 React Native 脚手架：Infinite Red Ignite。
- 官方实践：Expo EAS、React Navigation、React Native 测试文档。

这些项目和文档共同体现了几个成熟 App 的共性：

- 有清晰目录边界，而不是把业务都放在入口组件里。
- 有独立的数据层和服务层，UI 不直接承担存储细节。
- 有真实导航系统，支持返回、深链、状态恢复、Modal 和嵌套导航。
- 有质量门禁：lint、typecheck、test、CI。
- 有移动端发布链路：开发、预览、生产环境分离。
- E2E 测试只覆盖关键用户路径，不追求一开始把所有 UI 都自动化。

参考链接：

- Mattermost Mobile: https://github.com/mattermost/mattermost-mobile
- Mattermost Mobile E2E: https://developers.mattermost.com/contribute/more-info/mobile/e2e/
- Rocket.Chat ReactNative: https://github.com/RocketChat/Rocket.Chat.ReactNative
- Expensify App: https://github.com/Expensify/App
- Ignite: https://infinite.red/ignite
- Ignite Docs: https://docs.infinite.red/ignite-cli/Guide/
- React Native Testing Overview: https://reactnative.dev/docs/0.73/testing-overview
- React Navigation Deep Linking: https://reactnavigation.org/docs/deep-linking/
- React Navigation State Persistence: https://reactnavigation.org/docs/state-persistence/
- Expo EAS Build: https://docs.expo.dev/build
- Expo EAS Environment Variables: https://docs.expo.dev/eas/environment-variables/
- Expo SQLite: https://docs.expo.dev/versions/latest/sdk/sqlite

## 3. 当前项目判断

当前项目已经具备一个不错的产品原型：

- `v0.1/App.tsx` 入口已接入 Expo、SafeArea 和 `CoffeeAppPrototype`。
- `v0.1/src/prototype/CoffeeAppPrototype.tsx` 已实现主要产品界面和交互。
- 已有咖啡店、商品、打卡、评测、日记、图库等数据结构。
- 已有 `AsyncStorage` 持久化。
- 已有 Expo、React Navigation、TypeScript、EAS 基础依赖。
- `npm run typecheck` 当前通过。

但它还不是成熟工程：

- 当前真实入口是 `v0.1/src/prototype/CoffeeAppPrototype.tsx`，还不是后续成熟化目标里的 `navigation + screens + store` 分层结构。
- `CoffeeAppPrototype.tsx` 超过 3000 行，承担页面、状态、导航、数据、图片、业务逻辑等多种职责。
- 当前导航是手写 `overlayStack`，还没有真正使用 React Navigation 作为 App 级导航骨架。
- 存储层是整包 JSON 写入 `AsyncStorage`，缺少数据版本、迁移、错误恢复和查询能力。
- 没有 ESLint、Prettier、Jest、React Native Testing Library、E2E、CI。
- `v0.1/app.json` 里存在当前看不出用途的 `RECORD_AUDIO` 权限，应清理或解释。
- README 与当前代码状态不一致，会影响后续协作。

## 4. 成熟化原则

### 4.1 不推倒重来

当前原型有大量产品判断和界面细节，应该保留。成熟化的第一阶段要做“有边界的迁移”，不是重写。

### 4.2 先稳定骨架，再扩功能

地图、云同步、统计、搜索都很诱人，但如果继续叠在单文件原型上，后续维护成本会很快失控。第一优先级是拆分结构和建立质量门禁。

### 4.3 数据层先抽象，底层可渐进替换

不必第一天就强行切 SQLite。先建立 `repository` 接口，让 UI 不再关心底层是 `AsyncStorage`、SQLite 还是云端 API。底层可以先保留 `AsyncStorage`，再平滑迁移到 SQLite。

### 4.4 测试覆盖关键路径

不追求一开始 100% 覆盖。先覆盖最容易坏、最影响用户的路径：

- 新增打卡。
- 新增手作日记。
- 编辑店铺。
- 图片选择和图库引用。
- 数据持久化和恢复。
- 删除实体时关联数据正确更新。

## 5. 目标目录结构

建议最终演进到如下结构。下面的 `src/` 指 `v0.1/src/`：

```text
src/
  application/
    AppProviders.tsx
    RootNavigator.tsx
    linking.ts
  components/
    common/
    feedback/
    media/
  features/
    coffee/
      screens/
      components/
      model/
      selectors.ts
    handmade/
      screens/
      components/
      model/
      selectors.ts
    calendar/
      screens/
      components/
      selectors.ts
    gallery/
      screens/
      components/
      selectors.ts
    compose/
      screens/
      components/
  data/
    schema.ts
    seed.ts
    repositories/
      CoffeeRepository.ts
      AsyncStorageCoffeeRepository.ts
      SqliteCoffeeRepository.ts
    migrations/
  services/
    images/
      imageService.ts
      imageReferences.ts
    permissions/
      mediaPermission.ts
    analytics/
      analytics.ts
  store/
    CoffeeStore.tsx
    actions.ts
  theme/
    colors.ts
    spacing.ts
    typography.ts
    index.ts
  types/
    coffee.ts
    navigation.ts
  utils/
    date.ts
    ids.ts
    result.ts
```

说明：

- `application/`：应用级容器、导航、深链、Provider。
- `features/`：按业务域组织页面和局部组件。
- `data/`：数据结构、仓储、迁移、种子数据。
- `services/`：图片、权限、分析、平台能力。
- `store/`：全局状态和业务 action。
- `theme/`：视觉系统。
- `types/`：跨模块类型。
- `utils/`：纯函数工具。

## 6. 核心模块设计

### 6.1 App 壳层

要实现：

- `v0.1/App.tsx` 只负责加载根组件。
- `AppProviders.tsx` 负责 SafeArea、GestureHandler、状态 Provider、错误边界。
- `RootNavigator.tsx` 负责底部 Tab、Stack、Modal。
- `linking.ts` 预留深链配置。

验收标准：

- `v0.1/App.tsx` 不直接 import 业务页面。
- Android 返回键由 React Navigation 管理，Modal 返回行为一致。
- 可以从任意详情页返回上一页。
- 未来可以支持 `coffeemap://shop/:id`、`coffeemap://checkin/:id` 这类链接。

### 6.2 导航

建议导航结构：

```text
RootStack
  MainTabs
    CoffeeStack
      CoffeeHome
      ShopDetail
      ProductDetail
      CheckinDetail
    HandmadeStack
      HandmadeHome
      ReviewDetail
      DiaryDetail
    CalendarStack
      CalendarHome
    GalleryStack
      GalleryHome
      ImagePreview
  ComposeModal
    CreateCheckin
    CreateDiary
    EditShop
    EditProduct
    EditReview
```

要实现：

- 底部四个入口仍保留：咖啡店、手作、日历、图库。
- 中间 `+` 进入 Compose Modal。
- 详情页用 Stack。
- 新增/编辑用 Modal。
- 顶部二级 tab 可以先保留自定义 UI，后续再评估是否接入 material top tabs。

验收标准：

- 不再使用手写 `overlayStack` 作为主导航。
- 所有详情页都有可序列化 route params。
- 导航 params 只传 id，不传整对象。
- 深链和导航状态恢复有预留位置。

### 6.3 数据模型

建议先定义稳定实体：

```text
Shop
Product
Checkin
Review
Diary
ImageAsset
Tag
```

每个实体都应包含：

- `id`
- `createdAt`
- `updatedAt`
- 业务字段
- 软删除字段可选：`deletedAt`

关键关系：

- `Product.shopId -> Shop.id`
- `Checkin.shopId -> Shop.id`
- `Checkin.productIds -> Product.id[]`
- `Diary.imageIds -> ImageAsset.id[]`
- `Shop.coverImageId -> ImageAsset.id`
- `Review.coverImageId -> ImageAsset.id`

要实现：

- 从 `ImageSourcePropType` 直接引用，逐步改为 `imageId`。
- mock 数据迁移到 `data/seed.ts`。
- 类型从 mock 推断改为显式类型定义。

验收标准：

- UI 不依赖 `typeof initialShops[number]` 这类 mock 推断类型。
- 删除店铺、商品、图片时有明确关联策略。
- 数据模型能独立测试。

### 6.4 数据持久化

第一阶段：

- 保留 `AsyncStorage`。
- 新增 `CoffeeRepository` 接口。
- 当前整包 JSON 存储移动到 `AsyncStorageCoffeeRepository`。
- 加入 `schemaVersion`。
- 加入 `normalizeData` 和 `migrateData` 单元测试。

第二阶段：

- 引入 `expo-sqlite`。
- 新增 `SqliteCoffeeRepository`。
- 用表结构承载实体和关系。
- 保留导入旧 JSON 数据的迁移路径。

第三阶段：

- 预留云同步接口，但不立即做。
- Repository 层只暴露业务方法，不暴露 SQL 或 storage key。

建议接口：

```ts
export interface CoffeeRepository {
  loadSnapshot(): Promise<CoffeeSnapshot>;
  saveSnapshot(snapshot: CoffeeSnapshot): Promise<void>;
  getShop(id: string): Promise<Shop | null>;
  upsertShop(shop: Shop): Promise<void>;
  deleteShop(id: string): Promise<void>;
  getCheckinsByDate(date: string): Promise<Checkin[]>;
}
```

验收标准：

- 页面不直接调用 `AsyncStorage`。
- 存储失败时能显示错误或至少保留可诊断日志。
- 数据格式升级不会直接破坏老用户数据。

### 6.5 状态管理

当前可以不急着引入复杂状态库。建议路线：

- 第一阶段：React Context + reducer。
- 第二阶段：如果状态复杂，再评估 Zustand、Jotai 或 Redux Toolkit。
- 不建议此时引入 MobX-State-Tree，除非整个工程决定采用 Ignite 风格。

要实现：

- `CoffeeStoreProvider` 管理全局 snapshot。
- `actions.ts` 管理增删改。
- `selectors.ts` 管理派生数据，比如某一天的记录、图库分组、图片引用。

验收标准：

- 业务 action 是纯逻辑或近似纯逻辑，可单测。
- 页面组件不负责跨实体级联删除。
- 派生数据不散落在多个页面里重复实现。

### 6.6 图片系统

图片是 CoffeeDairy 的核心能力，应单独产品化。

要实现：

- `ImageAsset` 数据表或集合。
- `imageService.pickFromLibrary()` 封装权限与选择。
- `imageService.importImage()` 复制图片到应用目录。
- 生成稳定 `imageId`。
- 保存原图 URI、本地 URI、宽高、hash、createdAt。
- `imageReferences.ts` 负责查询图片被哪些实体引用。
- 删除图片前弹出引用提示。

推荐行为：

- 默认不直接删除仍被引用的图片。
- 用户可以从引用列表跳转到对应记录。
- 图片选择失败、权限拒绝、复制失败都要有用户可见反馈。

验收标准：

- 业务实体只保存 `imageId`，不保存裸 `ImageSourcePropType`。
- 图库页面从 `ImageAsset + references` 生成。
- 删除店铺、商品、日记、评测后，图片引用状态正确更新。

### 6.7 表单和编辑器

要实现：

- `CreateCheckinScreen`
- `EditCheckinScreen`
- `CreateDiaryScreen`
- `EditDiaryScreen`
- `EditShopScreen`
- `EditProductScreen`
- `EditReviewScreen`

每个表单要有：

- 初始值。
- 保存中状态。
- 必填字段校验。
- 取消确认。
- 删除确认。
- 图片选择和移除。
- 错误提示。

建议抽取：

- `FormTextField`
- `FormDateTimeField`
- `FormImagePicker`
- `FormRatingRows`
- `EntityPicker`

验收标准：

- 空店名不能保存。
- 打卡必须有关联店铺。
- 日期和时间格式统一。
- 保存失败不会关闭页面。
- 删除动作必须二次确认。

### 6.8 日历

要实现：

- `date.ts` 统一处理日期格式。
- 日历按真实记录计算标记。
- 月份切换不依赖写死日期。
- 某日记录包含打卡和手作日记。

验收标准：

- 当前日期由系统日期推导。
- 切换月份后记录数量正确。
- 删除记录后日历标记同步变化。

### 6.9 图库

要实现：

- 分组维度：日期、类型、店铺、商品、器具、标签。
- 图片详情页支持左右切换。
- 图片详情页显示引用列表。
- 可从引用跳转到实体详情。

验收标准：

- 同一张图片被多个实体引用时只存一份资产。
- 图库数量与数据引用一致。
- 空状态明确，不显示假数据。

### 6.10 搜索和标签

这是第二阶段功能，不建议第一阶段抢先做。

要实现：

- 全局搜索：店铺、商品、评测、日记、备注。
- 标签系统：手动标签 + 自动标签。
- 搜索结果按类型分组。

验收标准：

- 搜索不阻塞主线程。
- 查询逻辑在 selector 或 repository 层，不写死在页面里。

## 7. 质量体系

### 7.1 静态检查

要实现：

- ESLint。
- Prettier。
- TypeScript strict 保持开启。
- npm scripts：
  - `lint`
  - `format`
  - `format:check`
  - `typecheck`
  - `check`

验收标准：

- `npm run check` 一次跑完 lint、typecheck、test。
- CI 使用同一条命令。

### 7.2 单元测试

要实现：

- Jest。
- 纯函数测试：
  - 日期格式化。
  - 数据 migration。
  - selectors。
  - 级联删除。
  - 图片引用查询。

验收标准：

- 不依赖真机或模拟器即可跑。
- 关键业务逻辑至少有单测。

### 7.3 组件测试

要实现：

- React Native Testing Library。
- 覆盖：
  - 底部导航渲染。
  - 新增菜单打开/关闭。
  - 表单校验。
  - 空状态。

验收标准：

- 用户可见行为用文本、role、testID 查询。
- 不测试实现细节。

### 7.4 E2E 测试

第一阶段可先不强制 CI 跑 E2E，但要预留。

建议选型：

- Expo 项目优先评估 Maestro，脚本简单，适合关键流程。
- 如果未来需要更深的原生控制，再评估 Detox。

首批 E2E 场景：

- 打开 App。
- 新增一条店铺打卡。
- 新增一条手作日记。
- 在日历看到新增记录。
- 在图库看到新增图片。

验收标准：

- 至少有一条 smoke flow 能在本地模拟器跑通。
- E2E 不追求覆盖所有页面。

## 8. 发布和环境

### 8.1 EAS profiles

保留现有：

- `development`
- `preview`
- `production`

补充：

- 每个 profile 显式声明 `environment`。
- development 使用开发 API / 本地 mock。
- preview 使用预览环境。
- production 使用生产环境。

建议：

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "environment": "development"
    },
    "preview": {
      "distribution": "internal",
      "environment": "preview"
    },
    "production": {
      "autoIncrement": true,
      "environment": "production"
    }
  }
}
```

验收标准：

- 开发、预览、生产包的配置可区分。
- 不把密钥提交到仓库。
- 可以用 `eas env:pull` 同步本地环境变量。

### 8.2 App 配置

要实现：

- 从 `v0.1/app.json` 迁移到 `v0.1/app.config.ts`。
- 根据环境设置 app name、bundle id、scheme。
- 清理未使用权限。
- 补齐 icon、adaptive icon、splash。

验收标准：

- 没有未使用敏感权限。
- dev 和 prod 可以安装在同一台手机上。
- deep link scheme 明确。

### 8.3 CI

要实现 GitHub Actions：

- 安装依赖。
- 跑 `npm run check`。
- 可选：Expo doctor。
- 可选：preview 分支触发 EAS preview build。

验收标准：

- PR 至少过静态检查和单测才能合并。
- 失败信息清晰。

## 9. 文档体系

要补充：

- `README.md`：更新为当前真实结构。
- `docs/architecture.md`：架构说明。
- `docs/data-model.md`：数据模型和关系。
- `docs/testing.md`：测试策略和命令。
- `docs/release.md`：EAS 发布流程。
- `docs/roadmap.md`：产品路线。

验收标准：

- 新人只看 README 可以启动项目。
- 只看 architecture 可以知道改功能应该进哪个目录。
- 只看 release 可以打出 preview 包。

## 10. 分阶段路线图

### 阶段 0：对齐现状

目标：消除文档和代码状态不一致。

要做：

- 更新 README，明确当前入口是 `v0.1/src/prototype`。
- 保留归档版本说明，但不要让它看起来是当前实现。
- 增加本方案文档链接。
- 清理明显无用权限，比如确认是否需要 `RECORD_AUDIO`。

验收标准：

- README 与实际入口一致。
- `npm run typecheck` 通过。
- 项目根目录文档用途明确。

### 阶段 1：拆分超大原型文件

目标：不改产品行为，把 3000+ 行文件拆成可维护模块。

建议顺序：

1. 抽出类型到 `v0.1/src/types/coffee.ts` 和 `v0.1/src/types/navigation.ts`。
2. 抽出 mock 数据到 `v0.1/src/data/seed.ts`。
3. 抽出纯函数到 `v0.1/src/features/*/selectors.ts`。
4. 抽出图片引用逻辑到 `v0.1/src/services/images/imageReferences.ts`。
5. 按页面抽出 screen 文件。
6. 保持原有 UI 行为不变。

验收标准：

- `CoffeeAppPrototype.tsx` 降到 500 行以内。
- 每个 screen 文件职责单一。
- typecheck 通过。
- 用户肉眼体验基本不变。

### 阶段 2：接入真正导航骨架

目标：用 React Navigation 替代手写主页面栈。

要做：

- 创建 `v0.1/src/application/RootNavigator.tsx`。
- 配置底部 Tabs。
- 配置各业务 Stack。
- 将新增/编辑页面放入 Modal Stack。
- 统一 route params。
- 移除主流程中的 `overlayStack`。

验收标准：

- Android 返回键行为正确。
- 所有详情页通过 route id 打开。
- 新增/编辑流程是 Modal。
- 不传不可序列化参数。

### 阶段 3：建立数据层

目标：UI 不再直接读写 `AsyncStorage`。

要做：

- 定义 `CoffeeRepository`。
- 实现 `AsyncStorageCoffeeRepository`。
- 加入 `schemaVersion`。
- 编写 migration 测试。
- 把 `normalizeData` 移入数据层。

验收标准：

- 页面和 store 不直接 import `AsyncStorage`。
- 数据加载、保存、迁移逻辑可测试。
- 老数据能正常读取。

### 阶段 4：图片系统产品化

目标：图片成为一等数据，而不是散落在实体字段里的 source。

要做：

- 定义 `ImageAsset`。
- 封装图片选择、复制、权限处理。
- 实现图片引用查询。
- 实现删除前引用提示。
- 图库改为基于 `ImageAsset` 渲染。

验收标准：

- 图片有稳定 id。
- 同图复用有策略。
- 删除和引用关系不会乱。

### 阶段 5：质量门禁

目标：每次改动都能被自动检查。

要做：

- 加 ESLint。
- 加 Prettier。
- 加 Jest。
- 加 React Native Testing Library。
- 给 selectors、migration、actions 写首批测试。
- 配置 `npm run check`。

验收标准：

- 本地一条命令跑完检查。
- CI 可复用同一条命令。
- 首批核心逻辑有测试。

### 阶段 6：EAS 和 CI 发布链路

目标：可以稳定打开发包、预览包、正式包。

要做：

- 完善 `v0.1/eas.json`。
- 引入 `app.config.ts`。
- 配置环境变量。
- 加 GitHub Actions。
- 写 `docs/release.md`。

验收标准：

- preview 包可发给测试设备。
- production 包配置独立。
- 权限、bundle id、scheme 都明确。

### 阶段 7：产品增强

在工程骨架稳定后，再做这些能力：

- 地图视图。
- 店铺搜索。
- 标签系统。
- 统计报表。
- 数据导入导出。
- iCloud / 云端同步。
- 评分模板。
- 图片大图预览和批量管理。

验收标准：

- 每个增强功能都有独立 feature 目录。
- 不再回到单文件堆叠模式。

## 11. 首批任务清单

建议下一步按这个顺序开工：

1. 新建 `v0.1/src/types/coffee.ts`，显式定义 `Shop`、`Product`、`Checkin`、`Review`、`Diary`。
2. 新建 `v0.1/src/types/navigation.ts`，定义 route params。
3. 新建 `v0.1/src/data/seed.ts`，迁移 mock 数据。
4. 新建 `v0.1/src/data/schema.ts`，定义 `CoffeeSnapshot` 和 `schemaVersion`。
5. 新建 `v0.1/src/data/repositories/CoffeeRepository.ts`。
6. 新建 `v0.1/src/data/repositories/AsyncStorageCoffeeRepository.ts`。
7. 新建 `v0.1/src/services/images/imageReferences.ts`。
8. 新建 `v0.1/src/features/gallery/selectors.ts`。
9. 新建 `v0.1/src/features/calendar/selectors.ts`。
10. 把 `CoffeeAppPrototype.tsx` 中对应逻辑替换为 import。
11. 加 ESLint / Prettier。
12. 加 Jest，并先测试 selectors 和 migration。
13. 更新 README。

首批任务完成后，项目会进入一个比较舒服的状态：功能还没大改，但工程已经能继续长。

## 12. 不建议现在做的事

暂时不建议：

- 立即上云同步。
- 立即重写所有 UI。
- 立即引入复杂状态库。
- 立即把所有数据迁到 SQLite。
- 立即做完整 E2E。
- 立即接真实地图 SDK。

原因：

- 当前最大风险是结构复杂度，不是缺库。
- 先把边界和测试补上，后续加这些功能会更稳。

## 13. 成熟度验收表

| 维度 | 当前状态 | 目标状态 |
| --- | --- | --- |
| 入口 | 原型入口 | App 壳层 + RootNavigator |
| 页面 | 大量页面在单文件 | 按 feature 拆分 |
| 导航 | 手写 overlay 栈 | React Navigation Stack/Tab/Modal |
| 数据 | AsyncStorage 整包 JSON | Repository + schemaVersion + migration |
| 图片 | source 分散引用 | ImageAsset + 引用查询 |
| 测试 | 仅 typecheck | lint + typecheck + unit + component |
| CI | 暂无 | PR 自动检查 |
| 发布 | EAS 基础配置 | dev/preview/prod 明确分离 |
| 文档 | README 与实现不一致 | README + architecture + release |
| 权限 | 存在疑似无用权限 | 最小权限 |

## 14. 推荐执行节奏

如果一个人开发，建议节奏如下：

- 第 1 周：阶段 0 + 阶段 1 前半，先拆类型、数据、纯函数。
- 第 2 周：阶段 1 后半，拆页面和图片引用逻辑。
- 第 3 周：阶段 2，接入 React Navigation。
- 第 4 周：阶段 3，建立 repository 和 migration。
- 第 5 周：阶段 4，图片系统产品化。
- 第 6 周：阶段 5 + 阶段 6，补测试、CI、EAS、文档。

这个节奏的重点是每周都能保持 App 可运行，而不是开一个长时间不可合并的大分支。

## 15. 最重要的判断

CoffeeDairy 的产品方向是成立的：咖啡店记录、手作记录、日历和图库之间有天然关系，适合做成一个长期个人数据库。

它现在最需要的不是继续堆功能，而是把“原型里的产品直觉”提炼成“工程里稳定的结构”。先把数据、导航、图片、测试这四件事立住，后面再做地图、搜索、同步和统计，整个项目会顺很多。
