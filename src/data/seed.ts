import { AppState } from "../types";

export const seedState: AppState = {
  shops: [
    {
      token: "shop-sora",
      name: "Sora Coffee",
      address: {
        province: "上海",
        city: "上海",
        detail: "徐汇区天平路 18 号",
        latitude: 31.2104,
        longitude: 121.4372
      },
      note: "门头很干净，下午光线非常好。",
      titleImage: undefined,
      manualGallery: [],
      createdAt: "2026-05-01T10:00:00.000Z"
    },
    {
      token: "shop-roast",
      name: "Roast Archive",
      address: {
        province: "浙江",
        city: "杭州",
        detail: "上城区中山南路 68 号",
        latitude: 30.2396,
        longitude: 120.1738
      },
      note: "豆单很完整，适合做长期记录。",
      titleImage: undefined,
      manualGallery: [],
      createdAt: "2026-04-22T09:30:00.000Z"
    }
  ],
  products: [
    {
      token: "product-sora-latte",
      shopToken: "shop-sora",
      name: "燕麦拿铁",
      price: 34,
      note: "奶泡细腻，尾段有坚果调。",
      tags: ["经典奶咖", "推荐"],
      image: undefined,
      manualGallery: [],
      createdAt: "2026-05-01T10:10:00.000Z"
    },
    {
      token: "product-roast-espresso",
      shopToken: "shop-roast",
      name: "SOE 浓缩",
      price: 26,
      note: "酸甜明亮，尾韵干净。",
      tags: ["意式", "推荐"],
      image: undefined,
      manualGallery: [],
      createdAt: "2026-04-22T09:40:00.000Z"
    }
  ],
  checkins: [
    {
      token: "checkin-001",
      visitedAt: "2026-05-11T08:30:00.000Z",
      shopToken: "shop-sora",
      productTokens: ["product-sora-latte"],
      note: "早上来店里坐了半小时，燕麦拿铁入口顺滑，适合通勤前放空。",
      images: [
        {
          path: "mock-checkin-sora-1.jpg",
          tags: ["店景"],
          createdAt: "2026-05-11T08:32:00.000Z"
        }
      ]
    },
    {
      token: "checkin-002",
      visitedAt: "2026-05-06T13:15:00.000Z",
      shopToken: "shop-roast",
      productTokens: ["product-roast-espresso"],
      note: "SOE 浓缩甜感不错，想下次再试冰美式。",
      images: [
        {
          path: "mock-checkin-roast-1.jpg",
          tags: ["商品名"],
          linkedProductToken: "product-roast-espresso",
          createdAt: "2026-05-06T13:18:00.000Z"
        }
      ]
    }
  ],
  reviews: [
    {
      token: "review-kettle-001",
      category: "器具",
      subCategory: "手冲壶",
      name: "Buono Drip Kettle",
      brand: "Hario",
      ratings: {
        易用性: 5,
        品质做工: 5,
        清洁难度: 4,
        性价比: 4,
        推荐度: 5
      },
      purchase: {
        channel: "淘宝",
        price: 298,
        purchasedAt: "2026-03-10"
      },
      note: "细嘴稳定，练控水很舒服。",
      gallery: [],
      createdAt: "2026-03-10T10:00:00.000Z"
    },
    {
      token: "review-bean-001",
      category: "咖啡豆",
      name: "耶加雪菲 G1",
      brand: "Roast Archive",
      beanType: "单品",
      roastLevel: "浅",
      origin: "埃塞俄比亚",
      ratings: {
        气味: 5,
        浓缩: 4,
        手冲: 5,
        整体评价: 5
      },
      purchase: {
        channel: "门店购买",
        price: 96,
        purchasedAt: "2026-05-05"
      },
      note: "茉莉花和佛手柑特别明显。",
      gallery: [],
      createdAt: "2026-05-05T12:00:00.000Z"
    }
  ],
  diaries: [
    {
      token: "diary-001",
      brewedAt: "2026-05-12T07:40:00.000Z",
      reviewTokens: ["review-kettle-001", "review-bean-001"],
      beanToken: "review-bean-001",
      gearToken: "review-kettle-001",
      parameters: [
        { key: "水温", value: "92°C" },
        { key: "粉量", value: "15g" },
        { key: "水量", value: "240ml" }
      ],
      note: "前段花香很好，尾段有一点茶感。",
      images: [
        {
          path: "mock-diary-1.jpg",
          tags: ["手冲过程"],
          createdAt: "2026-05-12T07:45:00.000Z"
        }
      ]
    }
  ]
};
