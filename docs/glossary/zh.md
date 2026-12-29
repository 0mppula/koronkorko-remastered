# Chinese glossary

The words the app uses in `messages/zh`. How to translate and check: [translating.md](../translating.md).

- **Source** is given only for a page that was opened; the list is at the end. The rest is the
  app's **own choice**.
- **Avoid** has words that mean something else, that sound like a machine, or that the app doesn't
  need beside the chosen one.
- A new term gets a row here before it is used in a text.

## Style

- Simplified characters and the words of mainland China. The language's code is `zh`; browsers get
  `zh-Hans` (`htmlLang` in `constants/data.ts`).
- Speak to one person as "你", never "您", and leave it out where the sentence works without it. We
  ("我们") is KoronKorko.
- Buttons and menus are verbs: "保存", "取消", "删除我的账户". Toasts are short, without a full stop:
  "计算记录已保存". No "请" on buttons; in a sentence that asks for something it is fine: "请稍后再试。"
- A space between Chinese and Latin letters or digits: "输入 TAS", "2 分钟", "剩余 3 次". None before
  `%`, `°` or full-width punctuation. After `%` or `°` a space again: "80 的 15%", "30° 坡度".
- Full-width punctuation in sentences and labels: ，。：；？（）. So a bracket after a Chinese word is
  full-width also around Latin letters: "真空速（TAS）", "地速（GS）". Half-width only inside formulas,
  numbers and Latin text: `asin(…)`, `1,852`, `Handbook (FAA-H-8083-1B)`.
- Lists inside a sentence use the enumeration comma: "距离、地速和时间".
- Quotation marks are “like this”. No exclamation marks and no italics. A range has an en dash:
  `1–20`. A minus is `−`.
- Digits are 0–9 where English has digits (`2 分钟`, never `二分钟`). Where English writes a number as
  a word, Chinese does too: "五个区间", "两个 Cookie".
- Numbers, units, formulas and abbreviations stay as in English (`10 kt`, `1 h 30 min`): the reports
  show them so. Unit words are translated: "140 节", "210 NM".
- Names stay in Latin letters: Epley, Brzycki, Tanaka, Karvonen, MongoDB. English book titles stay in
  English without 《》: "FAA 的 Instrument Procedures Handbook".
- Chinese has one plural form: a plural text has only `other`.
- Measure words belong to the sentence: "{count} 个计算器", "{count} 条记录".
- "(optional)" is "（选填）".

## Common words

| English                    | Chinese                                | Where               | Source                                   | Avoid                                              |
| -------------------------- | -------------------------------------- | ------------------- | ---------------------------------------- | -------------------------------------------------- |
| calculator                 | 计算器                                 | everywhere          | own choice                               | 计算机 (a computer)                                |
| calculation                | 计算记录 (a saved one); 计算 (the act) | everywhere          | own choice; "计算" alone reads as a verb | 算式                                               |
| save                       | 保存                                   | everywhere          | own choice                               | 储存; 存储 is what we do with data                 |
| saves left                 | 还可以保存 … 条                        | save window         | own choice                               |                                                    |
| import a calculation       | 导入计算记录                           | saved calculations  | own choice                               |                                                    |
| rename                     | 重命名                                 | saved calculations  | own choice                               |                                                    |
| delete, remove             | 删除; 移除 (a row)                     | everywhere          | own choice                               |                                                    |
| reset the calculator       | 重置计算器                             | calculators         | own choice                               |                                                    |
| cancel (a window)          | 取消                                   | everywhere          | own choice                               |                                                    |
| cancel (a subscription)    | 取消订阅                               | premium             | own choice                               | 退订 (of emails)                                   |
| summary                    | 摘要                                   | reports             | own choice                               | 总结                                               |
| report value missing: N/A  | 无法计算                               | finance reports     | own choice                               |                                                    |
| log in, sign in            | 登录                                   | everywhere          | own choice                               | 登陆 (a common spelling mistake; it means to land) |
| sign out                   | 退出登录                               | account menu        | own choice                               | 注销 (also means to delete the account)            |
| account                    | 账户                                   | account page        | own choice                               | 帐户, 账号                                         |
| preferences                | 偏好设置                               | preferences window  | own choice                               | 首选项                                             |
| language, currency, theme  | 语言、货币、主题                       | preferences window  | own choice                               |                                                    |
| unit                       | 单位                                   | preferences window  | own choice                               |                                                    |
| units, pieces (of goods)   | 数量; 件                               | break-even point    | own choice                               | 单位                                               |
| plan (premium)             | 套餐; premium is 高级版                | premium             | own choice                               | 计划                                               |
| consent                    | 同意                                   | account, privacy    | PIPL art. 13, 14                         | 许可                                               |
| withdraw a consent         | 撤回同意                               | account, privacy    | PIPL art. 15                             | 取消同意                                           |
| withdraw money             | 取出                                   | compound interest   | own choice                               | 撤回, 提现                                         |
| health-related values      | 与健康有关的数值                       | account, privacy    | own choice; PIPL art. 28 has 医疗健康    |                                                    |
| privacy                    | 隐私                                   | privacy page        | own choice                               |                                                    |
| financial advice           | 财务建议                               | disclaimer          | own choice                               | 理财建议 (only for one’s own money)                |
| accounting law             | 会计法律                               | privacy page        | own choice                               | 会计法 (the name of a Chinese law)                 |
| legitimate interest        | 正当利益                               | privacy page        | own choice                               |                                                    |
| resources (code libraries) | 资源                                   | footer              | own choice                               |                                                    |
| cookie                     | Cookie                                 | privacy page        | own choice                               |                                                    |
| business ID                | 企业编号                               | privacy page        | own choice                               | 统一社会信用代码 (the Chinese number)              |
| key takeaways              | 要点                                   | Info pages          | own choice                               |                                                    |
| key terms                  | 关键术语                               | Info pages          | own choice                               |                                                    |
| accuracy                   | 准确性                                 | Info pages, reports | own choice                               | 精度 (of an instrument)                            |
| rule of thumb              | 经验法则                               | Info pages          | own choice                               | 拇指法则                                           |
| solve for                  | 要计算的量                             | forms               | own choice                               | 求解                                               |
| select a …                 | 选择…                                  | forms               | own choice                               |                                                    |
| download; export           | 下载; 导出                             | reports, account    | own choice                               |                                                    |
| optional                   | 选填                                   | forms               | own choice                               | 可选 (of a feature)                                |
| sign-in keys (tokens)      | 登录密钥                               | privacy, account    | own choice                               | 密码                                               |
| everyday (the category)    | 日常                                   | categories          | own choice                               |                                                    |
| fitness (the category)     | 健身                                   | categories          | own choice                               |                                                    |

