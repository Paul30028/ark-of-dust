# 《应许之尘》（Ark of Dust）商业设计文档与里程碑路线图

## 1. 核心定位与设计支柱
- **游戏类型**：2D 黑暗史诗策略生存 Roguelike（Next.js App Router + TypeScript + Tailwind CSS + Framer Motion + Web Audio API）。
- **核心支柱**：
  1. **《暗黑地牢》站位与灵性试炼**：4 人战阵（1–4 号位），技能受站位限制并支持强拉/击退/自我位移；灵性压力满 100 触发先知觉醒（圣灵充满）或信仰崩溃（旷野怨言）。
  2. **《杀戮尖塔》事件驱动圣物连锁**：16 件圣物分为**火柱灼烧流（`FIRE_PILLAR`）**、**殉道反伤流（`MARTYR_REFLECT`）**、**号角圣咏流（`SHOFAR_ECHO`）**三大流派，围绕回合开始、施加灼烧、技能计数、受压峰值与约柜神迹触发联动。
  3. **《冰汽时代》律法抉择**：8 项旷野律法事件以生命/灵压代价换取随机圣物、神术 `+1` 淬炼或永久攻击加成，受十灾高阶词缀放大风险。

## 2. 技术架构规范（逻辑与表现分离）
- **`src/game/`（纯 TypeScript 游戏核心）**：
  - `src/game/combat/types.ts`：技能、单位、状态（`BURN` / `POISON` / `SHIELD` / `BLESSING` / `STUN`）、圣物与日志结构定义。
  - `src/game/combat/CombatEngine.ts`：纯状态机战斗引擎，统一结算每回合英雄单次行动权（`actedHeroIds`）、约柜三大主动神迹、站位重排与立石免费调位、圣物事件连锁、眩晕（`STUN`）与敌方多阶段意图循环。
  - `src/game/combat/entities.ts`：8 名英雄与对应技能池及祭坛 `+1` 淬炼升级逻辑（`upgradeSkill`）。
  - `src/game/combat/relics.ts`：16 件圣物定义与流派标签。
  - `src/game/run/expeditionMap.ts`：三历史章节 6 层程序化分支地图与 8 项律法事件库。
  - `src/game/run/encounters.ts`：一至三章普通变体遭遇、独立精英战（Elite）与多阶段首领战，随十灾等级（Lv.0–9）缩放数值。
  - `src/game/meta/progression.ts`：局外存档（星辰残页、英雄解锁、十灾解锁、历代远征碑文 `victoryHistory`）。
- **`src/components/`（表现层）**：
  - `src/components/combat/TacticalCombatStage.tsx`：2.5D 横版舞台、扇形卡牌、队友点选模式、图标化意图预告与侧边战报抽屉。
  - `src/components/combat/UnitArtwork.tsx`：8 名英雄与各章节敌人定制矢量立绘。
  - `src/components/run/RoguelikeExpeditionManager.tsx`：备战大厅、圣约图鉴（圣物与英雄双页签）、历代远征碑文、章节地图、圣物/神术三选一、安息日祭坛与战败残页回收。

## 3. 已完成里程碑
- **Milestone 1（核心战棋与 Roguelike 闭环）**：站位校验与强拉/击退、战后神术卷轴三选一、安息日祭坛 `+1` 淬炼、三章程序化分支地图、十灾进阶 Lv.0–9 与局外星辰残页解锁。
- **Milestone 2（表现力与视听反馈）**：2.5D 横版舞台、Hijaz 调式程序化氛围配乐与余烬粒子、中英双语上下文。
- **Milestone 3（深度构筑与图鉴编年）**：约柜三大主动神迹、16 件高协同圣物、首领二阶段狂暴 AI、8 名英雄阵容（新增士师底波拉 `HERO_DEBORAH` 与先知以利亚 `HERO_ELIJAH`）、历代得胜碑文弹窗。
- **Milestone 4（战术经济与战役完善）**：每回合英雄单次行动制（杜绝 0 费无限连点）、`STUN` 与 `RELIC_JORDAN_STONES` 免费调位机制、非首领敌方多轮意图轮替与 `GUARD_BUFF`、补全二/三章独立精英战与多套普通遭遇战变体、扩展 8 项律法事件、战败残页折算回收与圣约图鉴英雄技能全览页签。
- **Milestone 5 & 6（战备物资、主动破招、双语化与 Steam 操控体验）**：
  - 新增 4 种圣殿战备物资补给（`src/game/combat/supplies.ts`：天降玛拿、基列乳香膏、磐石净水、立约膏油角），支持战斗顶部栏随时免费施放与祭坛/战后补充。
  - 约书亚可学习神术「破城震击」赋予主动 `STUN`（眩晕 1 回合）破招能力，且 `+1` 淬炼正确过滤眩晕层数膨胀。
  - 完整全目录英文翻译映射（`src/game/i18n/gameCatalogEn.ts`），覆盖 8 名英雄、28 项技能、全部圣物、10 阶十灾、3 章节点、8 项律法与全部敌人名称。
  - 新增战斗舞台键盘快捷键（`1/2/3` 施放技能、`Tab` 切换英雄、`R` 前跨、`Space` 结束回合、`L` 战报、`Esc` 取消/关闭）、一至三章独立光影与地标剪影氛围、以及正式页面 `<title>`。
