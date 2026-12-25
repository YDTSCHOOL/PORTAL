/* Week 35: Building and protecting wealth */
advWeek(35, "Building and protecting wealth", "Tax-advantaged accounts, capital gains, real estate, estate planning and owning a business", [
{title:"Tax-advantaged accounts in depth", desc:"401(k), IRA, Roth, HSA and 529: which bucket for which dollar",
 steps:[
  ["Three tax treatments", `<p>Every investment account falls into one of three tax treatments. <b>Taxable</b> accounts (an ordinary brokerage account) are funded with after-tax money, and you owe tax on dividends, interest and gains along the way. <b>Tax-deferred</b> accounts (traditional 401(k) and IRA) give you a deduction now and tax everything when you withdraw. <b>Tax-free</b> accounts (Roth 401(k) and Roth IRA) get no deduction now, but qualified withdrawals are never taxed.</p><p>Contribution limits change almost every year, so always check the current IRS figures.</p>`,
   "Three buckets", ["Taxable: taxed along the way", "Tax-deferred: deduct now, pay tax later", "Tax-free (Roth): pay tax now, never again", "Limits change yearly: check irs.gov"]],
  ["Traditional or Roth?", `<p>The choice turns on one question: will your tax rate be higher now or in retirement? If it's lower now, as it usually is for young workers and students, paying the tax now with a <b>Roth</b> is often the better deal. If you're in a high bracket now and expect a lower one later, the <b>traditional</b> deduction can win.</p><p>With identical tax rates, they come out exactly equal: taxing first and then growing gives the same result as growing and then taxing. Roths add flexibility, since contributions (not earnings) can be withdrawn without penalty.</p>`,
   "$1,000 of pre-tax pay, 24% tax both times, grows 10×", ["Traditional: invest $1,000 → $10,000 → taxed → $7,600", "Roth: taxed first → invest $760 → $7,600", "Same result when rates are equal", "Lower rate now? Roth wins"]],
  ["The employer match comes first", `<p>Many employers match part of what you put into a 401(k), for example 50 cents for each dollar up to 6% of salary. That's an instant 50% return before any investing happens. Nearly every financial planner puts "get the full match" at the top of the list.</p><p>A common order of priorities: emergency fund, then the full employer match, then pay off high-interest debt, then a Roth IRA, then more 401(k), then taxable investing. Matching contributions may have a <b>vesting schedule</b>: you may need to stay a few years to keep all of them.</p>`,
   "A common order for each new dollar", ["1. Small emergency fund", "2. Full employer 401(k) match", "3. Pay off high-interest debt", "4. Roth IRA", "5. More 401(k), then taxable investing"]],
  ["The HSA", `<p>A <b>Health Savings Account</b>, available with a high-deductible health plan, is the only account with a triple tax advantage: contributions are deductible, growth is untaxed, and withdrawals for medical expenses are tax-free.</p><p>Some savers pay current medical bills out of pocket, keep the receipts, and let the HSA grow invested for decades as an extra retirement account. After 65, it can be used for any purpose, taxed like a traditional IRA if not spent on medical costs.</p>`,
   "The HSA's triple advantage", ["Deductible going in", "Tax-free growth", "Tax-free out for medical costs", "Requires a high-deductible health plan"]],
  ["529 plans and penalties", `<p>A <b>529 plan</b> is for education: contributions grow tax-free, and withdrawals for qualified education costs are untaxed. Many states give a state tax deduction for contributions. Recent rules allow limited rollovers of unused 529 money into the beneficiary's Roth IRA.</p><p>The catch with every tax-advantaged account: rules. Withdraw retirement money before about age 59½ and you'll generally owe tax plus a 10% penalty, with some exceptions. That penalty is the price of the tax break: the government wants this money saved for its purpose.</p>`,
   "Account rules to know", ["529: tax-free for qualified education costs", "Retirement withdrawals before ~59½: usually 10% penalty", "Exceptions exist, but don't plan on them", "The tax break comes with strings"]]
 ],
 dec:[
  ["A 19-year-old in a very low tax bracket wants to save for retirement. Which usually makes more sense?", "A Roth IRA, paying today's low tax and growing tax-free", "A traditional IRA, to get a deduction worth very little", "A taxable account only", "No retirement account until age 40", "At a low tax rate, paying the tax now is cheap."],
  ["An employer will add money to a worker's 401(k), but only if the worker puts in money too, up to a limit. The worker puts in less than the limit. What's he giving up?", "Free money from the employer that he could have received", "Nothing, because the match only matters for workers who are near retirement", "His Social Security", "His whole paycheck", "An employer match is one of the few true free lunches in finance: getting the full match is usually the first savings goal."]
 ],
 kase:["The first paycheck plan",[
  ["The job","At 22, Ben's older brother started his first full-time job at $55,000. The company matched 100% of 401(k) contributions up to 4% of salary. He was in a fairly low tax bracket."],
  ["The plan","He set aside a small emergency fund first. Then he put 4% into the 401(k) to get the full match: $2,200 from him and $2,200 free from his employer. He also opened a Roth IRA and set up an automatic monthly contribution, choosing a low-cost target-date index fund."],
  ["The math he saw","Using a calculator, he saw that $4,400 a year from age 22 to 67, growing at 7%, could reach well over $1 million, before counting raises or his Roth. Half of the 401(k) money came free from the match. Starting at 32 instead would have left him with roughly half as much."]
 ],[
  ["Why did he contribute exactly 4% to the 401(k)?", "That's the maximum his employer would match", "4% is the legal limit for 401(k) contributions", "His boss told him to", "It avoided all taxes", "He captured the full match.", "Reread 'The job.'"],
  ["Why did a Roth IRA suit him?", "His tax bracket was fairly low", "Roths have no rules about withdrawals or limits", "It came with a match", "It avoided the 401(k)", "Pay low taxes now, none later.", "Reread 'The plan.'"],
  ["What did waiting ten years to start cost, according to his calculation?", "Roughly half of his final total", "Nothing", "About 10% of his final total", "Everything", "Compounding rewards an early start.", "Reread 'The math he saw.'"],
  ["A Roth account's main benefit is:", "Qualified withdrawals are tax-free", "A tax deduction now, in the year you contribute", "No contribution limits", "A guaranteed return", "Pay tax now, never again.", "Traditional vs. Roth."],
  ["An HSA's 'triple tax advantage' means:", "Deductible in, tax-free growth, tax-free out for medical costs", "Three times the return of a normal savings account", "Three accounts in one", "Three times the return of an ordinary savings account in the same year", "The most tax-favored account.", "What makes an HSA special?"]
 ]],
 dive:["How the 401(k) was born",[
  ["A line in the tax code","In 1978, Congress added Section 401(k) to the Internal Revenue Code. It was meant to clarify how certain deferred pay would be taxed, and few people paid attention."],
  ["Ted Benna's idea","In 1980, a benefits consultant named Ted Benna realized the rule could let ordinary employees save part of their pay before taxes, with employer matching. He set up one of the first plans at his own firm."],
  ["The pension shift","Over the following decades, 401(k)s spread rapidly while traditional pensions, which promised a fixed retirement income, declined. Today tens of millions of Americans rely on 401(k)s, which puts investment decisions in workers' own hands."]
 ],[
  ["When was Section 401(k) added to the tax code?","1978","1935","2001","1913","A little-noticed change."],
  ["Who realized it could be used for ordinary employees' savings?","Ted Benna","John Bogle","Warren Buffett","Alan Greenspan","A benefits consultant."],
  ["What declined as 401(k)s spread?","Traditional pensions","Social Security","Bank deposits","The stock market","Workers took on more responsibility."]
 ]]
},
{title:"Capital gains and taxes on investing", desc:"Holding periods, tax-loss harvesting and why patience is taxed less",
 steps:[
  ["Capital gains", `<p>When you sell an investment for more than you paid, the profit is a <b>capital gain</b>. Your <b>cost basis</b> is what you paid, including fees. Gain = sale price − cost basis. If you sell for less, it's a <b>capital loss</b>. Nothing is taxed until you sell; until then, the gain is <b>unrealized</b>.</p><p>This simple fact is powerful. A buy-and-hold investor can let gains compound for decades without paying tax on them each year.</p>`,
   "Example", ["Bought 50 shares at $40: basis $2,000", "Sold at $70: proceeds $3,500", "Capital gain: $1,500", "Taxed only in the year of sale"]],
  ["Short-term vs. long-term", `<p>Holding period changes the tax. <b>Short-term gains</b>, on investments held one year or less, are taxed at your ordinary income tax rate. <b>Long-term gains</b>, on investments held more than a year, get lower rates: 0%, 15% or 20% at the federal level, depending on income.</p><p>For someone in the 24% bracket, holding a winner a few weeks longer to pass one year can cut the tax on the gain from 24% to 15%. Patience is literally taxed less.</p>`,
   "A $10,000 gain, 24% bracket", ["Held 11 months: taxed ≈ 24% → about $2,400", "Held 13 months: taxed ≈ 15% → about $1,500", "Savings: about $900", "Same gain, different holding period"]],
  ["Tax-loss harvesting", `<p>Capital losses offset capital gains. If you have a $5,000 gain and sell another investment at a $5,000 loss, your net gain is zero. Losses beyond your gains can offset up to $3,000 of ordinary income a year, and the rest carries forward to future years.</p><p><b>Tax-loss harvesting</b> means deliberately selling losers to capture the loss, then buying something similar to stay invested. Watch the <b>wash sale rule</b>: if you buy the same or a "substantially identical" investment within 30 days, the loss is disallowed for now.</p>`,
   "Harvesting a loss", ["Fund A down $4,000: sell it", "Buy a similar (not identical) fund B immediately", "Use the $4,000 loss to offset gains", "Don't rebuy fund A within 30 days"]],
  ["Dividends and turnover", `<p><b>Qualified dividends</b> from most U.S. stocks held long enough are taxed at the lower long-term rates. Interest from bonds and savings is taxed as ordinary income. That's one reason many planners put bonds inside tax-advantaged accounts and stocks in taxable ones, a strategy called <b>asset location</b>.</p><p>Funds that trade a lot generate gains each year that are passed to shareholders, creating taxes even if you never sold. Index funds trade little and tend to be more tax-efficient.</p>`,
   "Asset location", ["Bonds (interest taxed as income): tax-advantaged accounts", "Stocks (lower long-term rates): taxable account", "Index funds: low turnover, fewer taxes", "Active funds: more trading, more taxes"]],
  ["Step-up in basis", `<p>When someone dies, heirs generally receive investments with a <b>stepped-up basis</b>: the cost basis resets to the value at death. If a grandfather bought stock for $10,000 and it's worth $200,000 when he dies, his heirs' basis becomes $200,000. The $190,000 gain is never taxed as a capital gain.</p><p>It's one of the largest tax breaks in the U.S. code and a big reason wealthy families hold appreciated assets for life rather than selling. Some propose changing it; others defend it. Either way, it shows how much tax rules shape investing behavior.</p>`,
   "Step-up example", ["Grandfather's basis: $10,000", "Value at death: $200,000", "Heirs' new basis: $200,000", "Sell immediately: little or no capital gains tax"]]
 ],
 dec:[
  ["You've held a stock for 11 months with a large gain and want to sell. If nothing else matters, what might you consider?", "Waiting past one year so the gain is taxed at the lower long-term rate", "Selling immediately before the price can fall back", "Selling at once, because the tax rate goes up after a full year has passed", "Nothing; holding period doesn't matter", "Crossing one year can lower the tax rate on the gain."],
  ["You sell a fund at a loss and buy it back two weeks later. What happens to the loss for tax purposes?", "It's disallowed for now under the wash sale rule", "It doubles and can be used twice", "It becomes a long-term gain", "It's always allowed, as long as you held the fund over a year", "Rebuying within 30 days triggers the wash sale rule."]
 ],
 kase:["The trader and the holder",[
  ["Two approaches","In 2023, two friends, Dovid and Yosef, each made $10,000 of profit from the same stock. Dovid bought and sold within six months. Yosef held his shares for 14 months before selling."],
  ["Tax time","Both were in the 22% bracket. Dovid's short-term gain was taxed as ordinary income: about $2,200. Yosef's long-term gain was taxed at 15%: about $1,500. Same profit, $700 apart."],
  ["Bigger lesson","Yosef also pointed out that Dovid had traded several other times that year, paying taxes on each gain as he went, while Yosef's other investments kept growing untaxed because he hadn't sold. Over decades, deferring taxes lets more money compound."]
 ],[
  ["What was the difference in how they held the stock?","Dovid held six months; Yosef held 14 months","Dovid held longer","They held it the same length of time","Dovid held for three years; Yosef sold within a week","Short-term vs. long-term.","Reread 'Two approaches.'"],
  ["How much less tax did Yosef pay?","About $700","About $7,000","Nothing less","About $70","$2,200 vs. $1,500.","Reread 'Tax time.'"],
  ["Why does deferring taxes help over decades?","Untaxed gains keep compounding","Taxes disappear after ten years","The government pays interest on them","It doesn't help","More money stays invested.","Reread 'Bigger lesson.'"],
  ["A capital gain is taxed:","When the investment is sold","Every year as it rises","Never","When it's bought","Unrealized gains aren't taxed.","When is it taxed?"],
  ["Tax-loss harvesting means:", "Selling losing investments to offset gains, then staying invested in something similar", "Avoiding all taxes on investments forever", "Buying only the stocks that fell the most last year", "Buying only those stocks that fell the most during the last year, and then selling them in December", "Turning losses into tax savings.", "What do you harvest?"]
 ]],
 dive:["The tax that started in 1913",[
  ["No separate rate","When the modern income tax began in 1913, capital gains were taxed exactly like wages. There was no special lower rate."],
  ["A lower rate appears","In 1921, Congress created a lower rate for gains on assets held more than two years, arguing that high taxes discouraged people from selling and reinvesting. The rules have changed dozens of times since."],
  ["An old argument","Supporters of lower rates say they encourage investment and avoid taxing inflation. Critics say they mainly benefit wealthy households, who own most stocks. The debate, a century old, continues in nearly every tax bill."]
 ],[
  ["How were capital gains taxed in 1913?","Exactly like wages","Not at all","At a 50% rate","Only on houses","No special rate."],
  ["When did Congress first create a lower rate for long-held assets?","1921","1913","1986","2001","For assets held over two years."],
  ["What do critics say about lower capital gains rates?","They mainly benefit wealthy households","They raise taxes for everyone","They ban investing","They were never used","A long-running debate."]
 ]]
},
{title:"Real estate investing", desc:"Cap rates, leverage, rental math and REITs",
 steps:[
  ["Income property", `<p>Investors buy rental property for two kinds of return: <b>cash flow</b> from rent after expenses, and <b>appreciation</b> as the property's value rises. Expenses go far beyond the mortgage: property taxes, insurance, repairs, vacancies when the unit sits empty, and often a property manager.</p><p>Beginners often underestimate those costs. A common rule of thumb is that operating expenses eat 35% to 50% of rent, before the mortgage.</p>`,
   "A rental's monthly math (example)", ["Rent: $2,000", "Taxes, insurance, repairs, vacancy, management: −$800", "Net operating income: $1,200", "Mortgage payment: −$1,000 → cash flow: $200"]],
  ["The cap rate", `<p>The <b>capitalization rate</b> compares a property's yearly <b>net operating income (NOI)</b>, income after expenses but before the mortgage, to its price:</p><div class="idea"><span>The big idea</span>The cap rate tells you how much yearly profit a building earns for each dollar of its price. A higher cap rate means more income for the money, but often more risk.</div><p>A building earning $60,000 of NOI and selling for $1 million has a 6% cap rate. Cap rates work like an earnings yield: lower cap rates mean investors pay more for each dollar of income, usually for safer locations; higher cap rates mean cheaper prices and more risk.</p>`,
   "Cap rates compared", ["NOI $60,000, price $1,000,000: 6% cap rate", "Prime city building: often 4–5%", "Smaller town or riskier property: 7–10%", "Rising interest rates tend to push cap rates up"]],
  ["Leverage in real estate", `<p>Most real estate is bought with a mortgage, so leverage magnifies results. Buy a $300,000 property with $60,000 down. If it rises 10% to $330,000, your equity grows by $30,000, a 50% gain on your money. If it falls 10%, you lose half your down payment.</p><p>Leverage also affects cash flow. If interest rates rise, mortgage payments on new purchases can exceed rental income, turning a good property into a money-loser. Many investors were caught this way after 2022.</p>`,
   "20% down on $300,000", ["Price rises 10%: equity +$30,000 (+50%)", "Price falls 10%: equity −$30,000 (−50%)", "Price falls 20%: equity wiped out", "Higher rates can turn cash flow negative"]],
  ["REITs", `<p>A <b>Real Estate Investment Trust (REIT)</b> is a company that owns income-producing property: apartments, warehouses, cell towers, data centers, shopping centers. REITs must pay out at least 90% of their taxable income as dividends, so they tend to have high yields.</p><p>REITs let you own a diversified slice of real estate for the price of one share, with no tenants calling at midnight. The trade-off: REIT shares trade like stocks and can swing much more than the value of their buildings, and REIT dividends are usually taxed as ordinary income.</p>`,
   "Direct ownership vs. REIT", ["Direct: control, leverage, tax benefits, lots of work", "Direct: concentrated in one property", "REIT: diversified, liquid, no management work", "REIT: stock-like price swings"]],
  ["Is a home an investment?", `<p>A home you live in is partly an investment and partly a place to live. Over the long run, U.S. home prices have risen a little faster than inflation on average, much less than stocks. But a paid-off home saves rent for decades, and mortgage payments act as forced savings.</p><p>The biggest mistake is treating a home purely as a bet on prices, as many did before 2008. Buy a home because you want to live there for years and can afford it, not because prices "always go up."</p>`,
   "A home: investment and expense", ["Long-run price growth: modestly above inflation", "Saves rent once paid off", "Mortgage payments build equity", "Not a guaranteed money-maker (remember 2008)"]]
 ],
 dec:[
  ["Two buildings earn the same yearly profit, but one is priced much lower than the other. Which has the higher cap rate?", "The cheaper one, because the same income costs less to buy", "The more expensive one, because it costs more", "They're the same, because the income is the same", "The pricier one, because buyers pay more for buildings that earn more", "Same income at a lower price means a higher cap rate, and usually more risk, which is often why it's cheaper."],
  ["Why do REITs typically pay high dividends?", "They must pay out at least 90% of taxable income", "They are guaranteed by the government", "Real estate never loses value", "The government guarantees their rents each year", "The payout rule is part of their tax status."]
 ],
 kase:["The duplex",[
  ["The purchase","Eli's uncle bought a two-unit house for $400,000 with $80,000 down. Each unit rented for $1,800. On paper, $3,600 a month minus a $2,300 mortgage looked like $1,300 of profit."],
  ["The real expenses","Property taxes and insurance cost $700 a month. A new roof cost $14,000 in year two. One unit sat empty for three months between tenants. Averaged out, his real cash flow was closer to $200 a month."],
  ["Still a good deal?","Over ten years, the house rose to $560,000, and the tenants paid down much of his mortgage. His $80,000 grew to about $300,000 of equity. He told Eli that rentals can build wealth, but through patience and leverage, not the easy monthly profits beginners imagine."]
 ],[
  ["What did the uncle first expect as monthly profit?","$1,300","$200","$3,600","Nothing","Rent minus mortgage only.","Reread 'The purchase.'"],
  ["What did he leave out of his first estimate?", "Taxes, insurance, repairs and vacancies", "The monthly mortgage payment", "The rent", "The down payment", "Operating expenses add up.", "Reread 'The real expenses.'"],
  ["How did the rental mainly build his wealth?", "Appreciation and tenants paying down the mortgage over time", "Large monthly profits from rent after all costs", "Avoiding all taxes", "Large monthly profits that were left over from the rent after all of the costs", "Patience and leverage.", "Reread 'Still a good deal?'"],
  ["The cap rate equals:", "Net operating income divided by property price", "Yearly rent divided by the mortgage balance", "Price divided by rent", "The mortgage interest rate", "An income yield on the property.", "The formula."],
  ["A REIT is:", "A company that owns income-producing real estate and pays out most of its income", "A type of mortgage used for apartment buildings", "A government bond that pays for public housing projects", "A government bond that pays for the building of new public housing projects in large cities", "Real estate in a stock.", "What is a REIT?"]
 ]],
 dive:["The man who owned Manhattan",[
  ["A fur trader turns landlord","John Jacob Astor arrived in America from Germany in 1784 with almost nothing. He built a fortune in the fur trade, becoming one of the first American multimillionaires."],
  ["Betting on the city","Astor used his fortune to buy farmland on Manhattan north of the city's edge, believing New York would grow toward it. He leased the land rather than selling it, collecting rent as the city expanded."],
  ["The richest American","When he died in 1848, Astor was the richest man in America. His story illustrates a classic real estate idea: buy where growth is heading, and let time and rising rents do the work."]
 ],[
  ["How did Astor first make his fortune?", "The fur trade", "Banking and lending money", "Railroads", "Oil", "He came with almost nothing."],
  ["Where did Astor buy land?", "Manhattan farmland north of the city's edge", "Gold fields in California and Alaska", "Downtown London", "Florida beaches", "He bet on New York's growth."],
  ["What real estate idea does his story show?", "Buy where growth is heading and let time work", "Always sell quickly, before prices change", "Sell land quickly, before its price has time to change", "Only buy in city centers", "Patience and location."]
 ]]
},
{title:"Estate planning basics", desc:"Wills, beneficiaries, trusts and protecting what you build",
 steps:[
  ["Why it matters at any age", `<p><b>Estate planning</b> means deciding what happens to your money, property and responsibilities if you die or can't make decisions. It isn't just for the wealthy. Anyone with a bank account, a retirement plan, a car or children needs at least a basic plan.</p><p>Without a plan, state law decides who gets your property and, if you have young children, a court decides who raises them. The process can be slow, costly and public.</p>`,
   "Without a plan", ["State law decides who inherits", "A court may choose a guardian for children", "Process can take months or years", "Court records are often public"]],
  ["The will", `<p>A <b>will</b> states who receives your property and names an <b>executor</b> to carry out your wishes and a <b>guardian</b> for minor children. When you die, the will usually goes through <b>probate</b>, a court process that confirms the will, pays debts and taxes, and distributes what's left.</p><p>Probate can take months or more and may cost a few percent of the estate in legal and court fees, depending on the state. Some assets skip probate entirely, which you'll see next.</p>`,
   "A will names", ["Who receives your property", "An executor to handle the estate", "A guardian for minor children", "Usually goes through probate"]],
  ["Beneficiary designations", `<p>Retirement accounts, life insurance and many bank and brokerage accounts let you name a <b>beneficiary</b> directly. These pass straight to the named person, outside probate, and they <i>override your will</i>.</p><p>That makes them powerful and dangerous. A man who names a beneficiary on his 401(k) at age 25 and never updates it may leave his retirement savings to someone he hasn't spoken to in 30 years, no matter what his will says. Reviewing beneficiaries after every major life change is one of the simplest and most important steps in financial planning.</p>`,
   "Beneficiary rules", ["Pass directly, outside probate", "Override what the will says", "Name a primary and a contingent beneficiary", "Review after marriage, children or divorce"]],
  ["Trusts", `<p>A <b>trust</b> is a legal arrangement in which a <b>trustee</b> holds and manages property for <b>beneficiaries</b> according to written instructions. A <b>revocable living trust</b> can be changed during your life and helps assets avoid probate. An <b>irrevocable trust</b> generally can't be changed, but may offer tax or protection benefits.</p><p>Trusts are useful when beneficiaries are young or inexperienced with money: instead of a 19-year-old inheriting $500,000 at once, a trust can pay for education and release money in stages.</p>`,
   "What a trust can do", ["Avoid probate (revocable living trust)", "Manage money for minors or inexperienced heirs", "Release money in stages", "Set conditions for how money is used"]],
  ["Power of attorney and the estate tax", `<p>A <b>durable power of attorney</b> names someone to handle your finances if you can't. A <b>health care proxy</b> names someone to make medical decisions. These matter as much as a will, because illness or injury can happen at any age.</p><p>The federal <b>estate tax</b> applies only to very large estates, above an exemption of many millions of dollars per person, which Congress changes from time to time. Fewer than 1 in 1,000 estates owe it. For most families, the bigger risks are a missing will, an outdated beneficiary or a lack of planning.</p>`,
   "The basic estate plan", ["Will (and guardian if you have children)", "Up-to-date beneficiary designations", "Durable power of attorney", "Health care proxy", "Trust if needed for complex situations"]]
 ],
 dec:[
  ["A man's will leaves everything to his children, but his 401(k) still names his brother as beneficiary from 20 years ago. Who gets the 401(k)?", "The brother, because beneficiary designations override the will", "The children, because a newer will overrides old forms", "The court splits it", "The children, because a will always overrides any form that was signed before it", "Beneficiary designations pass outside the will."],
  ["Parents want money for their son to be used for college, not handed over all at once at 18. Which tool fits best?", "A trust with instructions for how and when money is released", "A beneficiary designation naming the son directly", "Nothing; it's not possible", "A credit card in his name", "Trusts can set conditions and stages."]
 ],
 kase:["The forgotten form",[
  ["The account","When Natan's great-uncle started his first job at 24, he named his best friend as beneficiary on his life insurance policy and 401(k). He had no family of his own then."],
  ["Years later","He married, had three sons and wrote a will leaving everything to his family. But he never updated the beneficiary forms. When he died suddenly at 58, the life insurance and 401(k), worth over $600,000, went by law to his old friend."],
  ["What the family learned","The will covered only a small part of his wealth. Natan's father now reviews every family member's beneficiary forms once a year and after every major life event. 'The forms nobody reads,' he says, 'can matter more than the will everyone reads.'"]
 ],[
  ["Why did the great-uncle name his friend?", "He had no family of his own at 24", "The friend asked him to", "Burning old notes was required by law", "His employer chose", "Life circumstances changed later.", "Reread 'The account.'"],
  ["Why did the 401(k) and insurance go to the friend?","Beneficiary forms override the will","The will was invalid","The will was found to be invalid by the court","The court chose the friend","Designations pass outside the will.","Reread 'Years later.'"],
  ["What habit did Natan's father adopt?", "Reviewing beneficiary forms yearly and after big life events", "Never writing a will, to keep things simple", "Avoiding life insurance", "Leaving every form blank, so that the court could decide it for him", "Simple and important.", "Reread 'What the family learned.'"],
  ["Probate is:", "The court process that settles an estate under a will", "A type of trust used to avoid estate taxes", "A tax on income", "A life insurance policy", "Confirms the will and distributes property.", "What happens to a will?"],
  ["A durable power of attorney:", "Names someone to handle your finances if you can't", "Transfers ownership of your house to a relative", "Transfers the ownership of your house to a relative", "Applies only after death", "Planning for incapacity.", "What does it do?"]
 ]],
 dive:["Andrew Carnegie's gospel of wealth",[
  ["From bobbin boy to steel king","Andrew Carnegie came to America from Scotland as a poor boy in 1848 and worked as a bobbin boy in a cotton mill for $1.20 a week. He built Carnegie Steel into a giant and sold it in 1901 for about $480 million."],
  ["A famous essay","In 1889, Carnegie wrote that a man who dies rich dies disgraced. He argued that the wealthy should give away their fortunes during their lives, wisely, rather than pass huge sums to heirs who hadn't earned them."],
  ["Thousands of libraries","Carnegie gave away about 90% of his fortune, funding more than 2,500 public libraries around the world, along with universities and research institutions. His essay still influences how wealthy people think about inheritance."]
 ],[
  ["What was Carnegie's first job in America?", "Bobbin boy in a cotton mill", "President of a small bank", "Railroad owner", "Steel buyer", "He earned $1.20 a week."],
  ["What did Carnegie argue about dying rich?","A man who dies rich dies disgraced","Fortunes should always go to heirs","Wealth should be buried","Giving is wasteful","Give it away wisely while alive."],
  ["About how many public libraries did Carnegie fund?","More than 2,500","About 25","Exactly one","None","Around the world."]
 ]]
},
{title:"Building wealth as an owner", desc:"Why most great fortunes are built through ownership, and your plan from here",
 steps:[
  ["Earning vs. owning", `<p>There are two broad ways to build wealth. You can earn a salary and save part of it, which works, especially with compounding. Or you can <b>own</b> assets that grow: businesses, stocks, property. Most of the largest fortunes come from ownership, because an owner's share of a growing business can multiply in ways a paycheck can't.</p><p>The good news: through index funds and retirement accounts, anyone can be a part-owner of thousands of businesses, starting with a few dollars.</p>`,
   "Two paths", ["Earning: trade time for money, save part", "Owning: hold assets that grow on their own", "Most large fortunes come from ownership", "Index funds make anyone a part-owner"]],
  ["Equity and the entrepreneur", `<p>Founders who own a business build <b>equity</b>, the value of their ownership. A business earning $500,000 a year in profit might sell for several times that amount, because buyers pay for future profits. That multiple is why selling a business can create far more wealth than years of salary.</p><p>But most new businesses don't survive. Roughly half of U.S. businesses close within five years. Entrepreneurs trade the safety of a paycheck for a chance at much larger rewards, which is why the planning skills from weeks 16 to 20 matter so much.</p>`,
   "Why owners can build wealth fast", ["Profit: $500,000 a year", "Buyers may pay 4–8× profit", "Sale value: $2–4 million", "But about half of new businesses close within five years"]],
  ["Compounding an owner's mindset", `<p>Great investors and business owners think the same way: reinvest profits into things that earn a high return, avoid ruinous debt, keep costs low, and be patient. Berkshire Hathaway has famously never paid a dividend; Buffett reinvested its profits for decades.</p><p>For an individual, the same mindset means investing raises instead of spending them, buying assets that produce income, and avoiding the expensive debt that works compounding against you.</p>`,
   "The owner's habits", ["Reinvest profits at high returns", "Avoid ruinous debt", "Keep costs low", "Think in decades"]],
  ["Risk management for builders", `<p>Building wealth means taking risks, but smart builders never take risks that could wipe them out. That's why they keep emergency funds, carry insurance, avoid heavy personal guarantees on business debt, and diversify once wealth is built.</p><p>The common thread from every crisis you've studied, from 1929 margin buyers to 2008 banks to Thai developers borrowing in dollars, is the same: leverage plus surprise equals ruin. Survive first; then compound.</p>`,
   "Survive, then compound", ["Emergency fund and insurance first", "Limit debt you personally guarantee", "Diversify once you've built wealth", "Never risk what you can't afford to lose"]],
  ["Your plan from here", `<p>You've now covered what many college finance students learn in their first two years: how money is created, how economies grow and stumble, how markets work, how companies are valued and financed, and how to protect what you build.</p><p>The next step is practice. Read the business news with these lessons in mind. Follow a company you like and read its 10-K. Open a custodial or Roth IRA when you have earned income and invest in a low-cost index fund. The concepts are now yours; time is your biggest advantage.</p>`,
   "Next steps", ["Read business news critically", "Follow one company and read its annual report", "Open a Roth IRA when you have earned income", "Invest in low-cost index funds, automatically", "Keep learning: this is just the foundation"]]
 ],
 dec:[
  ["Two people each earn $70,000 a year. One saves 15% and invests it in index funds; the other saves 15% in a savings account earning less than inflation. Over 40 years, who most likely ends up wealthier?", "The index fund investor, because ownership compounds faster", "The savings account saver, because it's safer", "The savings account saver, because his balance can never go down", "Neither; saving doesn't build wealth", "Owning growing businesses has historically compounded far faster than cash."],
  ["A business owner wants to expand by personally guaranteeing a loan larger than everything he owns. What's the main risk?", "One bad surprise could wipe him out completely", "He'll pay too little interest for the bank to agree", "His business will grow too fast", "There's no risk with a guarantee", "Leverage plus surprise equals ruin."]
 ],
 kase:["The repair shop",[
  ["The start","At 23, Ari's uncle opened a phone and console repair shop with $15,000 of savings and no loans. For two years he paid himself very little and reinvested profits into tools and training."],
  ["Growth","By year eight, he had three locations and earned $400,000 a year in profit. He kept a large cash reserve, carried insurance and refused offers to expand with heavy debt. He also put part of each year's profit into index funds."],
  ["The sale","At 38, a national chain bought his business for $1.8 million, about 4.5 times profit. Combined with his index funds, he had built several million dollars. He told Ari the secret wasn't one big risk; it was reinvesting patiently and never risking everything at once."]
 ],[
  ["What did the uncle do with early profits?","Reinvested them in tools and training","Spent them on a new car","Paid himself a large salary","Gave them away","Reinvesting builds the business.","Reread 'The start.'"],
  ["How did he protect himself as he grew?", "Cash reserve, insurance and avoiding heavy debt", "Borrowing as much as possible to grow faster", "Putting everything into one stock", "Borrowing as much as he could in order to grow faster", "Survive first.", "Reread 'Growth.'"],
  ["Why was the sale price so much larger than one year's profit?", "Buyers pay a multiple of profit for future earnings", "The chain made a mistake and badly overpaid", "The chain that bought it had made a mistake and badly overpaid", "The shops were made of gold", "About 4.5 times profit.", "Reread 'The sale.'"],
  ["Most of the largest fortunes come from:", "Owning assets like businesses and stocks", "Salaries alone, saved carefully over many years", "Lottery winnings", "Savings accounts", "Ownership compounds.", "Earning vs. owning."],
  ["'Leverage plus surprise equals ruin' means:", "Heavy debt leaves no room for unexpected events", "Debt always makes a business grow faster", "Surprises never happen", "Heavy debt always makes a business grow faster than it should", "The lesson of every crisis.", "What did 1929, 2008 and 1997 share?"]
 ]],
 dive:["The janitor's fortune",[
  ["A quiet life","Ronald Read of Brattleboro, Vermont, worked for decades as a gas station attendant and later as a janitor at a department store. He drove a used car and wore old clothes."],
  ["The surprise","When he died in 2014 at age 92, his family discovered he had built a fortune of about $8 million. He had quietly bought shares of well-known, dividend-paying companies for decades, reinvested the dividends, and rarely sold."],
  ["His gift","He left most of it to his local hospital and library. His story spread worldwide as proof that patience, diversification and compounding can turn an ordinary income into extraordinary wealth."]
 ],[
  ["What jobs did Ronald Read work?", "Gas station attendant and janitor", "President of a small bank", "Manager of a large hedge fund", "Real estate developer", "An ordinary income."],
  ["About how much was his fortune when he died?","About $8 million","About $8,000","About $800 million","Nothing","A surprise to everyone."],
  ["How did he build it?", "Buying dividend stocks for decades, reinvesting and rarely selling", "Winning the state lottery twice", "Day trading tech stocks with borrowed money", "Trading technology stocks each day with money that he had borrowed", "Patience and compounding."]
 ]]
}
], [
 ["Roth account","A retirement account funded with after-tax money whose qualified withdrawals are tax-free."],
 ["Health Savings Account (HSA)","An account with tax-deductible contributions, tax-free growth and tax-free withdrawals for medical costs."],
 ["Long-term capital gain","Profit on an investment held more than one year, taxed at lower rates."],
 ["Wash sale rule","A rule that disallows a tax loss if a substantially identical investment is bought within 30 days."],
 ["Cap rate","A property's net operating income divided by its price."],
 ["REIT","A real estate investment trust: a company owning income-producing property that pays out most of its income."],
 ["Probate","The court process that settles an estate under a will."],
 ["Trust","An arrangement in which a trustee manages property for beneficiaries under written instructions."],
 ["Equity","The value of an owner's stake after debts are subtracted."]
]);