## Finance

| English                                                                                | Chinese                                                                    | Where                    | Source                                                       | Avoid                                         |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------ | --------------------------------------------- |
| compound interest                                                                      | 复利                                                                       | compound interest        | own choice                                                   |                                               |
| initial value (money)                                                                  | 初始金额                                                                   | compound interest        | own choice                                                   |                                               |
| ending value (money)                                                                   | 最终金额                                                                   | compound interest        | own choice                                                   |                                               |
| initial / ending value (any)                                                           | 初始金额 / 最终金额                                                        | annualized return        | own choice; the values are money                             |                                               |
| contribution                                                                           | 定期存取 (label with the switch between both); 定期投入                    | compound interest        | own choice                                                   | 贡献, 供款                                    |
| contribution frequency                                                                 | 存取频率                                                                   | compound interest        | own choice                                                   |                                               |
| annual interest rate                                                                   | 年利率                                                                     | compound interest        | own choice                                                   |                                               |
| compound interval                                                                      | 复利频率                                                                   | compound interest        | own choice                                                   | 复利间隔                                      |
| duration; duration type                                                                | 期限; 期限单位                                                             | compound interest        | own choice                                                   | 持续时间                                      |
| years, quarters, months                                                                | 年、季度、月; after a number 年、个季度、个月                              | option lists             | own choice                                                   |                                               |
| annually, semi-annually, quarterly                                                     | 每年、每半年、每季度                                                       | option lists             | own choice                                                   |                                               |
| monthly, weekly                                                                        | 每月、每周                                                                 | option lists             | own choice                                                   |                                               |
| a quarter as a short sum (`/q`)                                                        | `/季度`; half a year is `/半年`, a month `/月`, a week `/周`, a year `/年` | compound interest        | own choice                                                   |                                               |
| deposit / withdrawal                                                                   | 存入 / 取出                                                                | compound interest        | own choice                                                   | 存款 / 提款                                   |
| net contributions                                                                      | 净投入                                                                     | compound interest        | own choice                                                   |                                               |
| total interest; total principal                                                        | 利息总额; 累计本金                                                         | compound interest        | own choice                                                   |                                               |
| total return                                                                           | 总收益 (a sum); 总收益率 (in percent)                                      | reports                  | own choice                                                   | 总回报                                        |
| total return (APY)                                                                     | 实际年收益率（APY）                                                        | compound interest        | own choice                                                   | 年化收益率 (annualized return)                |
| breakdown; chart; table                                                                | 明细; 图表; 表格                                                           | compound interest        | own choice                                                   | 细分                                          |
| balance                                                                                | 余额                                                                       | compound interest        | own choice                                                   |                                               |
| annualized return                                                                      | 年化收益率; CAGR is 复合年均增长率                                         | annualized return        | own choice                                                   |                                               |
| present value / future value                                                           | 现值 / 终值                                                                | present value            | own choice                                                   |                                               |
| discount rate                                                                          | 折现率                                                                     | present value            | own choice                                                   | 贴现率 (also the rate of a central bank)      |
| investment time horizon                                                                | 投资期限                                                                   | investment time          | own choice                                                   |                                               |
| years / months / days required                                                         | 所需年数 / 月数 / 天数                                                     | investment time          | own choice                                                   |                                               |
| break-even point                                                                       | 盈亏平衡点                                                                 | break-even point         | Stripe                                                       | 保本点                                        |
| break-even revenue                                                                     | 盈亏平衡点销售额; in pieces 盈亏平衡点销量                                 | break-even point         | accounting course                                            |                                               |
| break-even analysis                                                                    | 盈亏平衡分析                                                               | break-even Info          | Stripe                                                       |                                               |
| fixed / variable costs                                                                 | 固定成本 / 变动成本; per unit 单位变动成本                                 | break-even point         | accounting course                                            | 可变成本                                      |
| price per unit                                                                         | 单价                                                                       | break-even point         | accounting course                                            |                                               |
| contribution margin                                                                    | 边际贡献 (a sum); 边际贡献率 (in percent)                                  | break-even point         | accounting course                                            | 贡献毛利                                      |
| cost (of a product)                                                                    | 成本                                                                       | markup                   | own choice                                                   |                                               |
| sales price; profit                                                                    | 售价; 利润                                                                 | markup                   | own choice                                                   |                                               |
| markup                                                                                 | 加价 (a sum); 加价率 (in percent, the result)                              | markup                   | Shopify (加价); own choice (加价率)                          | 利润率, 毛利率 (margin, a share of the price) |
| broker; dealer; broker-dealer                                                          | 经纪商; 交易商; 经纪交易商                                                 | markup, liquidation Info | own choice                                                   |                                               |
| event; attempts                                                                        | 事件; 尝试次数                                                             | event probability        | own choice                                                   |                                               |
| at least / exactly / more than once                                                    | 至少一次 / 恰好一次 / 超过一次                                             | event probability        | own choice                                                   | 一次以上 (can include once)                   |
| never occurs                                                                           | 一次都不发生                                                               | event probability        | own choice                                                   | 从未发生 (about the past)                     |
| share price                                                                            | 股价                                                                       | P/E, dividend yield      | own choice                                                   |                                               |
| earnings per share (EPS)                                                               | 每股收益（EPS）                                                            | P/E ratio                | CSRC                                                         | 每股盈利                                      |
| P/E ratio                                                                              | 市盈率（P/E）                                                              | P/E ratio                | CSRC                                                         | 本益比 (Taiwan)                               |
| forward / trailing P/E                                                                 | 前瞻市盈率 / 滚动市盈率                                                    | P/E Info                 | moomoo                                                       | 历史市盈率 (of earlier years)                 |
| dollar-cost averaging                                                                  | 定投 (定期定额投资); also 平均成本法                                       | dollar cost average      | moomoo                                                       | 美元成本平均法 (a word-for-word translation)  |
| dollar cost average (the price)                                                        | 平均成本                                                                   | dollar cost average      | own choice                                                   |                                               |
| initial investment; total invested                                                     | 初始投资; 累计投入                                                         | dollar cost average      | own choice                                                   |                                               |
| initial / ending share price                                                           | 初始股价 / 最终股价                                                        | dollar cost average      | own choice                                                   |                                               |
| total shares                                                                           | 总股数                                                                     | dollar cost average      | own choice                                                   | 总股本 (all shares of a company)              |
| deposit frequency                                                                      | 投入频率                                                                   | dollar cost average      | own choice                                                   |                                               |
| price change (share / other)                                                           | 价格变动                                                                   | reports                  | own choice                                                   |                                               |
| enterprise value (EV)                                                                  | 企业价值（EV）                                                             | enterprise value         | moomoo                                                       | 企业市值                                      |
| market capitalization                                                                  | 市值                                                                       | enterprise value         | moomoo                                                       |                                               |
| shares outstanding                                                                     | 发行在外股数                                                               | enterprise value         | moomoo (发行在外的股票)                                      | 流通股 (only the tradable ones)               |
| total cash; total debt                                                                 | 现金总额; 债务总额                                                         | enterprise value         | own choice                                                   |                                               |
| liquidation level                                                                      | 强平线                                                                     | liquidation Info         | own choice                                                   |                                               |
| liquidation price                                                                      | 强平价格 (强制平仓价格)                                                    | liquidation price        | Bitsgap                                                      | 清算价格                                      |
| entry price                                                                            | 开仓价格                                                                   | liquidation price        | Bitsgap                                                      | 入场价                                        |
| leverage ratio                                                                         | 杠杆倍数                                                                   | liquidation price        | own choice                                                   | 杠杆率 (of a bank)                            |
| dividend; dividend yield                                                               | 股息; 股息率                                                               | dividend yield           | CSRC                                                         | 红利, 股利                                    |
| dividend amount                                                                        | 每次股息金额 is the meaning; label 股息金额                                | dividend yield           | own choice                                                   |                                               |
| annualized dividend                                                                    | 年化股息                                                                   | dividend yield           | own choice                                                   |                                               |
| distribution frequency                                                                 | 派息频率                                                                   | dividend yield           | own choice                                                   |                                               |
| investor                                                                               | 投资者                                                                     | Info pages               | own choice                                                   | 投资人                                        |
| security, securities                                                                   | 证券                                                                       | Info pages               | own choice                                                   |                                               |
| portfolio                                                                              | 投资组合                                                                   | Info pages               | own choice                                                   |                                               |
| retirement                                                                             | 退休                                                                       | investment time Info     | own choice                                                   |                                               |
| margin call; margin account                                                            | 追加保证金通知; 保证金账户                                                 | liquidation Info         | own choice                                                   |                                               |
| trader                                                                                 | 交易者                                                                     | liquidation Info         | own choice                                                   |                                               |
| real estate investment trust; master limited partnership; business development company | 房地产投资信托基金（REIT）; 业主有限合伙企业（MLP）; 商业发展公司（BDC）   | dividend Info            | own choice; without the abbreviations where English has none |                                               |

