import { CoffeeSnapshot } from "../types/coffee";

export const mockAssets = {
  shop1: require("../../assets/mock/shop-1.png"),
  shop2: require("../../assets/mock/shop-2.png"),
  shop3: require("../../assets/mock/shop-3.png"),
  coffee1: require("../../assets/mock/coffee-1.png"),
  coffee2: require("../../assets/mock/coffee-2.png"),
  gear1: require("../../assets/mock/gear-1.png")
};

const now = "2026-05-20T10:30:00.000Z";

export const seedSnapshot: CoffeeSnapshot = {
  schemaVersion: 1,
  images: [
    { id: "img-shop-1", source: mockAssets.shop1, title: "M Stand 门店", tags: ["店景", "上海"], kind: "shop", createdAt: now, updatedAt: now },
    { id: "img-shop-2", source: mockAssets.shop2, title: "% Arabica 外滩", tags: ["店景", "外滩"], kind: "shop", createdAt: now, updatedAt: now },
    { id: "img-shop-3", source: mockAssets.shop3, title: "Peet's 吧台", tags: ["店景", "吧台"], kind: "shop", createdAt: now, updatedAt: now },
    { id: "img-coffee-1", source: mockAssets.coffee1, title: "拿铁", tags: ["商品名", "奶咖"], kind: "coffee", createdAt: now, updatedAt: now },
    { id: "img-coffee-2", source: mockAssets.coffee2, title: "燕麦拿铁", tags: ["商品名", "推荐"], kind: "coffee", createdAt: now, updatedAt: now },
    { id: "img-gear-1", source: mockAssets.gear1, title: "Timemore C3", tags: ["器具", "手作"], kind: "gear", createdAt: now, updatedAt: now }
  ],
  shops: [
    {
      id: "mstand",
      name: "M Stand 上海静安店",
      address: "上海市静安区南京西路 789 号",
      city: "上海",
      province: "上海市",
      area: "静安区",
      visits: 12,
      coverImageId: "img-shop-1",
      imageIds: ["img-shop-1", "img-shop-2", "img-shop-3", "img-coffee-1", "img-coffee-2"],
      note: "门头很干净，下午光线非常好，燕麦拿铁是招牌。",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "arabica",
      name: "% Arabica 外滩店",
      address: "上海市黄浦区中山东一路",
      city: "上海",
      province: "上海市",
      area: "黄浦区",
      visits: 8,
      coverImageId: "img-shop-2",
      imageIds: ["img-shop-2", "img-shop-1", "img-coffee-2"],
      note: "临江视野很好，适合把外滩散步和咖啡记录放在一起。",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "peets",
      name: "Peet's Coffee 国金中心店",
      address: "上海市浦东新区世纪大道",
      city: "上海",
      province: "上海市",
      area: "浦东新区",
      visits: 5,
      coverImageId: "img-shop-3",
      imageIds: ["img-shop-3", "img-coffee-1"],
      note: "吧台动线清晰，适合短暂停留。",
      createdAt: now,
      updatedAt: now
    }
  ],
  products: [
    { id: "latte", shopId: "mstand", name: "拿铁", price: "¥36", purchases: 8, coverImageId: "img-coffee-1", imageIds: ["img-coffee-1", "img-shop-1"], tags: ["经典奶咖", "推荐"], createdAt: now, updatedAt: now },
    { id: "oat", shopId: "mstand", name: "燕麦拿铁", price: "¥38", purchases: 6, coverImageId: "img-coffee-2", imageIds: ["img-coffee-2", "img-shop-1"], tags: ["燕麦奶"], createdAt: now, updatedAt: now },
    { id: "dirty", shopId: "peets", name: "Dirty", price: "¥34", purchases: 4, coverImageId: "img-coffee-1", imageIds: ["img-coffee-1", "img-shop-3"], tags: ["浓缩"], createdAt: now, updatedAt: now }
  ],
  checkins: [
    {
      id: "c1",
      date: "2026-05-20",
      time: "10:30",
      shopId: "mstand",
      shopSnapshotName: "M Stand 上海静安店",
      productIds: ["latte", "oat"],
      imageIds: ["img-coffee-1", "img-shop-1", "img-coffee-2"],
      imageRefs: [
        { imageId: "img-coffee-1", tags: ["商品名"], linkedProductId: "latte", createdAt: now },
        { imageId: "img-shop-1", tags: ["店景"], createdAt: now },
        { imageId: "img-coffee-2", tags: ["商品名"], linkedProductId: "oat", createdAt: now }
      ],
      note: "环境很好，拿铁奶香顺滑，豆子香气不错，整体很满意。",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "c2",
      date: "2026-05-18",
      time: "14:45",
      shopId: "peets",
      shopSnapshotName: "Peet's Coffee 国金中心店",
      productIds: ["dirty"],
      imageIds: ["img-shop-3", "img-coffee-1"],
      imageRefs: [
        { imageId: "img-shop-3", tags: ["店景"], createdAt: now },
        { imageId: "img-coffee-1", tags: ["商品名"], linkedProductId: "dirty", createdAt: now }
      ],
      note: "吧台动线清晰，适合短暂停留。",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "c3",
      date: "2026-05-15",
      time: "09:20",
      shopId: "arabica",
      shopSnapshotName: "% Arabica 外滩店",
      productIds: ["oat"],
      imageIds: ["img-shop-2", "img-coffee-2"],
      imageRefs: [
        { imageId: "img-shop-2", tags: ["店景"], createdAt: now },
        { imageId: "img-coffee-2", tags: ["商品名"], linkedProductId: "oat", createdAt: now }
      ],
      note: "早晨的外滩光线很好，店里人不多。",
      createdAt: now,
      updatedAt: now
    }
  ],
  reviews: [
    {
      id: "timemore-c3",
      name: "Timemore C3 磨豆器",
      brand: "Timemore",
      category: "器具评测",
      channel: "天猫 Timemore 官方店",
      channelLink: "",
      price: "¥399",
      date: "2026-03-15",
      coverImageId: "img-gear-1",
      imageIds: ["img-gear-1"],
      note: "做工扎实，研磨均匀，性价比高。",
      ratings: [["外观设计", 5], ["易用程度", 5], ["清洁难度", 4], ["性价比", 5], ["推荐度", 5]],
      createdAt: now,
      updatedAt: now
    },
    {
      id: "ethiopia-beans",
      name: "埃塞俄比亚 日晒",
      brand: "日晒豆",
      category: "咖啡豆评测",
      channel: "本地烘焙店",
      channelLink: "",
      price: "¥88",
      date: "2026-03-20",
      coverImageId: "img-coffee-2",
      imageIds: ["img-coffee-2"],
      note: "莓果调性清楚，入口甜感明显，适合手冲。",
      ratings: [["香气", 5], ["甜感", 5], ["干净度", 4], ["层次", 4], ["推荐度", 5]],
      createdAt: now,
      updatedAt: now
    }
  ],
  diaries: [
    {
      id: "d1",
      date: "2026-05-20",
      time: "10:30",
      title: "埃塞俄比亚 日晒",
      combo: "Timemore C3 + V60",
      bean: "埃塞俄比亚 日晒",
      gear: "Timemore C3 磨豆器",
      reviewIds: ["ethiopia-beans", "timemore-c3"],
      beanReviewId: "ethiopia-beans",
      gearReviewId: "timemore-c3",
      method: "V60 手冲壶",
      imageIds: ["img-shop-1", "img-coffee-1", "img-gear-1"],
      imageRefs: [
        { imageId: "img-shop-1", tags: ["手冲过程"], createdAt: now },
        { imageId: "img-coffee-1", tags: ["咖啡豆"], linkedReviewId: "ethiopia-beans", createdAt: now },
        { imageId: "img-gear-1", tags: ["器具"], linkedReviewId: "timemore-c3", createdAt: now }
      ],
      note: "今天的豆子香气很饱满，水果调性明显，口感干净，甜感好。",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "d2",
      date: "2026-05-18",
      time: "09:00",
      title: "哥伦比亚 水洗",
      combo: "Cafelat Robot + 磨杯",
      bean: "哥伦比亚 水洗",
      gear: "Robot 浓缩机",
      reviewIds: [],
      beanReviewId: "",
      gearReviewId: "",
      method: "浓缩",
      imageIds: ["img-coffee-2", "img-shop-3"],
      imageRefs: [
        { imageId: "img-coffee-2", tags: ["成品"], createdAt: now },
        { imageId: "img-shop-3", tags: ["手冲过程"], createdAt: now }
      ],
      note: "口感扎实，回甘明显。",
      createdAt: now,
      updatedAt: now
    }
  ]
};
