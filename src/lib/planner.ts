import { events } from "../data/events";
import type { HotelOption, OrderRecord, TransportOption, TripPlan, TripRequest } from "../types";

const cityAirportCodes: Record<string, string> = {
  深圳: "SZX",
  广州: "CAN",
  北京: "PEK",
  上海: "SHA",
  杭州: "HGH",
  成都: "CTU",
  南京: "NKG",
  武汉: "WUH"
};

const cityDistanceFactor: Record<string, number> = {
  深圳: 1.18,
  广州: 1.08,
  北京: 1.28,
  上海: 0.92,
  杭州: 0.86,
  成都: 1.05,
  南京: 0.82,
  武汉: 0.96
};

function factorForCity(city: string) {
  return cityDistanceFactor[city] ?? 1;
}

function airportForCity(city: string) {
  return cityAirportCodes[city] ?? city.slice(0, 3).toUpperCase();
}

function makeTransport(
  id: string,
  type: TransportOption["type"],
  fromCity: string,
  toCity: string,
  departAt: string,
  arriveAt: string,
  basePrice: number,
  risk: TransportOption["risk"]
): TransportOption {
  const code = `${airportForCity(fromCity)}-${airportForCity(toCity)}`;
  return {
    id,
    type,
    title: type === "flight" ? `${code} 直飞优选` : `${fromCity}-${toCity} 城际巴士`,
    departAt,
    arriveAt,
    price: Math.round(basePrice * factorForCity(fromCity)),
    refundRule:
      type === "flight"
        ? "起飞前退改以航司规则为准，下单前需验价确认。"
        : "发车前按阶梯手续费退票，下单前展示每张票可退金额。",
    risk
  };
}

function hotelSet(eventCity: string, ticketStatus: TripRequest["ticketStatus"]): HotelOption[] {
  const mustRefund = ticketStatus === "not_secured";

  return [
    {
      id: "hotel-low",
      name: `${eventCity}地铁沿线轻住酒店`,
      area: "地铁换乘圈",
      room: "舒适大床房",
      pricePerNight: 328,
      refundable: true,
      cancelPolicy: "入住前一天 18:00 前免费取消，适合票前锁定。",
      distanceNote: "离场馆约 6-8 站地铁，散场要预留排队进站时间。"
    },
    {
      id: "hotel-safe",
      name: `${eventCity}场馆生活圈精选酒店`,
      area: "场馆周边 3 公里",
      room: "高级双床房",
      pricePerNight: mustRefund ? 568 : 498,
      refundable: true,
      cancelPolicy: "活动当天中午前可低损取消，晚到保留需备注。",
      distanceNote: "散场后可步行或短途车程返回，适合不想折腾。"
    },
    {
      id: "hotel-comfort",
      name: `${eventCity}演出夜景酒店`,
      area: "核心商圈",
      room: "行政大床房",
      pricePerNight: mustRefund ? 868 : 788,
      refundable: !mustRefund,
      cancelPolicy: mustRefund
        ? "该产品取消损失较高，未抢到票时不作为默认推荐。"
        : "入住前 6 小时内不可免费取消，下单前需二次确认。",
      distanceNote: "打车或地铁均可达，价格更高但休息体验更稳。"
    }
  ];
}

function riskCopy(outbound: TransportOption, inbound: TransportOption, hotel: HotelOption, ticketStatus: TripRequest["ticketStatus"]) {
  const risks: string[] = [];

  if (outbound.risk !== "low") {
    risks.push("去程到达留给入场的缓冲偏少，建议提前一天到或改早班。");
  }

  if (inbound.risk === "high") {
    risks.push("演出散场后当晚返程风险高，默认建议住一晚。");
  }

  if (!hotel.refundable) {
    risks.push("酒店取消损失较高，下单前确认票务和同行人安排。");
  }

  if (ticketStatus === "not_secured" && hotel.refundable) {
    risks.push("你还没抢到票，已优先选择可取消酒店，记得关注最晚取消时间。");
  }

  return risks;
}

