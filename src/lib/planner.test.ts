import { describe, expect, it } from "vitest";
import { createMockOrder, generatePlans } from "./planner";

const baseRequest = {
  eventId: "hangzhou-pop-2026",
  fromCity: "深圳",
  people: 2,
  budget: 2600,
  ticketStatus: "secured" as const,
  preference: "balanced" as const
};

describe("planner", () => {
  it("generates three explainable concert-trip plans", () => {
    const plans = generatePlans(baseRequest);

    expect(plans).toHaveLength(3);
    expect(plans.map((plan) => plan.label)).toEqual(["省钱", "稳妥", "舒适"]);
    expect(plans.every((plan) => plan.hotel && plan.outbound && plan.inbound)).toBe(true);
    expect(plans[1].reason).toContain("预算");
  });

  it("prioritizes refundable hotels when the user has not secured a ticket", () => {
    const plans = generatePlans({ ...baseRequest, ticketStatus: "not_secured" });

    expect(plans[0].hotel.refundable).toBe(true);
    expect(plans[0].risks.join("")).toContain("还没抢到票");
  });

  it("creates an order with visible refund fee before cancellation", () => {
    const [plan] = generatePlans(baseRequest);
    const order = createMockOrder(plan, "夏夜回声杭州演唱会");

    expect(order.status).toBe("已支付待确认");
    expect(order.refundFee).toBeGreaterThan(0);
    expect(order.refundableAmount).toBe(order.amount - order.refundFee);
  });
});
