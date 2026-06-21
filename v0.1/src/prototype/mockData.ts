export const mockAssets = {
  shop1: require("../../assets/mock/shop-1.png"),
  shop2: require("../../assets/mock/shop-2.png"),
  shop3: require("../../assets/mock/shop-3.png"),
  coffee1: require("../../assets/mock/coffee-1.png"),
  coffee2: require("../../assets/mock/coffee-2.png"),
  gear1: require("../../assets/mock/gear-1.png")
};

export const shops = [
  {
    id: "mstand",
    name: "M Stand 上海静安店",
    address: "上海市静安区南京西路 789 号",
    city: "上海",
    province: "上海市",
    area: "静安区",
    visits: 12,
    cover: mockAssets.shop1,
    note: "门头很干净，下午光线非常好，燕麦拿铁是招牌。",
    gallery: [mockAssets.shop1, mockAssets.shop2, mockAssets.shop3, mockAssets.coffee1, mockAssets.coffee2]
  },
  {
    id: "arabica",
    name: "% Arabica 外滩店",
    address: "上海市黄浦区中山东一路",
    city: "上海",
    province: "上海市",
    area: "黄浦区",
    visits: 8,
    cover: mockAssets.shop2,
    note: "",
    gallery: [mockAssets.shop2, mockAssets.shop1, mockAssets.coffee2]
  },
  {
    id: "peets",
    name: "Peet's Coffee 国金中心店",
    address: "上海市浦东新区世纪大道",
    city: "上海",
    province: "上海市",
    area: "浦东新区",
    visits: 5,
    cover: mockAssets.shop3,
    note: "",
    gallery: [mockAssets.shop3, mockAssets.shop1, mockAssets.coffee1]
  },
  {
    id: "manner",
    name: "Manner Coffee 陕西南路店",
    address: "上海市徐汇区陕西南路",
    city: "上海",
    province: "上海市",
    area: "徐汇区",
    visits: 7,
    cover: mockAssets.shop1,
    note: "",
    gallery: [mockAssets.shop1, mockAssets.coffee1, mockAssets.shop2]
  },
  {
    id: "grid",
    name: "Grid Coffee 愚园路店",
    address: "上海市长宁区愚园路",
    city: "上海",
    province: "上海市",
    area: "长宁区",
    visits: 3,
    cover: mockAssets.shop3,
    note: "",
    gallery: [mockAssets.shop3, mockAssets.coffee2, mockAssets.shop2]
  }
];

export const products = [
  { id: "latte", shopId: "mstand", name: "拿铁", price: "¥36", purchases: 8, cover: mockAssets.coffee1, tags: ["经典奶咖", "推荐"], gallery: [mockAssets.shop1, mockAssets.shop2, mockAssets.shop3, mockAssets.coffee1, mockAssets.coffee2] },
  { id: "oat", shopId: "mstand", name: "燕麦拿铁", price: "¥38", purchases: 6, cover: mockAssets.coffee2, tags: [], gallery: [mockAssets.coffee2, mockAssets.coffee1, mockAssets.shop1] },
  { id: "dirty", shopId: "mstand", name: "Dirty", price: "¥34", purchases: 4, cover: mockAssets.coffee1, tags: [], gallery: [mockAssets.coffee1, mockAssets.shop3] }
];

export const checkins = [
  {
    id: "c1",
    date: "2026-05-20",
    time: "10:30",
    month: "2026年5月",
    shopId: "mstand",
    productIds: ["latte", "oat"],
    gallery: [mockAssets.coffee1, mockAssets.shop1, mockAssets.coffee2, mockAssets.shop2],
    note: "环境很好，拿铁奶香顺滑，豆子香气不错，整体很满意。"
  },
  {
    id: "c2",
    date: "2026-05-18",
    time: "14:45",
    month: "2026年5月",
    shopId: "peets",
    productIds: ["dirty"],
    gallery: [mockAssets.shop3, mockAssets.coffee1],
    note: "吧台动线清晰，适合短暂停留。"
  },
  {
    id: "c3",
    date: "2026-05-15",
    time: "09:20",
    month: "2026年5月",
    shopId: "arabica",
    productIds: ["oat"],
    gallery: [mockAssets.shop2, mockAssets.coffee2],
    note: "早晨的外滩光线很好，店里人不多。"
  },
  {
    id: "c4",
    date: "2026-04-28",
    time: "11:10",
    month: "2026年4月",
    shopId: "manner",
    productIds: ["latte"],
    gallery: [mockAssets.shop1, mockAssets.coffee1],
    note: "点单很快，奶香偏重。"
  }
];