- **Milestone 7（种子系统、圣殿成就、20 件圣物构筑与中断续传）**：
  - 实现确定性随机种子系统（`src/game/run/rng.ts`）：支持自由输入/随机生成远征种子（`ARK-XXXXXX`），地图分支、章节遭遇与战利品三选一遵循种子复现，通关种子记入历代碑文。
  - 实现 8 项局内/局外联动的【圣殿成就碑】（`src/game/meta/achievements.ts`），达成后即时弹出成就解锁通知并发放额外星辰残页奖励，圣约图鉴升级为三页签（圣物 / 英雄 / 成就）。
  - 圣物扩充至 **20 件**（新增 `RELIC_DEBORAH_PALM` 棕树下的审断冠冕、`RELIC_CARMEL_ALTAR` 迦密山十二石祭坛、`RELIC_SAMSON_CHAINS` 以坦磐石断索、`RELIC_MANNA_JAR` 金罐盛装的玛拿），深度串联祝福、调遣、灼烧引爆、眩晕与战备物资构筑。
  - 新增局中自动存档与备战大厅 **“继续上次远征”** 恢复入口（`loadActiveRun` / `saveActiveRun`）。

## 4. 后续扩展方向（Planned）
- 每日挑战固定种子榜、无尽十灾模式与更多支派英雄拓展。


## 8. 商业化双轨美术升级（方案 C）
- **双轨混排渲染管线（`src/components/combat/UnitArtwork.tsx`、`TacticalCombatStage.tsx`）：** 建立 `public/art/` 手绘资源映射表（`PAINTED_SPRITE_MAP`）与章节背景直载机制；在手绘资源尚未补齐时自动无缝降级为统一地面基线对齐的暗黑哥特墨线矢量剪影，保证全流程稳定可玩。
- **已合入高精手绘资产：**
  - `public/art/bg_ch1.png`（第一章·红海西侧旷野战场底图）
  - `public/art/bg_ch2.png`（第二章·西奈山脚磐石战场底图）
  - `public/art/hero_levite.png`（以利亚撒透明抠像立绘）
- **矢量徽章与战斗演出（`CardAndRelicEmblems.tsx`、`TacticalCombatStage.tsx`）：** 新增技能卡专属徽记 `SkillEmblem` 与圣物专属徽记 `RelicEmblem`（覆盖 20 件圣物图鉴、选择面板及顶栏槽位），全员单位统一步履基线与敌我朝向，并接入攻击前冲与受击闪白退步动画。
- **待配额恢复后补全队列：** 其余 7 位英雄立绘、三大章节 Boss/小怪透明抠像与第三章约旦河/耶利哥手绘战场底图。

## 9. 旷野迁徙 × 会幕大营 × 圣约纪元（Milestone 9，已完成）
- **未来向存档适配器（`src/game/meta/storageAdapter.ts`）：** 抽离 `StorageAdapter` 接口（`BrowserStorageAdapter` / `createMemoryStorageAdapter`），使 `progression.ts` 零硬编码 `localStorage`，为未来接入 IndexedDB、Tauri 本地文件及 Steam Cloud 保留无损接口。
- **旷野迁徙状态机与饥渴惩罚（`src/game/run/caravan.ts`）：** 引入 `CaravanState`（同行遗民 `followers`、干粮 `rations`、精金 `templeGold`、盼望/怨言 `hope/murmuring`），每推进 1 层节点消耗 1 份口粮，断粮触发可控“饥渴行军”软惩罚，高怨言（≥ 80）爆发“可拉党叛乱”危机抉择。
- **横版四槽《会幕大营》与三阶圣约纪元（`src/components/run/TabernacleCampStage.tsx`）：** 升级安息日节点为横版 4 建筑舞台（玛拿粮棚 / 约柜会幕中枢 / 比撒列金工坊 / 支派角楼营房），支持 Era I → III 时代跃迁、8 英雄前锋/留守自由换防（`reserveParty`）与 2 点营地分工指派（`Camp AP`）。
- **不可逆《旷野律法典》长老议会与战斗联动（`src/game/run/laws.ts`、`LawCouncilCard.tsx`、`CombatEngine.ts`）：** 8 项双路线（恩典牧养 vs 圣洁严律）不可逆律法及全队随军辅兵（投石队 / 利未角手 / 犹大盾卫）通过 `CombatRunModifiers` 深度影响实战，最终携带遗民数与时代记录镌刻进历代远征碑文。
