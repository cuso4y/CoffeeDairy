# Coffee Maps

基于你的 [`Coffee Maps-v0.1.md`](/Users/cuso4/Documents/Projects/CoffeeMap/codex-version/Coffee%20Maps-v0.1.md) 搭建的跨平台 React Native 项目骨架，使用 `Expo + TypeScript + React Navigation`，目标是让 iOS 和 Android 共用同一套业务代码。

## 已实现

- 四个主入口：`Cafe / HandMade / Calendar / Gallery`
- 底部中间红色 `+` 按钮与新增记录弹层
- `Cafe` 顶部三段导航：`打卡 / 店铺 / 地图`
- `HandMade` 顶部两段导航：`评测 / 日记`
- 本地数据模型、示例种子数据、`AsyncStorage` 持久化
- `Shop / Product / Checkin / Review / Diary` 的基础详情页与编辑页
- 图片存储辅助模块 `src/lib/imageStore.ts`

## 还预留了什么

- 图片选择后的 hash 去重和引用计数删除，已经把目录与入口函数预埋好了
- 更完整的编辑器：动态参数键值对、图片标签编辑、地址选择器、图片大图预览
- 更真实的 UI：目前先以结构正确、跨平台可迭代为第一目标

## 启动

```bash
npm install
npm run start
```

然后可选：

```bash
npm run ios
npm run android
```

## 目录

- `App.tsx`：应用入口
- `src/navigation/RootNavigator.tsx`：主导航与 Modal 流
- `src/store/AppStore.tsx`：本地状态与持久化
- `src/types.ts`：核心数据结构
- `src/screens/*`：页面实现
- `src/lib/imageStore.ts`：图片存储策略入口
