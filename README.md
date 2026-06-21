# CoffeeDairy

CoffeeDairy 是一个用于记录咖啡店探店、手作咖啡、日历轨迹和图片图库的 React Native / Expo 项目。

当前有两个工程版本：

- `v0.1/`：原型版本，保留早期 UI 和交互探索。
- `v1.0/`：按成熟化架构重写迁移的版本，作为后续主线工程。

根目录保留产品说明、架构方案、审计记录和后续规划文档。

## 根目录文档

- `CoffeeDairy-v0.1.md`：v0.1 产品说明。
- `CoffeeDairy-1.0.md`：1.0 产品方向。
- `CoffeeDairy-Mature-RN-Plan.md`：React Native 工程成熟化方案。
- `audit-issues.md`：现有问题和审计记录。

## v0.1 工程

`v0.1/` 内是当前 Expo / React Native App：

- `App.tsx`：应用入口。
- `src/prototype/`：当前活跃原型代码。
- `assets/`：App 图片资源。
- `android/`：Android 原生工程。
- `app.json`、`eas.json`、`package.json`：Expo、EAS 和 npm 配置。
- `archive/`：已归档的旧版结构。

## v1.0 工程

`v1.0/` 内是新的成熟化架构：

- `src/application/`：Provider、NavigationContainer、RootNavigator。
- `src/features/`：按业务域拆分 Coffee、Handmade、Calendar、Gallery、Compose。
- `src/data/`：schema、seed、repository。
- `src/store/`：全局状态、业务 action、selectors。
- `src/services/`：图片选择和图片引用查询。
- `src/components/common/`：通用 UI 组件。

## 启动

```bash
cd v1.0
npm install
npm run start
```

然后可选：

```bash
npm run ios
npm run android
```