export function generatePlans(request: TripRequest): TripPlan[] {
  const event = events.find((item) => item.id === request.eventId) ?? events[0];
  const hotels = hotelSet(event.city, request.ticketStatus);
  const multiplier = Math.max(1, request.people);
  const returnNextDay = event.estimatedEndTime >= "22:00";

  const outboundOptions = [
    makeTransport("out-low", "bus", request.fromCity, event.city, "07:20", "14:05", 180, "medium"),
    makeTransport("out-safe", "flight", request.fromCity, event.city, "09:10", "11:25", 620, "low"),
    makeTransport("out-comfort", "flight", request.fromCity, event.city, "前一日 20:15", "前一日 22:20", 740, "low")
  ];

  const inboundOptions = [
    makeTransport("in-low", returnNextDay ? "bus" : "flight", event.city, request.fromCity, "次日 08:40", "次日 15:10", 210, "medium"),
    makeTransport("in-safe", "flight", event.city, request.fromCity, "次日 11:30", "次日 13:50", 650, "low"),
    makeTransport("in-comfort", "flight", event.city, request.fromCity, "次日 14:20", "次日 16:35", 780, "low")
  ];

  const definitions = [
    {
      id: "low",
      label: "省钱" as const,
      headline: "把预算留给周边和应援",
      outbound: outboundOptions[0],
      inbound: inboundOptions[0],
      hotel: hotels[0],
      suitedFor: "适合预算敏感、能接受多一点路程的用户。"
    },
    {
      id: "safe",
      label: "稳妥" as const,
      headline: "默认推荐，时间和退改更平衡",
      outbound: outboundOptions[1],
      inbound: inboundOptions[1],
      hotel: hotels[1],
      suitedFor: "适合第一次去这座城市看演出、希望少踩坑的用户。"
    },
    {
      id: "comfort",
      label: "舒适" as const,
      headline: "少赶路，演出前后都更从容",
      outbound: outboundOptions[2],
      inbound: inboundOptions[2],
      hotel: hotels[2],
      suitedFor: "适合预算充足、多人同行或想把体验放在第一位的用户。"
    }
  ];

  return definitions.map((item) => {
    const totalPrice = Math.round((item.outbound.price + item.inbound.price + item.hotel.pricePerNight) * multiplier);
    const overBudget = totalPrice > request.budget;
    const budgetCopy = overBudget
      ? `总价约 ${totalPrice} 元，超出预算 ${totalPrice - request.budget} 元，需要你确认是否接受。`
      : `总价约 ${totalPrice} 元，在你的预算内。`;

    return {
      id: `${event.id}-${item.id}`,
      label: item.label,
      headline: item.headline,
      reason: `${budgetCopy}${item.hotel.refundable ? "酒店可退，适合演出票不确定时先锁定。" : "酒店位置和体验更好，但取消成本更高。"}`,
      suitedFor: item.suitedFor,
      outbound: item.outbound,
      inbound: item.inbound,
      hotel: item.hotel,
      totalPrice,
      risks: riskCopy(item.outbound, item.inbound, item.hotel, request.ticketStatus),
      shareTitle: `${event.title}${item.label}观演行程：${request.fromCity}出发，约 ${totalPrice} 元`
    };
  });
}

export function createMockOrder(plan: TripPlan, eventTitle: string): OrderRecord {
  const refundFee = plan.hotel.refundable ? 38 : Math.round(plan.totalPrice * 0.18);
  return {
    id: `CT${Date.now().toString().slice(-8)}`,
    planId: plan.id,
    eventTitle,
    planLabel: plan.label,
    amount: plan.totalPrice,
    status: "已支付待确认",
    refundFee,
    refundableAmount: Math.max(0, plan.totalPrice - refundFee),
    createdAt: new Date().toISOString()
  };
}
