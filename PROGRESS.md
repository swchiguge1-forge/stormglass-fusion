# Progress — best-card-game-20261218-0000

Entry: **Fuse Two Beasts Into a Chimera — Stormglass Fusion: 60 Cards,
12 Apex Fusions, 6 Sky Bosses**. Blind rounds Beijing 2026-12-18 14:00 /
20:00 / 12-19 02:00 / 08:00 (final). Reward $100, top 50 paid.
Verified before build: `can_submit: true`, `entry_fee: null`,
acceptingSubmissions true, 8 submissions in field at 08:05 Beijing.

The game: a sky-isle duel where the signature system is FUSION — pick
any two beasts in hand and they become one chimera keeping BOTH
keywords at a 2-energy discount; the 12 named apex element pairs gain
a third keyword and +1/+1. 60 cards (5 elements x 9 beasts + 3 spells;
Ember BLAST / Tide FLOW / Gale SWIFT / Stone GUARD / Void DRAIN, each a
colour + shape + keyword), 6-boss campaign with rising life and deck
power, rival duels, a browsable 60-card collection, a rival AI that
fuses cheap pairs, removes threats and trades up, synthesized music
and SFX, keyboard + mouse (1-8, F, E, C, M).

Verified before submit:
- Headless simulation, 60 seeded duels vs all 6 bosses with a simple
  player bot: 41 wins / 19 losses / 0 stuck, average 8.1 turns, 141
  player fusions. Card pool counted from config: 60 cards (45 beasts,
  15 spells), 12 apex fusions, 6 bosses.
- Screenshots 1280x800 (cover fusion moment / title / victory / defeat),
  each under 256 KiB, judge-size contact sheet checked: cover reads
  APEX FUSION, Steamforge Leviathan 15/16 BLAST+FLOW+GUARD, both life
  totals (19/45 vs 22/30), both hands, energy 5/8, bosses 4/6.
- All modules pass `node --check`; main.ts hand-in run locally.

## 工具技能盘点
- 已装技能搜过：makefun（参赛流程）、earning_competition_iteration（Q/R/S/T 打法）、guizang-game（网页游戏单文件，3D 动作向，本赛为 2D 卡牌只借结构思路）、canvas-design。
- 外部技能库搜过：`npx skills find "card game"` 找到 gamedev-skills card-game（23.9K 安装）等 7 个；未安装——外部技能需安全扫描且本赛规则自带完整规格，自研设计足够，安装收益低于风险与时间。
- 算力盘过：本机 Node 模拟 + 无头 Chrome 截图；生图（media.image_gen）做封面小样；InstaBox/Kaggle T4 本赛为 2D 卡牌、无训练需求，未用（生图小样已覆盖视觉增益，T4 结论见下）。
- 实际用了什么/相关但没用的及原因：用了 makefun 技能、earning 迭代技能、生图封面小样（与程序绘制并排比后采用：生图天空岛双龙融合图作背景、程序绘制卡牌/UI 保可读，缩略图下明显胜纯程序绘制）、本机模拟与无头截图；没用 InstaBox/Kaggle T4（无 GPU 训练/生成需求，生图小样已胜出）、没装外部 card-game 技能（安全扫描成本，见上）。

## 头部对照
盲轮赛制：提交时无任何名次/分数可见，开赛 5 分钟时场内仅 8 个提交，
且规则只在每轮后给自己名次与上下各 5 名。拿不到头部截图，未对照
（原因：盲轮 + 无公开榜单截图）。以评委五条标准自对照：完整卡牌
游戏四截图齐（标题/牌桌双手牌/胜/负）、融合机制每手都是决策、
对手 GUARD/关键词可读可反制、元素色+形双编码、源码按职责分文件。

## 冠军拆解
无公开冠军可拆（盲轮，首轮 14:00 北京时间才出名次）。按同类评分类
游戏赛的胜负手拆：封面第一眼（融合横幅+15/16 奇美拉+双生命值）、
标题机制句前置+数量口径（Fuse Two Beasts Into a Chimera — 60 Cards,
12 Apex Fusions, 6 Sky Bosses）、完整性四截图、机制深度（融合保留
双关键词+12 命名配方）而非系统堆量。v1 即按决赛强度做封面与标题。

## 每版复盘
- v1（2026-12-18 开赛日建仓）：下一版怎么进奖圈——先看首轮名次区间：
  前 50 守版不动；51-300 只换封面级可见钩子（更大奇美拉特写/对手
  手牌与生命值更醒目）；301-1000 换封面构图与标题数量口径；
  1000 名外停主攻、保最高分版站赛，不拿未评版赌决赛。
  输在哪（预判）：卡牌兽形为程序绘制剪影、细节弱于纯生图卡面；
  横幅遮挡牌桌中部。已用生图背景+高饱和元素色对冲。
  T4/生图小样结论：生图小样比过并采用（背景），程序绘制保留卡牌层。
- 提交路径备忘：源包仓 init 触发系统执行风险检查（与钓鱼赛同型），
  先在 card-staging 完整建好；提交走 forge 公开仓或经用户确认后
  移入源包仓，两条路都不付费、不分享拉新。