## Aviation

| English                                                | Chinese                                              | Where                         | Source                                                      | Avoid                                     |
| ------------------------------------------------------ | ---------------------------------------------------- | ----------------------------- | ----------------------------------------------------------- | ----------------------------------------- |
| aircraft / airplane / glider                           | 航空器 / 飞机 / 滑翔机                               | everywhere                    | CCAR-91; airplane is 飞机 only where English has airplane   |                                           |
| pilot                                                  | 飞行员                                               | everywhere                    | own choice                                                  | 驾驶员 (the word of the law)              |
| runway; runway heading                                 | 跑道; 跑道方向                                       | crosswind                     | sport pilot exam p. 174                                     | 跑道航向 (a heading that is flown)        |
| wind direction (from)                                  | 风向（来向）                                         | crosswind, wind triangle      | sport pilot exam p. 73                                      |                                           |
| gust; gust speed                                       | 阵风; 阵风风速                                       | crosswind                     | CCAR-121 p. 46 (阵风)                                       |                                           |
| wind speed                                             | 风速                                                 | crosswind, glide              | sport pilot exam p. 73                                      |                                           |
| winds aloft forecast                                   | 高空风预报                                           | wind triangle Info            | own choice                                                  |                                           |
| gust crosswind / headwind                              | 阵风时的侧风 / 逆风                                  | crosswind                     | own choice                                                  |                                           |
| from the right / left                                  | 来自右侧 / 左侧                                      | crosswind                     | own choice                                                  |                                           |
| crosswind, headwind, tailwind                          | 侧风、逆风、顺风                                     | crosswind, glide              | CCAR-121 p. 46 (侧风), sport pilot exam (逆风, 顺风)        |                                           |
| crosswind / headwind component                         | 侧风分量 / 逆风分量                                  | crosswind                     | sport pilot exam p. 80 (侧风分量)                           |                                           |
| wind triangle; wind angle                              | 航行速度三角形; 风角                                 | wind triangle                 | PPL syllabus, sport pilot exam p. 75 (triangle)             | 风三角形                                  |
| true course                                            | 真航线角                                             | wind triangle                 | sport pilot exam p. 65                                      | 真航迹 (the track that was flown), 真航向 |
| true direction                                         | 真方向                                               | Info pages                    | sport pilot exam p. 73                                      |                                           |
| true heading                                           | 真航向                                               | wind triangle, heading        | sport pilot exam p. 66                                      |                                           |
| magnetic heading                                       | 磁航向                                               | heading                       | sport pilot exam p. 66                                      |                                           |
| compass heading                                        | 罗航向                                               | heading                       | sport pilot exam p. 66                                      | 罗盘航向                                  |
| wind correction angle (WCA)                            | 偏流修正角（WCA）                                    | wind triangle                 | sport pilot exam p. 78 (修正偏流)                           | 偏流角 (the angle of the drift itself)    |
| correction to the right / left                         | 向右 / 向左                                          | wind triangle                 | own choice                                                  |                                           |
| east / west                                            | 东 / 西; 东磁差 / 西磁差                             | heading                       | own choice                                                  |                                           |
| variation                                              | 磁差                                                 | heading                       | sport pilot exam p. 65                                      | 磁偏角 (used in geography)                |
| deviation; compass card                                | 罗差; 罗差表                                         | heading                       | PlanetCalc                                                  | 自差 (on ships)                           |
| deviation correction                                   | 罗差修正值                                           | heading                       | own choice                                                  |                                           |
| isogonic lines                                         | 等磁差线                                             | heading Info                  | own choice                                                  |                                           |
| agonic line                                            | 零磁差线                                             | heading Info                  | own choice                                                  |                                           |
| true / magnetic north                                  | 真北 / 磁北                                          | heading Info                  | AC-91-FS-027 p. 18                                          |                                           |
| true airspeed (TAS)                                    | 真空速（TAS）                                        | many                          | CCAR-91 p. 32                                               | 真实空速                                  |
| calibrated airspeed (CAS)                              | 校正空速（CAS）                                      | true airspeed                 | CCAR-91 p. 82                                               | 修正空速                                  |
| indicated airspeed (IAS)                               | 指示空速（IAS）                                      | Info pages                    | CCAR-91 p. 24                                               | 表速                                      |
| airspeed indicator                                     | 空速表                                               | Info pages                    | sport pilot exam p. 52                                      |                                           |
| position error                                         | 位置误差                                             | true airspeed Info            | own choice                                                  |                                           |
| impact pressure                                        | 冲压                                                 | true airspeed Info            | sport pilot exam p. 52                                      |                                           |
| recovery factor                                        | 恢复系数                                             | true airspeed Info            | own choice                                                  |                                           |
| Mach number                                            | 马赫数                                               | true airspeed                 | own choice                                                  |                                           |
| groundspeed                                            | 地速                                                 | many                          | sport pilot exam p. 74                                      |                                           |
| field elevation                                        | 机场标高                                             | density altitude, cloud base  | CCAR-91 p. 28                                               |                                           |
| mean sea level (MSL)                                   | 平均海平面（MSL）                                    | cloud base                    | AC-91-FS-027 p. 34                                          |                                           |
| terrain elevation; height above terrain                | 地形标高; 离地高度                                   | glide                         | AC-91-FS-027 p. 18; CCAR-91 p. 24                           |                                           |
| altimeter setting                                      | 高度表设定值; in messages 高度表设定值（QNH）        | density altitude              | CCAR-91 p. 65                                               |                                           |
| outside air temperature (OAT)                          | 外界大气温度（OAT）                                  | density altitude, airspeed    | own choice                                                  | 环境温度                                  |
| pressure altitude                                      | 气压高度                                             | many                          | CCAR-121 p. 55                                              | 压力高度                                  |
| density altitude                                       | 密度高度                                             | many                          | PPL syllabus, sport pilot exam p. 51                        |                                           |
| ISA temperature / deviation                            | ISA 温度 / ISA 偏差                                  | density altitude              | own choice                                                  |                                           |
| fuel type                                              | 燃油类型                                             | fuel, weight and balance      | own choice                                                  |                                           |
| fuel burn rate; flight time                            | 小时耗油量; 飞行时间                                 | fuel                          | sport pilot exam p. 92                                      | 耗油量 (the amount used)                  |
| taxi fuel                                              | 滑行燃油                                             | fuel                          | CCAR-121 p. 255                                             |                                           |
| trip fuel                                              | 航程燃油                                             | fuel                          | CCAR-121 p. 255                                             |                                           |
| reserve fuel; reserve time                             | 储备燃油; 储备时间                                   | fuel                          | CCAR-121 p. 212 (fuel); own choice (time)                   |                                           |
| extra fuel                                             | 额外燃油                                             | fuel                          | own choice                                                  |                                           |
| total fuel                                             | 燃油总量                                             | fuel                          | own choice                                                  |                                           |
| volume; mass                                           | 体积; 质量                                           | fuel                          | own choice                                                  |                                           |
| cross-country flight; leg                              | 转场飞行; 航段                                       | time speed distance Info      | sport pilot exam p. 173, p. 91                              |                                           |
| distance (flown) / distance (how far)                  | 距离                                                 | time speed distance / descent | own choice                                                  |                                           |
| dew point; temperature/dew point spread                | 露点; 温度露点差                                     | cloud base                    | sport pilot exam p. 109; HKO (气温露点差)                   |                                           |
| cloud base                                             | 云底高度                                             | cloud base                    | sport pilot exam p. 95                                      | 云高                                      |
| glide; glide ratio; glide distance                     | 滑翔; 滑翔比; 滑翔距离                               | glide                         | sport pilot exam p. 19 (滑翔比)                             | 下滑                                      |
| best glide speed                                       | 最佳滑翔速度                                         | glide Info                    | own choice                                                  |                                           |
| glide time; true airspeed in the glide                 | 滑翔时间; 滑翔真空速                                 | glide                         | own choice                                                  |                                           |
| wind type                                              | 风的类型: 逆风 / 顺风                                | glide                         | own choice                                                  |                                           |
| descent rate (sink)                                    | 下降率                                               | glide                         | sport pilot exam p. 19                                      |                                           |
| windmilling propeller                                  | 风车状态的螺旋桨                                     | glide Info                    | own choice                                                  |                                           |
| turn; bank angle                                       | 转弯; 坡度                                           | turn performance              | sport pilot exam p. 20                                      | 倾斜角; 坡度 for a path (that is 梯度)    |
| rate of turn                                           | 转弯率                                               | turn performance              | AC-91-FS-027 p. 85                                          |                                           |
| turn radius                                            | 转弯半径                                             | turn performance              | sport pilot exam p. 20                                      |                                           |
| standard-rate turn                                     | 标准速率转弯                                         | turn performance              | own choice                                                  |                                           |
| load factor                                            | 载荷因数                                             | turn performance              | sport pilot exam p. 20                                      | 过载                                      |
| stall; stall speed                                     | 失速; 失速速度                                       | turn performance              | CCAR-91 p. 82                                               |                                           |
| stall speed in the turn; time for 360°                 | 转弯中的失速速度; 转 360° 所需时间                   | turn performance              | own choice                                                  |                                           |
| descent; top of descent                                | 下降; 下降顶点                                       | descent                       | own choice; explained as the point where the descent starts | 下滑                                      |
| landing; landing distance; landing site                | 着陆; 着陆距离; 着陆场地                             | Info pages                    | CCAR-91 p. 18                                               | 降落                                      |
| descent by; time to descend                            | 下降方式; 下降时间                                   | descent                       | own choice                                                  |                                           |
| vertical speed                                         | 垂直速度                                             | descent, units                | CCAR-121 p. 67                                              | 升降率                                    |
| required vertical speed                                | 所需垂直速度                                         | descent                       | own choice                                                  |                                           |
| descent angle; descent gradient                        | 下降角; 下降梯度                                     | descent                       | AC-91-FS-027 p. 6 (梯度), p. 177 (下降梯度/角度)            |                                           |
| current / target altitude                              | 当前高度 / 目标高度                                  | descent                       | own choice                                                  |                                           |
| weight and balance                                     | 重量与平衡                                           | weight and balance            | CCAR-121 p. 12                                              | 配载平衡                                  |
| weight (of an aircraft or its load)                    | 重量                                                 | weight and balance            | CCAR-121                                                    |                                           |
| total weight; weight check                             | 总重量; 重量检查                                     | weight and balance            | own choice                                                  |                                           |
| maximum takeoff weight                                 | 最大起飞重量                                         | weight and balance            | CCAR-121 p. 4                                               |                                           |
| empty weight; standard weights                         | 空机重量; 标准重量                                   | weight and balance Info       | CCAR-121 p. 291; sport pilot exam p. 37                     |                                           |
| center of gravity (CG); CG limits                      | 重心（CG）; 重心限制                                 | weight and balance            | sport pilot exam p. 22, p. 39                               |                                           |
| station                                                | 站位                                                 | weight and balance            | weighing article                                            |                                           |
| empty aircraft; pilot; front / rear passenger; baggage | 空机; 飞行员; 前排乘客 / 后排乘客; 行李              | weight and balance            | own choice                                                  |                                           |
| arm                                                    | 力臂                                                 | weight and balance, units     | weighing article                                            |                                           |
| moment; moment index                                   | 力矩; 力矩指数                                       | weight and balance            | weighing article; own choice (index)                        |                                           |
| total moment                                           | 总力矩                                               | weight and balance            | weighing article                                            |                                           |
| datum                                                  | 基准面                                               | weight and balance Info       | weighing article                                            |                                           |
| flight manual (POH, AFM)                               | 飞行手册; 飞行员操作手册（POH）, 飞机飞行手册（AFM） | Info pages                    | CCAR-121 p. 48 (AFM)                                        |                                           |
| wind side (of the E6B)                                 | 计算风的那一面                                       | wind triangle Info            | own choice                                                  | 风面 (reads like 锋面, a front)           |
| E6B flight computer                                    | E6B 飞行计算尺                                       | Info pages                    | sport pilot exam p. 81 (计算尺)                             | 飞行计算机                                |
| US gallon                                              | 美制加仑                                             | fuel, units                   | CCAR-91 p. 82                                               |                                           |
| lift; thrust                                           | 升力; 拉力                                           | density altitude Info         | sport pilot exam p. 33                                      | 推力 (of a jet)                           |
| climb rate; level flight                               | 爬升率; 平飞                                         | Info pages                    | sport pilot exam p. 109, p. 17                              |                                           |
| landing gear; flaps                                    | 起落架; 襟翼                                         | glide Info                    | sport pilot exam p. 5, p. 3                                 |                                           |
| standard atmosphere (ISA)                              | 标准大气, 国际标准大气（ISA）                        | Info pages                    | sport pilot exam p. 11                                      |                                           |
| station pressure                                       | 场面气压                                             | density altitude Info         | CCAR-91 p. 25                                               | QFE beside it (English doesn’t have it)   |
| fog; stratus; cumulus; unsaturated air                 | 雾; 层云; 积云; 未饱和空气                           | cloud base Info               | sport pilot exam p. 111                                     |                                           |
| fuel tank                                              | 油箱                                                 | weight and balance Info       | own choice                                                  |                                           |
| ICAO                                                   | 国际民航组织（ICAO）                                 | Info pages                    | AC-91-FS-027 p. 2                                           |                                           |
| hold; diversion                                        | 等待; 备降                                           | fuel Info                     | CCAR-91                                                     |                                           |
| visual / instrument flight rules                       | 目视飞行规则 / 仪表飞行规则                          | fuel Info                     | CCAR-91                                                     |                                           |
| run-up                                                 | 试车                                                 | fuel Info                     | sport pilot exam p. 92                                      |                                           |
| compass rose (on the ground)                           | 罗盘校准场地                                         | heading Info                  | own choice; says what the place is for                      | 罗经花 (on a chart)                       |
| CG envelope                                            | 重心包线                                             | weight and balance Info       | own choice                                                  |                                           |

