import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("generates plans, opens booking confirmation, and creates an order", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.clear(screen.getByLabelText("出发城市"));
    await user.type(screen.getByLabelText("出发城市"), "广州");
    await user.click(screen.getByRole("button", { name: "生成 3 个方案" }));

    expect(screen.getByText("默认推荐：稳妥")).toBeInTheDocument();
    expect(screen.getByText("把预算留给周边和应援")).toBeInTheDocument();

    const safeCard = screen.getByText("默认推荐，时间和退改更平衡").closest("article");
    expect(safeCard).not.toBeNull();
    await user.click(within(safeCard!).getByRole("button", { name: /查看并预订/ }));

    expect(screen.getByRole("dialog", { name: /稳妥方案/ })).toBeInTheDocument();
    expect(screen.getByText("下单前确认")).toBeInTheDocument();
    expect(screen.getByText(/offer_id/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "确认并创建订单" }));
    expect(screen.getByRole("dialog", { name: "我的观演订单" })).toBeInTheDocument();
    expect(screen.getByText(/取消手续费/)).toBeInTheDocument();
  });

  it("uses refundable copy for users who have not secured tickets", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "还没抢到" }));
    await user.click(screen.getByRole("button", { name: "生成 3 个方案" }));

    expect(screen.getAllByText(/还没抢到票/).length).toBeGreaterThan(0);
    expect(screen.getByText(/免费取消/)).toBeInTheDocument();
  });
});
