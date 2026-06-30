import {
  BadgeCheck,
  BedDouble,
  Bus,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  Clock3,
  CreditCard,
  Hotel,
  MapPin,
  Plane,
  Search,
  Share2,
  ShieldCheck,
  Ticket,
  TrainFront,
  WalletCards,
  X
} from "lucide-react";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { events } from "./data/events";
import { createMockOrder, generatePlans } from "./lib/planner";
import type { LiveEvent, OrderRecord, TicketStatus, TripPlan, TripRequest } from "./types";

const initialRequest: TripRequest = {
  eventId: events[0].id,
  fromCity: "深圳",
  people: 2,
  budget: 2600,
  ticketStatus: "secured",
  preference: "balanced"
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "short"
  }).format(new Date(date));
}

function transportIcon(type: TripPlan["outbound"]["type"]) {
  return type === "flight" ? <Plane aria-hidden="true" /> : <Bus aria-hidden="true" />;
}

function App() {
  const [query, setQuery] = useState("");
  const [selectedEventId, setSelectedEventId] = useState(initialRequest.eventId);
  const [request, setRequest] = useState<TripRequest>(initialRequest);
  const [plans, setPlans] = useState<TripPlan[]>(() => generatePlans(initialRequest));
  const [selectedPlan, setSelectedPlan] = useState<TripPlan | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [toast, setToast] = useState("");
  const [showOrders, setShowOrders] = useState(false);

  const filteredEvents = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) {
      return events;
    }

    return events.filter((event) =>
      [event.title, event.city, event.venue, event.artist, ...event.keywords].some((item) =>
        item.toLowerCase().includes(value)
      )
    );
  }, [query]);

  const selectedEvent = events.find((event) => event.id === selectedEventId) ?? events[0];
  const primaryPlan = plans.find((plan) => plan.label === "稳妥") ?? plans[0];

  function selectEvent(event: LiveEvent) {
    const nextRequest = { ...request, eventId: event.id };
    setSelectedEventId(event.id);
    setRequest(nextRequest);
    setPlans(generatePlans(nextRequest));
    setSelectedPlan(null);
  }

  function updateRequest(partial: Partial<TripRequest>) {
    setRequest((current) => ({ ...current, ...partial }));
  }

  function generate() {
    const nextRequest = { ...request, eventId: selectedEventId };
    setRequest(nextRequest);
    setPlans(generatePlans(nextRequest));
    setToast("已生成 3 个可预订方案，默认推荐稳妥方案。");
  }

  async function sharePlan(plan: TripPlan) {
    const url = `${window.location.origin}${window.location.pathname}?event=${selectedEvent.id}&plan=${plan.id}`;
    const text = `${plan.shareTitle}\n${url}`;
    await navigator.clipboard.writeText(text);
    setToast("分享链接已复制。");
  }

  function confirmBooking(plan: TripPlan) {
    const order = createMockOrder(plan, selectedEvent.title);
    setOrders((current) => [order, ...current]);
    setSelectedPlan(null);
    setShowOrders(true);
    setToast("已创建模拟订单。真实接入时这里会先验价，再跳转龙虾收银台。");
  }

  function cancelOrder(orderId: string) {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, status: "已取消" } : order))
    );
    setToast("订单已取消，退改费用已在取消前展示。");
  }

  return (
    <main className="app-shell">
      <section className="top-band" aria-labelledby="product-title">
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true">
            <Ticket />
          </div>
          <div>
            <p className="eyebrow">ToC 跨城观演 AI 出行助手</p>
            <h1 id="product-title">追光行程</h1>
          </div>
          <button className="icon-button" type="button" onClick={() => setShowOrders(true)} aria-label="查看订单">
            <ClipboardCheck />
          </button>
        </div>

        <div className="search-panel">
          <label className="search-box">
            <Search aria-hidden="true" />
            <span className="sr-only">搜索活动或城市</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索演唱会、音乐节、城市"
            />
          </label>
          <div className="signal-row" aria-label="产品边界">
            <span>
              <ShieldCheck aria-hidden="true" />
              不卖票
            </span>
            <span>
              <WalletCards aria-hidden="true" />
              交通酒店闭环
            </span>
            <span>
              <BadgeCheck aria-hidden="true" />
              退改先确认
            </span>
          </div>
        </div>
      </section>

      <section className="content-grid">
        <div className="left-rail">
          <div className="section-heading">
            <h2>热门活动</h2>
            <span>{filteredEvents.length} 场</span>
          </div>
          <div className="event-list">
            {filteredEvents.map((event) => (
              <button
                key={event.id}
                className={`event-card ${event.id === selectedEvent.id ? "is-active" : ""}`}
                type="button"
                onClick={() => selectEvent(event)}
              >
                <img src={event.image} alt={`${event.title}现场氛围`} />
                <span className="event-kind">{event.kind}</span>
                <strong>{event.title}</strong>
                <small>
                  {event.city} · {event.venue}
                </small>
              </button>
            ))}
          </div>
        </div>

        <div className="main-stage">
          <section className="event-detail" aria-labelledby="event-title">
            <div className="event-photo">
              <img src={selectedEvent.image} alt={`${selectedEvent.title}活动海报氛围`} />
              <div className="photo-badge">
                <MapPin aria-hidden="true" />
                {selectedEvent.venue}
              </div>
            </div>
            <div className="event-copy">
              <span className="event-kind inline">{selectedEvent.kind}</span>
              <h2 id="event-title">{selectedEvent.title}</h2>
              <p>{selectedEvent.artist} · {selectedEvent.city}</p>
              <div className="event-meta">
                <span>
                  <CalendarDays aria-hidden="true" />
                  {formatDate(selectedEvent.date)}
                </span>
                <span>
                  <Clock3 aria-hidden="true" />
                  {selectedEvent.startTime}-{selectedEvent.estimatedEndTime}
                </span>
              </div>
              <div className="area-strip">
                {selectedEvent.nearbyAreas.map((area) => (
                  <span key={area}>{area}</span>
                ))}
              </div>
            </div>
          </section>

          <section className="planner" aria-labelledby="planner-title">
            <div className="section-heading">
              <h2 id="planner-title">生成观演行程</h2>
              <span>机票 · 酒店 · 巴士</span>
            </div>
            <div className="form-grid">
              <label>
                出发城市
                <input
                  value={request.fromCity}
                  onChange={(event) => updateRequest({ fromCity: event.target.value })}
                />
              </label>
              <label>
                人数
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={request.people}
                  onChange={(event) => updateRequest({ people: Number(event.target.value) })}
                />
              </label>
              <label>
                总预算
                <input
                  type="number"
                  min={300}
                  value={request.budget}
                  onChange={(event) => updateRequest({ budget: Number(event.target.value) })}
                />
              </label>
              <fieldset>
                <legend>票务状态</legend>
                <div className="segmented">
                  {[
                    ["secured", "已抢到票"],
                    ["not_secured", "还没抢到"]
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={request.ticketStatus === value ? "is-selected" : ""}
                      onClick={() => updateRequest({ ticketStatus: value as TicketStatus })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <button className="primary-action" type="button" onClick={generate}>
              <Search aria-hidden="true" />
              生成 3 个方案
            </button>
          </section>

          <section className="plans" aria-labelledby="plans-title">
            <div className="section-heading">
              <h2 id="plans-title">推荐方案</h2>
              <span>默认推荐：{primaryPlan?.label}</span>
            </div>
            <div className="plan-list">
              {plans.map((plan) => (
                <article
                  key={plan.id}
                  className={`plan-card ${plan.label === "稳妥" ? "is-recommended" : ""}`}
                  data-testid={`plan-${plan.label}`}
                >
                  <div className="plan-topline">
                    <span>{plan.label}</span>
                    <strong>约 {plan.totalPrice} 元</strong>
                  </div>
                  <h3>{plan.headline}</h3>
                  <p>{plan.reason}</p>
                  <div className="timeline">
                    <div>
                      {transportIcon(plan.outbound.type)}
                      <span>去程</span>
                      <strong>{plan.outbound.departAt} → {plan.outbound.arriveAt}</strong>
                    </div>
                    <div>
                      <Hotel aria-hidden="true" />
                      <span>住宿</span>
                      <strong>{plan.hotel.name}</strong>
                    </div>
                    <div>
                      {transportIcon(plan.inbound.type)}
                      <span>返程</span>
                      <strong>{plan.inbound.departAt} → {plan.inbound.arriveAt}</strong>
                    </div>
                  </div>
                  <div className="risk-list">
                    <span>{plan.hotel.cancelPolicy}</span>
                    {plan.risks.map((risk) => (
                      <span key={risk}>{risk}</span>
                    ))}
                  </div>
                  <div className="plan-actions">
                    <button type="button" onClick={() => setSelectedPlan(plan)} data-testid={`book-${plan.label}`}>
                      查看并预订
                      <ChevronRight aria-hidden="true" />
                    </button>
                    <button type="button" className="ghost" onClick={() => sharePlan(plan)} aria-label={`分享${plan.label}方案`}>
                      <Share2 aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>

      {selectedPlan && (
        <BookingDialog
          event={selectedEvent}
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
          onConfirm={() => confirmBooking(selectedPlan)}
        />
      )}

      {showOrders && (
        <OrdersDialog
          orders={orders}
          onClose={() => setShowOrders(false)}
          onCancel={cancelOrder}
        />
      )}

      {toast && (
        <div className="toast" role="status" onAnimationEnd={() => setToast("")}>
          <Check aria-hidden="true" />
          {toast}
        </div>
      )}
    </main>
  );
}

interface BookingDialogProps {
  event: LiveEvent;
  plan: TripPlan;
  onClose: () => void;
  onConfirm: () => void;
}

function BookingDialog({ event, plan, onClose, onConfirm }: BookingDialogProps) {
  return (
    <div className="dialog-backdrop" role="presentation">
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <div className="dialog-header">
          <div>
            <p className="eyebrow">下单前确认</p>
            <h2 id="booking-title">{event.title} · {plan.label}方案</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="关闭预订确认">
            <X />
          </button>
        </div>

        <div className="checkout-summary">
          <div>
            <CircleDollarSign aria-hidden="true" />
            <span>预估总价</span>
            <strong>{plan.totalPrice} 元</strong>
          </div>
          <div>
            <BedDouble aria-hidden="true" />
            <span>酒店取消</span>
            <strong>{plan.hotel.refundable ? "可取消" : "高损取消"}</strong>
          </div>
          <div>
            <CreditCard aria-hidden="true" />
            <span>支付窗口</span>
            <strong>15 分钟</strong>
          </div>
        </div>

        <div className="detail-grid">
          <DetailBlock title="去程交通" icon={transportIcon(plan.outbound.type)}>
            <strong>{plan.outbound.title}</strong>
            <span>{plan.outbound.departAt} 到 {plan.outbound.arriveAt}</span>
            <small>{plan.outbound.refundRule}</small>
          </DetailBlock>
          <DetailBlock title="酒店房型" icon={<Hotel aria-hidden="true" />}>
            <strong>{plan.hotel.name}</strong>
            <span>{plan.hotel.room} · {plan.hotel.pricePerNight} 元/晚</span>
            <small>{plan.hotel.cancelPolicy}</small>
          </DetailBlock>
          <DetailBlock title="返程交通" icon={transportIcon(plan.inbound.type)}>
            <strong>{plan.inbound.title}</strong>
            <span>{plan.inbound.departAt} 到 {plan.inbound.arriveAt}</span>
            <small>{plan.inbound.refundRule}</small>
          </DetailBlock>
        </div>

        <div className="notice-box">
          <ShieldCheck aria-hidden="true" />
          <p>真实接入时会先调用龙虾验价/房型详情确认 offer_id，若价格变化或 offer 过期，会要求用户重新确认。</p>
        </div>

        <button className="primary-action" type="button" onClick={onConfirm}>
          <CreditCard aria-hidden="true" />
          确认并创建订单
        </button>
      </section>
    </div>
  );
}

function DetailBlock({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="detail-block">
      <div className="detail-title">
        {icon}
        {title}
      </div>
      {children}
    </div>
  );
}

interface OrdersDialogProps {
  orders: OrderRecord[];
  onClose: () => void;
  onCancel: (orderId: string) => void;
}

function OrdersDialog({ orders, onClose, onCancel }: OrdersDialogProps) {
  return (
    <div className="dialog-backdrop" role="presentation">
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="orders-title">
        <div className="dialog-header">
          <div>
            <p className="eyebrow">统一订单</p>
            <h2 id="orders-title">我的观演订单</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="关闭订单">
            <X />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <TrainFront aria-hidden="true" />
            <strong>还没有订单</strong>
            <p>从方案卡片进入预订后，这里会统一展示机票、酒店、巴士订单。</p>
          </div>
        ) : (
          <div className="order-list">
            {orders.map((order) => (
              <article key={order.id} className="order-card">
                <div>
                  <span className="order-id">{order.id}</span>
                  <h3>{order.eventTitle}</h3>
                  <p>{order.planLabel}方案 · {order.status}</p>
                </div>
                <div className="refund-panel">
                  <span>订单金额 {order.amount} 元</span>
                  <strong>取消手续费 {order.refundFee} 元</strong>
                  <small>预计可退 {order.refundableAmount} 元，确认后再取消。</small>
                </div>
                <button
                  type="button"
                  disabled={order.status === "已取消"}
                  onClick={() => onCancel(order.id)}
                >
                  {order.status === "已取消" ? "已取消" : "查看费用并取消"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