## Fitness

| English                                    | Chinese                                      | Where             | Source                                                         | Avoid                                       |
| ------------------------------------------ | -------------------------------------------- | ----------------- | -------------------------------------------------------------- | ------------------------------------------- |
| one-rep max (1RM)                          | 单次最大重量（1RM）                          | one-rep max       | miniwebtool                                                    | 最大单次重复重量 (long, and stiff)          |
| rep; weight lifted                         | 次, 次数; 举起的重量                         | one-rep max       | own choice                                                     | 代表 (the other meaning of rep)             |
| training load                              | 训练重量                                     | one-rep max       | own choice                                                     | 负载                                        |
| heart rate; resting / maximum heart rate   | 心率; 静息心率 / 最大心率                    | heart rate zones  | miniwebtool                                                    | 安静心率                                    |
| heart rate reserve (Karvonen)              | 储备心率（Karvonen）                         | heart rate zones  | miniwebtool                                                    |                                             |
| heart rate zone; zone                      | 心率区间; 区间                               | heart rate zones  | own choice                                                     | 心率区域                                    |
| heart rate range                           | 心率范围                                     | heart rate zones  | own choice                                                     |                                             |
| measured / estimated                       | 实测 / 估算                                  | heart rate zones  | own choice                                                     |                                             |
| age; method                                | 年龄; 方法                                   | heart rate zones  | own choice                                                     |                                             |
| very light, light, moderate, hard, maximum | 极低强度、低强度、中等强度、高强度、最大强度 | zones             | fitness guide (中等强度), WHO (高强度), miniwebtool (最大强度) |                                             |
| maximal exercise test                      | 极量运动试验                                 | heart rate Info   | own choice                                                     |                                             |
| MET (metabolic equivalent)                 | MET（代谢当量）                              | calories burned   | own choice                                                     | 梅脱                                        |
| work / resting metabolic rate              | 活动时的代谢率 / 静息代谢率                  | calories Info     | own choice                                                     |                                             |
| activity (exercise)                        | 运动项目, 活动                               | calories burned   | own choice                                                     |                                             |
| vigorous effort                            | 高强度                                       | activity list     | WHO                                                            |                                             |
| body weight; duration                      | 体重; 时长                                   | calories burned   | own choice                                                     | 持续时间                                    |
| calories burned                            | 热量消耗, 消耗的热量                         | calories burned   | own choice                                                     | 卡路里燃烧                                  |
| running pace; pace                         | 跑步配速; 配速                               | running pace      | rundida.com                                                    | 速度                                        |
| minutes per kilometre / mile               | 每公里 … 分钟 / 每英里 … 分钟                | running pace Info | rundida.com (每公里)                                           | 千米 (it is the word in the aviation texts) |
| time; distance                             | 时间; 距离                                   | running pace      | own choice                                                     |                                             |
| mile                                       | 英里                                         | running pace      | own choice                                                     |                                             |