export const reviewCategories = [
  { id: "gear", label: "器具评测", count: 5 },
  { id: "beans", label: "咖啡豆评测", count: 12 },
  { id: "liquid", label: "咖啡液评测", count: 6 },
  { id: "powder", label: "咖啡粉评测", count: 4 },
  { id: "drink", label: "成品咖啡评测", count: 3 }
];

export const reviews = [
  {
    id: "timemore-c3",
    name: "Timemore C3 磨豆器",
    brand: "Timemore",
    category: "器具评测",
    channel: "天猫 Timemore 官方店",
    price: "¥399",
    date: "2026-03-15",
    cover: mockAssets.gear1,
    note: "做工扎实，研磨均匀，性价比高。",
    ratings: [
      ["外观设计", 5],
      ["易用程度", 5],
      ["清洁难度", 4],
      ["性价比", 5],
      ["推荐度", 5]
    ]
  },
  {
    id: "ethiopia-beans",
    name: "埃塞俄比亚 日晒",
    brand: "日晒豆",
    category: "咖啡豆评测",
    channel: "本地烘焙店",
    price: "¥88",
    date: "2026-03-20",
    cover: mockAssets.coffee2,
    note: "莓果调性清楚，入口甜感明显，适合手冲。",
    ratings: [
      ["香气", 5],
      ["甜感", 5],
      ["干净度", 4],
      ["层次", 4],
      ["推荐度", 5]
    ]
  },
  {
    id: "cold-brew-liquid",
    name: "冷萃咖啡液",
    brand: "咖啡液",
    category: "咖啡液评测",
    channel: "便利店",
    price: "¥19",
    date: "2026-04-02",
    cover: mockAssets.coffee1,
    note: "方便快速，浓度稳定，适合加奶。",
    ratings: [
      ["便利性", 5],
      ["浓度", 4],
      ["甜感", 3],
      ["性价比", 4],
      ["推荐度", 4]
    ]
  },
  {
    id: "brew-powder",
    name: "挂耳咖啡粉",
    brand: "挂耳",
    category: "咖啡粉评测",
    channel: "线上店铺",
    price: "¥49",
    date: "2026-04-12",
    cover: mockAssets.shop2,
    note: "香气直接，萃取稳定，适合办公室。",
    ratings: [
      ["香气", 4],
      ["稳定性", 4],
      ["易用程度", 5],
      ["性价比", 4],
      ["推荐度", 4]
    ]
  },
  {
    id: "ready-drink",
    name: "成品拿铁",
    brand: "即饮咖啡",
    category: "成品咖啡评测",
    channel: "超市",
    price: "¥16",
    date: "2026-04-18",
    cover: mockAssets.coffee1,
    note: "奶味偏重，甜度适中，冰饮更合适。",
    ratings: [
      ["风味", 4],
      ["甜度", 4],
      ["便利性", 5],
      ["性价比", 3],
      ["推荐度", 4]
    ]
  }
];

export const diaries = [
  {
    id: "d1",
    date: "2026-05-20",
    time: "10:30",
    title: "埃塞俄比亚 日晒",
    combo: "Timemore C3 + V60",
    bean: "埃塞俄比亚 日晒",
    gear: "Timemore C3 磨豆器",
    method: "V60 手冲壶",
    gallery: [mockAssets.shop1, mockAssets.coffee1, mockAssets.shop2, mockAssets.coffee2],
    note: "今天的豆子香气很饱满，水果调性明显，口感干净，甜感好。"
  },
  {
    id: "d2",
    date: "2026-05-18",
    time: "09:00",
    title: "哥伦比亚 水洗",
    combo: "Cafelat Robot + 磨杯",
    bean: "哥伦比亚 水洗",
    gear: "Robot 浓缩机",
    method: "浓缩",
    gallery: [mockAssets.coffee2, mockAssets.shop3],
    note: "口感扎实，回甘明显。"
  },
  {
    id: "d3",
    date: "2026-05-15",
    time: "15:20",
    title: "云南 日晒",
    combo: "手冲壶 + 滤纸",
    bean: "云南 日晒",
    gear: "手冲壶",
    method: "V60",
    gallery: [mockAssets.coffee1, mockAssets.shop1],
    note: "香气讨喜，层次柔和。"
  }
];

export const galleryGroups = [
  { title: "2026年5月", items: [mockAssets.coffee2, mockAssets.shop1, mockAssets.coffee1, mockAssets.shop2, mockAssets.shop3, mockAssets.gear1] },
  { title: "2026年4月", items: [mockAssets.shop1, mockAssets.shop2, mockAssets.shop3, mockAssets.coffee1, mockAssets.coffee2] }
];
