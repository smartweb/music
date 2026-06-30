export type TicketStatus = "secured" | "not_secured";

export type EventKind = "演唱会" | "音乐节" | "赛事" | "漫展";

export interface LiveEvent {
  id: string;
  title: string;
  artist: string;
  kind: EventKind;
  city: string;
  venue: string;
  date: string;
  startTime: string;
  estimatedEndTime: string;
  image: string;
  keywords: string[];
  nearbyAreas: string[];
}

export interface TripRequest {
  eventId: string;
  fromCity: string;
  people: number;
  budget: number;
  ticketStatus: TicketStatus;
  preference: "balanced" | "low_price" | "comfort";
}

export interface TransportOption {
  id: string;
  type: "flight" | "bus";
  title: string;
  departAt: string;
  arriveAt: string;
  price: number;
  refundRule: string;
  risk: "low" | "medium" | "high";
}

export interface HotelOption {
  id: string;
  name: string;
  area: string;
  room: string;
  pricePerNight: number;
  refundable: boolean;
  cancelPolicy: string;
  distanceNote: string;
}

export interface TripPlan {
  id: string;
  label: "省钱" | "稳妥" | "舒适";
  headline: string;
  reason: string;
  suitedFor: string;
  outbound: TransportOption;
  inbound: TransportOption;
  hotel: HotelOption;
  totalPrice: number;
  risks: string[];
  shareTitle: string;
}

export interface OrderRecord {
  id: string;
  planId: string;
  eventTitle: string;
  planLabel: TripPlan["label"];
  amount: number;
  status: "待支付" | "已支付待确认" | "已确认" | "已取消";
  refundFee: number;
  refundableAmount: number;
  createdAt: string;
}