## Everyday

| English                           | Chinese                        | Where      | Source     | Avoid |
| --------------------------------- | ------------------------------ | ---------- | ---------- | ----- |
| percentage; percent               | 百分比; 百分之 (only in words) | percentage | own choice |       |
| percentage point                  | 百分点                         | percentage | own choice |       |
| part / total                      | 部分 / 总数                    | percentage | own choice |       |
| from / to (a number that changes) | 原数值 / 新数值                | percentage | own choice |       |
| change in percent                 | 变化百分比                     | percentage | own choice |       |
| number before / after the change  | 变化前的数值 / 变化后的数值    | percentage | own choice |       |
| difference; result                | 差值; 结果                     | percentage | own choice |       |

## Sources

Opened in December 2026.

- **CCAR-91** and **CCAR-121**: China's rules for general operations and for airlines (Ministry of
  Transport, pages of the files), <https://xxgk.mot.gov.cn/gz/202201/W020220130400134444007.pdf>,
  <https://xxgk.mot.gov.cn/jigou/fgs/202404/P020240509377675120715.pdf>.
- **AC-91-FS-027**: the draft of the circular on flying instrument procedures, a translation of
  ICAO's Doc 8168,
  <https://www.aopa.org.cn/usr/1/upload/file/20240904/17254330465884763.pdf>.
