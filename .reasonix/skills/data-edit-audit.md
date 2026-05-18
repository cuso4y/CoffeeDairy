---
name: data-edit-audit
description: 审查每个页面：所有展示的数据是否有对应的编辑入口，确保没有只读不可改的字段
runAs: subagent
---

审查 `src/prototype/CoffeeAppPrototype.tsx` 中每个页面（DetailPage / EditPage 配对），输出一张清单。

对每个 DetailPage，检查：
1. 显示了哪些数据字段
2. 对应的 EditPage 是否有这些字段的编辑控件
3. 如果 DetailPage 显示了一个字段但 EditPage 没有对应的编辑入口 → 标记为缺失

对每个 EditPage，检查：
1. 提供了哪些编辑控件
2. 对应的 DetailPage 是否能显示出这些数据
3. 如果 EditPage 有编辑控件但 DetailPage 没有显示 → 标记为缺失

涉及的页面配对：
- ShopDetailPage ↔ ShopEditPage
- ProductDetailPage ↔ ProductEditPage  
- CheckinDetailPage ↔ CheckinEditPage
- ReviewDetailPage ↔ ReviewEditPage
- DiaryDetailPage ↔ DiaryEditPage

输出格式：
```
### [页面] 缺失项
- **字段**：xxx
- **DetailPage 显示**：有/无（行号）
- **EditPage 编辑**：有/无（行号）
- **建议**：具体如何补
```
