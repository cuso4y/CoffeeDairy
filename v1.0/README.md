# CoffeeDairy v1.0

v1.0 是 CoffeeDairy 的成熟化重写版本。它保留 v0.1 的核心产品方向，但不再沿用单文件原型结构，而是按业务域、数据层、服务层和 App 壳层拆分。

## 已实现功能

- 咖啡店：店铺列表、打卡时间线、店铺详情、商品详情、店铺/商品编辑。
- 打卡：新增、编辑、详情、关联店铺、关联商品、图片选择、删除。
- 手作：评测列表、评测详情/编辑、日记列表、日记详情/编辑。
- 日历：按月浏览，显示打卡和手作日记标记。
- 图库：按日期、类型、店铺、商品、器具、标签分组；图片预览；图片引用查询。
- 本地持久化：通过 repository 封装 `AsyncStorage`，UI 不直接读写存储。
- 数据模型：显式 `Shop / Product / Checkin / Review / Diary / ImageAsset` 类型和 `schemaVersion`。

## 架构

```text
src/
  application/
    AppProviders.tsx
    RootNavigator.tsx
  components/common/
    UI.tsx
  data/
    schema.ts
    seed.ts
    repositories/
  features/
    coffee/screens/
    handmade/screens/
    calendar/screens/
    gallery/screens/
    compose/screens/
  services/images/
    imageService.ts
    imageReferences.ts
  store/
    CoffeeStore.tsx
    selectors.ts
  theme/
    index.ts
  types/
    coffee.ts
    navigation.ts
  utils/
    date.ts
    ids.ts
```

## 开发命令

```bash
npm run start
npm run ios
npm run android
npm run typecheck
npm run build:web
npm run check
```

`npm run check` 会先执行 TypeScript 检查，再跑一次 Expo web export，用来验证 Metro 打包链路。

## 设计边界

- v1.0 使用 React Navigation 管理主导航、详情页和 modal。
- 数据层通过 `CoffeeRepository` 接口隔离，当前底层是 `AsyncStorage`，后续可替换为 SQLite。
- 图片作为 `ImageAsset` 进入数据模型，业务实体只保存 `imageId`。
- 目前只保留 CoffeeDairy 的核心工作流，不加入云同步、地图 SDK、复杂统计和账号系统。

## 后续建议

- 引入 ESLint、Prettier、Jest 和 React Native Testing Library。
- 把 `AsyncStorageCoffeeRepository` 替换或升级为 SQLite repository。
- 增加导入/导出、搜索、标签编辑和地图视图。
- 为新增打卡、新增日记、图库预览写首批组件测试。