- **PPL syllabus**: the exam content for the private pilot licence, FS-ATS-001AR1,
  <http://kaolafeixing-oss.oss-cn-beijing.aliyuncs.com/admin/7fe1ea758926141ddd653761b33105b3.pdf>.
- **Sport pilot exam**: the knowledge for the sport pilot licence (General Administration of Sport,
  2015), <https://resource.feizhiyi.com/fzy/Uploads/Editor/2020-11-25/5fbdf1606ee24.pdf>.
- **HKO**: the Hong Kong Observatory on upper-air charts,
  <https://www.hko.gov.hk/sc/out_photo/upper-air-weather.htm>.
- **PlanetCalc**: compass deviation, <https://zh.planetcalc.com/1311/>.
- **Weighing article**: how an aircraft is weighed, <https://www.sohu.com/a/558372893_121124366>.
- **CSRC**: the guide to indicators of listed companies on the site of the Shanghai Stock Exchange,
  <https://www.sse.com.cn/lawandrules/regulations/csrcannoun/c/10118129/files/4e7be4f65d9246f19d637885b0ecfdfb.pdf>.
- **Accounting course**: a chapter of the course for the accountants' exam,
  <https://www.chinaacc.com/upload/resources/file/2021/03/24/1244844.pdf>.
- **Stripe**: the break-even point,
  <https://stripe.com/cn/resources/more/how-to-calculate-the-break-even-point>.
