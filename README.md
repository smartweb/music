# 追光行程

ToC 跨城观演 AI 出行助手，围绕演唱会、音乐节、赛事、漫展等活动，为用户生成交通 + 酒店组合方案。

## 本地开发

```bash
npm install
npm run dev
```

## 验证

```bash
npm test
npm run build
npm audit
```

## 当前能力

- 热门活动页和活动详情。
- 输入出发城市、人数、预算、票务状态。
- 生成省钱、稳妥、舒适 3 个方案。
- 方案展示交通、酒店、总价、风险和取消政策。
- 下单前确认价格、支付窗口、offer 过期/价格变化提示。
- 模拟创建订单，取消前展示手续费和预计可退金额。
- 预留 `src/services/longxia.ts` 作为接入龙虾出行 Code Mode / REST 的边界。

