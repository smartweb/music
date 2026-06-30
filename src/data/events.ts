import type { LiveEvent } from "../types";

export const events: LiveEvent[] = [
  {
    id: "hangzhou-pop-2026",
    title: "夏夜回声杭州演唱会",
    artist: "热门华语歌手",
    kind: "演唱会",
    city: "杭州",
    venue: "杭州奥体中心体育场",
    date: "2026-08-16",
    startTime: "19:30",
    estimatedEndTime: "22:30",
    image:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80",
    keywords: ["杭州演唱会", "奥体中心", "散场住宿"],
    nearbyAreas: ["奥体博览城", "钱江世纪城", "江陵路地铁沿线"]
  },
  {
    id: "chengdu-rock-2026",
    title: "热浪草坪音乐节成都站",
    artist: "独立乐队拼盘",
    kind: "音乐节",
    city: "成都",
    venue: "成都非遗博览园",
    date: "2026-09-05",
    startTime: "15:00",
    estimatedEndTime: "22:10",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
    keywords: ["成都音乐节", "非遗博览园", "两天一晚"],
    nearbyAreas: ["光华大道", "青羊万达", "中坝地铁沿线"]
  },
  {
    id: "shanghai-final-2026",
    title: "上海夏季冠军赛决赛",
    artist: "城市电竞联赛",
    kind: "赛事",
    city: "上海",
    venue: "梅赛德斯-奔驰文化中心",
    date: "2026-07-18",
    startTime: "18:30",
    estimatedEndTime: "22:45",
    image:
      "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80",
    keywords: ["上海赛事", "梅奔", "浦东住宿"],
    nearbyAreas: ["世博滨江", "耀华路地铁沿线", "陆家嘴换乘圈"]
  }
];