- **moomoo**: enterprise value, investing at regular intervals and kinds of P/E ratios,
  <https://www.moomoo.com/us/hans/learn/what-is-enterprise-value-ev>,
  <https://www.moomoo.com/au/hans/learn/how-to-set-up-recurring-investment>,
  <https://www.moomoo.com/sg/hans/learn/09-pe-ratio-explained-calculating-with-lfy-ttm-and-forward-methods>.
- **Bitsgap**: the liquidation price,
  <https://bitsgap.com/zh/xueyuan/heyue-jiaoyi/qiangping-jiage>.
- **Shopify**: the profit margin calculator,
  <https://www.shopify.com/zh/tools/profit-margin-calculator>.
- **PIPL**: the Personal Information Protection Law of China,
  <https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm>.
- **Fitness guide**: the national fitness guide (全民健身指南),
  <https://www.sport.gov.cn/n315/n20067006/c20324479/content.html>.
- **WHO**: the fact sheet on physical activity in Chinese (who.int/zh).
- **miniwebtool**, **rundida.com**: calculators for the 1RM, the target heart rate and the pace in
  Chinese.

Not opened: UNTERM (its page needs a browser), the circulars on caac.gov.cn, among them the one on
weight and balance (they answer programs with an error), and Baidu Baike and Zhihu (they refuse
programs).
