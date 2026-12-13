# OpenTask Network

**Proof of Intelligence: AI Ideathon · Build a Subnet**

**多个 AI 竞争分工方案，十个陌生人合作交付。** 客户只委托一支团队执行。下一单复用成果时，模块作者可以收取约定的授权费，也可以拒绝。

Miner 提交分工、依赖、报价与验收条件，Validator 重放验证，参与者可保留模块的后续授权权益。

[交互原型](https://opentask-poi-2026.sharp-ridge-0206.chatgpt.site/) · [完整提案](https://opentask-poi-2026.sharp-ridge-0206.chatgpt.site/proposal/) · [Demo Deck](https://opentask-poi-2026.sharp-ridge-0206.chatgpt.site/deck/)

## 本地运行

下载或克隆仓库，直接打开 index.html。无需安装依赖或提供密钥。运行测试需要 Node.js 20 或更新版本。

~~~sh
node --test engine.test.cjs
~~~

## 复现首单

1. 点击发布需求。比较两份计划，运行 Validator 预检，检查漏掉来源页码的低价方案为何出局。
2. 开放报名。以林舟身份通过小测，体验抽签、拒领顺延与确认，再模拟其余九人加入。
3. 查看八人生产与两人检查的交接。模拟引用错页，确认硬性条件不满足时计零分。修正并重新验收。
4. 结算后进入第二单。比较重新开发与授权复用，移除一项授权，观察系统在八种资源组合中重新选择。

## 实现边界

- planning.js 实现任务依赖、预算和最长路径工期校验，以及固定种子的新人抽签。
- engine.js 对照内置参考数据检查数值和页码，并重放模块授权、成本与工期。
- app.js、index.html、style.css 提供中文交互界面。engine.test.cjs 覆盖 30 项回归测试。
- 评分通过硬性条件后计算，正确率占 60 分、预算节省率占 25 分、工期节省率占 15 分。该分数只评价计划。
- 本仓库是可运行的机制原型。所有案例和金额均为模拟，使用本地规则代替大模型，未连接 Bittensor 主网、真实支付或外部身份系统。
