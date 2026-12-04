// Investor Academy - Analyst Level, Module 2: What Is a Company Really Worth? (Valuation)
// 8 lessons + a Valuation Mystery challenge. Reading level: grades 9-10.
// Every lesson uses the same practice company, Granite Gear Co. (made up), so the numbers connect.

window.ANALYST_MODULES = window.ANALYST_MODULES || [];
window.ANALYST_MODULES.push({
id: "A2",
title: "What Is a Company Really Worth?",
summary: "Price is what you pay. Value is what you get. Learn the tools professionals use to decide whether a stock is cheap, fair or too expensive.",
practiceCompany: {
  name: "Granite Gear Co.",
  about: "A made-up company that makes hiking backpacks. Its numbers are simple so you can focus on the ideas.",
  revenue: 2000000, netIncome: 200000, shares: 100000, sharePrice: 40, cash: 300000, debt: 500000,
  operatingCashFlow: 260000, capitalExpenditures: 80000, dividendPerShare: 0.80, equity: 1600000, growthRate: 10
},
lessons: [

{
  id: "A2-1", title: "Price vs. Value", minutes: 10,
  objective: "Explain the difference between a stock's price and a business's value, and calculate market capitalization.",
  sections: [
    { heading: "Two different numbers", text: "A stock's price is set every second by buyers and sellers. A business's value is what all its future profits are really worth. The two are often close, but not always. Fear can push a price far below value; excitement can push it far above." },
    { heading: "Market capitalization", text: "To compare whole companies, multiply the share price by the number of shares. This is the market capitalization, or market cap. It is the price the stock market is putting on the entire company today." },
    { heading: "A famous idea", text: "Warren Buffett, quoting his teacher Benjamin Graham, says: price is what you pay, value is what you get. In the short run the market is like a voting machine (popularity). In the long run it is like a weighing machine (real profits)." },
    { heading: "Why it matters this year", text: "In November 2026 Nvidia's stock fell about 25% in one month and then jumped 31% in one day. Did the business really lose a quarter of its value and then get it back? Mostly the price moved on fear and relief, while the business kept selling chips." }
  ],
  terms: [
    { term: "Market capitalization", def: "Share price × number of shares. The stock market's price tag on the whole company." },
    { term: "Intrinsic value", def: "What a business is really worth based on the cash it will earn in the future." },
    { term: "Undervalued", def: "When the price is below what you believe the business is worth." },
    { term: "Overvalued", def: "When the price is above what you believe the business is worth." }
  ],
  workedExample: "Granite Gear has 100,000 shares at $40 each. Market cap = 100,000 × $40 = $4,000,000. The stock market is saying the whole company is worth $4 million today.",
  quiz: [
    { q: "Granite Gear's market cap is:", options: ["$40", "$400,000", "$4,000,000", "$2,000,000"], answer: 2, explain: "100,000 shares × $40 = $4,000,000." },
    { q: "If Granite Gear's price falls to $30 but nothing changes in the business, what happened?", options: ["The business became worth less", "The price fell; the value may not have changed", "The company lost 25% of its customers", "The number of shares fell"], answer: 1, explain: "Price and value can separate. A falling price alone does not prove the business got worse." },
    { q: "What does 'the market is a voting machine in the short run' mean?", options: ["People vote on prices at elections", "Short-term prices reflect popularity and feelings", "Prices never change", "Only big investors can vote"], answer: 1, explain: "In the short run, prices follow what is popular. In the long run, they follow profits." },
    { q: "Company X has 2 billion shares at $50. Its market cap is:", options: ["$100 billion", "$25 billion", "$52 billion", "$1 billion"], answer: 0, explain: "2 billion × $50 = $100 billion." }
  ],
  boss: { question: "Two companies each have a share price of $100. Company A has 10 million shares. Company B has 500 million shares. Which company does the market value more, and by how much? Why is comparing share prices alone misleading?", answer: "Company A's market cap is $1 billion; Company B's is $50 billion, so B is valued 50 times more. A share price alone tells you nothing about the size of the company, because companies divide themselves into very different numbers of shares." },
  journal: "Think about a time when something's price was very different from what it was really worth to you (a collectible, a ticket, a used game). What made the price and the value separate?"
},

{
  id: "A2-2", title: "Earnings Per Share and the P/E Ratio", minutes: 10,
  objective: "Calculate EPS and the P/E ratio and explain what a high or low P/E means.",
  sections: [
    { heading: "Earnings per share", text: "Earnings per share (EPS) is the company's net income divided by its number of shares. It tells you how much profit belongs to each share you own." },
    { heading: "The P/E ratio", text: "The price-to-earnings ratio (P/E) is the share price divided by EPS. It answers a simple question: how many dollars are investors paying for each $1 of yearly profit?" },
    { heading: "High or low?", text: "A P/E of 10 means paying $10 for $1 of profit. A P/E of 40 means paying $40. Investors pay a high P/E when they expect profits to grow fast. A low P/E can mean a bargain, or it can mean investors expect trouble." },
    { heading: "The trap", text: "A P/E is only as good as the 'E'. If profits are about to shrink, a low P/E is not cheap. If profits are about to double, a high P/E may be fair. Always ask what will happen to earnings next." }
  ],
  terms: [
    { term: "EPS (earnings per share)", def: "Net income ÷ number of shares." },
    { term: "P/E ratio", def: "Share price ÷ EPS. Dollars paid for each $1 of yearly profit." },
    { term: "Earnings yield", def: "EPS ÷ price, the P/E flipped upside down, shown as a percent." },
    { term: "Value trap", def: "A stock that looks cheap but keeps falling because its business is shrinking." }
  ],
  workedExample: "Granite Gear earned $200,000 with 100,000 shares, so EPS = $2.00. At $40 per share, P/E = $40 ÷ $2 = 20. Investors pay $20 for each $1 of profit. Its earnings yield is 1 ÷ 20 = 5%.",
  quiz: [
    { q: "Granite Gear's EPS is:", options: ["$0.50", "$2.00", "$20", "$200,000"], answer: 1, explain: "$200,000 ÷ 100,000 shares = $2.00." },
    { q: "Granite Gear's P/E ratio is:", options: ["2", "10", "20", "40"], answer: 2, explain: "$40 ÷ $2 = 20." },
    { q: "Which usually has the higher P/E?", options: ["A fast-growing software company", "A slow, steady electric utility", "They are always equal", "A company losing money"], answer: 0, explain: "Investors pay more today for companies they expect to grow fast." },
    { q: "A stock has a P/E of 5, which looks cheap, but its sales are falling every year. This may be a:", options: ["Growth stock", "Value trap", "Dividend king", "IPO"], answer: 1, explain: "A low P/E can be a warning that profits are expected to shrink." }
  ],
  boss: { question: "Granite Gear's profit doubles next year to $400,000, and the share price stays at $40. What are the new EPS and P/E? If investors still want to pay a P/E of 20, what share price would that mean?", answer: "New EPS = $400,000 ÷ 100,000 = $4. New P/E = $40 ÷ $4 = 10. At a P/E of 20, the price would be 20 × $4 = $80, double today's price. When profit grows and the P/E stays the same, the price grows with the profit." },
  journal: "Would you rather own a company with a P/E of 8 or a P/E of 35? Explain what you would need to know first before deciding."
},

{
  id: "A2-3", title: "Growth and the PEG Ratio", minutes: 10,
  objective: "Use the PEG ratio to compare companies that grow at different speeds.",
  sections: [
    { heading: "The problem with P/E alone", text: "A P/E of 30 sounds expensive, and a P/E of 15 sounds cheap. But what if the first company grows profits 30% a year and the second grows 3%? Comparing P/E without growth is like comparing car prices without asking how fast they go." },
    { heading: "The PEG ratio", text: "The PEG ratio divides the P/E by the yearly growth rate of profits (as a whole number). P/E 30 ÷ growth 30 = PEG 1.0. P/E 15 ÷ growth 3 = PEG 5.0. Peter Lynch, a famous fund manager, used this tool. A PEG near 1 or below is often considered reasonable." },
    { heading: "The power of compounding", text: "Profits that grow 20% a year double in about 3.6 years (Rule of 72: 72 ÷ 20). Profits that grow 5% a year take about 14 years to double. Over a decade, the gap becomes enormous." },
    { heading: "The danger", text: "Growth forecasts are guesses. In 2026, memory-chip makers like Micron grew very fast because AI data centers needed memory. But chip demand has crashed before when supply caught up. High growth rarely lasts forever, so a PEG built on a too-hopeful forecast is misleading." }
  ],
  terms: [
    { term: "Growth rate", def: "How fast profits (or sales) increase each year, as a percent." },
    { term: "PEG ratio", def: "P/E ÷ expected yearly profit growth rate." },
    { term: "Rule of 72", def: "72 ÷ growth rate ≈ years for something to double." },
    { term: "Cyclical company", def: "A company whose profits rise and fall with the economy or with supply and demand, like chip makers or steel makers." }
  ],
  workedExample: "Granite Gear's P/E is 20 and its profits grow about 10% a year. PEG = 20 ÷ 10 = 2.0. A rival with a P/E of 30 growing 30% has a PEG of 1.0. The rival has the higher P/E but may actually be the better deal for its growth.",
  quiz: [
    { q: "Granite Gear's PEG ratio is:", options: ["0.5", "1.0", "2.0", "200"], answer: 2, explain: "P/E 20 ÷ growth 10 = 2.0." },
    { q: "A company has a P/E of 24 and grows 12% a year. Its PEG is:", options: ["2.0", "0.5", "12", "288"], answer: 0, explain: "24 ÷ 12 = 2.0." },
    { q: "At 18% growth, about how long until profits double?", options: ["2 years", "4 years", "8 years", "18 years"], answer: 1, explain: "72 ÷ 18 = 4 years." },
    { q: "Why might a PEG ratio mislead you?", options: ["It uses the share price", "It depends on a growth forecast that may be wrong", "It is always above 1", "It ignores the company's name"], answer: 1, explain: "If the growth forecast is too hopeful, the PEG makes a stock look cheaper than it really is." }
  ],
  boss: { question: "Company A: P/E 40, growing 40% a year. Company B: P/E 12, growing 4% a year. Calculate both PEG ratios. Then explain what could go wrong with each company that the PEG ratio does not show.", answer: "A's PEG = 40 ÷ 40 = 1.0. B's PEG = 12 ÷ 4 = 3.0. A looks better by PEG, but 40% growth is hard to keep up; if growth slows, its high P/E could collapse. B looks expensive for its growth, but it may be steady and safe, pay dividends, or be about to improve. The PEG is a starting point, not an answer." },
  journal: "Pick a company you know. Do you think it will grow faster or slower than 10% a year over the next five years? What evidence would change your mind?"
},

{
  id: "A2-4", title: "Enterprise Value: Don't Forget the Debt", minutes: 10,
  objective: "Calculate enterprise value and explain why debt and cash change what a company is really worth to a buyer.",
  sections: [
    { heading: "Buying the whole house", text: "Imagine buying a house for $300,000 that still has a $100,000 loan on it you must pay off. Your real cost is $400,000. If the house also has $20,000 in a safe that you get to keep, your real cost is $380,000. Companies work the same way." },
    { heading: "Enterprise value", text: "Enterprise value (EV) = market cap + debt − cash. It is the true price of buying the entire business, including paying off its loans and keeping its cash. Professionals use EV when one company buys another." },
    { heading: "Why it matters", text: "Two companies can have the same market cap but very different debts. The one with huge debt is really more expensive and riskier, because the debt must be paid before shareholders get anything." },
    { heading: "Debt and interest rates", text: "When the Federal Reserve raised interest rates in September 2026, companies with big debts had to pay more interest when they borrowed again. That money comes out of profits that would have gone to shareholders." }
  ],
  terms: [
    { term: "Enterprise value (EV)", def: "Market cap + debt − cash. The full price of buying the whole business." },
    { term: "Net debt", def: "Debt − cash. Negative net debt means the company has more cash than debt." },
    { term: "Leverage", def: "Using borrowed money. It raises gains when things go well and losses when they don't." },
    { term: "Acquisition", def: "When one company buys another." }
  ],
  workedExample: "Granite Gear: market cap $4,000,000 + debt $500,000 − cash $300,000 = enterprise value $4,200,000. A buyer would really be paying $4.2 million, not $4 million.",
  quiz: [
    { q: "Granite Gear's enterprise value is:", options: ["$4,000,000", "$4,200,000", "$4,800,000", "$3,800,000"], answer: 1, explain: "$4,000,000 + $500,000 − $300,000 = $4,200,000." },
    { q: "Granite Gear's net debt is:", options: ["$200,000", "$800,000", "$500,000", "−$200,000"], answer: 0, explain: "$500,000 debt − $300,000 cash = $200,000." },
    { q: "Two companies both have a $10 billion market cap. Company A has $8 billion of debt; Company B has none. Which has the higher EV?", options: ["A", "B", "They are equal", "Can't tell without the share price"], answer: 0, explain: "A's EV includes its $8 billion of debt." },
    { q: "Why are heavily indebted companies hurt by rising interest rates?", options: ["They must pay more interest when they borrow again", "Their stock is removed from the index", "They must cut their share count", "Debt disappears when rates rise"], answer: 0, explain: "Higher rates mean higher interest costs, which reduce profit." }
  ],
  boss: { question: "Company C: market cap $50 billion, debt $30 billion, cash $5 billion. Company D: market cap $60 billion, debt $0, cash $15 billion. Calculate both EVs. Which is really the more expensive company to buy, and which would you rather own if interest rates rise? Explain.", answer: "C's EV = 50 + 30 − 5 = $75 billion. D's EV = 60 + 0 − 15 = $45 billion. Even though D's market cap is higher, C is far more expensive to buy outright. If rates rise, D is safer: it owes nothing and earns more interest on its cash, while C's interest costs climb." },
  journal: "Would you rather run a company with lots of debt or no debt at all? Describe one advantage and one danger of borrowing money to grow a business."
},

{
  id: "A2-5", title: "Free Cash Flow: The Money That's Really Left", minutes: 10,
  objective: "Calculate free cash flow and free cash flow yield, and explain why many professionals trust cash more than profit.",
  sections: [
    { heading: "Profit is an opinion, cash is a fact", text: "Accounting rules let companies count some sales before customers pay and spread some costs over many years. So reported profit can differ from the cash that actually arrived. Analysts often say: profit is an opinion, cash is a fact." },
    { heading: "Free cash flow", text: "Free cash flow (FCF) = operating cash flow − capital expenditures. Operating cash flow is cash from running the business. Capital expenditures are the money spent on factories, machines and equipment to keep the business going. What remains is free to repay debt, pay dividends, buy back shares or save." },
    { heading: "FCF yield", text: "Divide free cash flow by market cap to get the free cash flow yield. If you bought the whole company, this is the percent of your price that would come back to you in cash each year." },
    { heading: "A warning sign", text: "If a company reports rising profits but its free cash flow keeps falling or stays negative year after year, ask why. Customers may not be paying, or the company may need ever more spending just to stand still." }
  ],
  terms: [
    { term: "Operating cash flow", def: "Cash that comes in from running the main business." },
    { term: "Capital expenditures (capex)", def: "Money spent on long-lasting things like buildings and machines." },
    { term: "Free cash flow (FCF)", def: "Operating cash flow − capital expenditures." },
    { term: "FCF yield", def: "Free cash flow ÷ market cap, as a percent." }
  ],
  workedExample: "Granite Gear: operating cash flow $260,000 − capex $80,000 = free cash flow $180,000. FCF yield = $180,000 ÷ $4,000,000 = 4.5%. If you owned the whole company, about 4.5 cents of every dollar you paid would come back in free cash each year.",
  quiz: [
    { q: "Granite Gear's free cash flow is:", options: ["$260,000", "$180,000", "$200,000", "$340,000"], answer: 1, explain: "$260,000 − $80,000 = $180,000." },
    { q: "Granite Gear's FCF yield is:", options: ["4.5%", "6.5%", "18%", "45%"], answer: 0, explain: "$180,000 ÷ $4,000,000 = 4.5%." },
    { q: "Which is an example of a capital expenditure?", options: ["Paying a worker's salary", "Building a new warehouse", "Buying paper clips", "Paying a dividend"], answer: 1, explain: "A warehouse lasts many years, so it is a capital expenditure." },
    { q: "Profits rise for 3 years but free cash flow is negative every year. What should an analyst do?", options: ["Buy immediately", "Ignore it", "Investigate whether customers are paying and why spending is so high", "Sell all stocks"], answer: 2, explain: "A gap between profit and cash is a reason to dig deeper." }
  ],
  boss: { question: "Company E reports $1 billion of profit, operating cash flow of $1.2 billion and capex of $1.5 billion. Company F reports $800 million of profit, operating cash flow of $1 billion and capex of $200 million. Calculate each FCF. Which company produces more real cash for its owners, and what might explain E's result?", answer: "E's FCF = 1.2 − 1.5 = −$300 million. F's FCF = 1.0 − 0.2 = $800 million. F produces far more real cash even though E reports more profit. E may be building lots of factories or data centers. That can pay off later, but right now it consumes cash, so E depends on those investments working." },
  journal: "Many AI companies in 2026 spent huge amounts on data centers, which lowers free cash flow today. Is that smart or risky? Argue one side using what you learned."
},

{
  id: "A2-6", title: "Dividends and Total Return", minutes: 10,
  objective: "Calculate dividend yield, payout ratio and total return.",
  sections: [
    { heading: "Two ways to earn", text: "A stock can reward you two ways: the price can rise (capital gain), and the company can send you part of its profit in cash (a dividend). Total return adds the two together." },
    { heading: "Dividend yield", text: "Dividend yield = yearly dividend per share ÷ share price. A $2 dividend on a $50 stock is a 4% yield. Be careful: a very high yield often means the price has fallen because investors fear the dividend will be cut." },
    { heading: "Payout ratio", text: "Payout ratio = dividend per share ÷ EPS. It shows what share of profit is paid out. A company paying out 40% keeps 60% to grow. A company paying out more than 100% of its profit is paying from savings or debt, which cannot last." },
    { heading: "Reinvesting", text: "If you use dividends to buy more shares, those new shares pay dividends too. Over decades, reinvested dividends have made up a large part of the stock market's total return." }
  ],
  terms: [
    { term: "Dividend", def: "Cash a company pays to shareholders from its profits." },
    { term: "Dividend yield", def: "Yearly dividend ÷ share price, as a percent." },
    { term: "Payout ratio", def: "Dividend per share ÷ earnings per share." },
    { term: "Total return", def: "Price gain + dividends, as a percent of what you paid." }
  ],
  workedExample: "Granite Gear pays $0.80 per share each year. Yield = $0.80 ÷ $40 = 2%. Payout ratio = $0.80 ÷ $2.00 EPS = 40%, so it keeps 60% of profit to grow. If the price rises from $40 to $44 in a year, total return = ($4 + $0.80) ÷ $40 = 12%.",
  quiz: [
    { q: "Granite Gear's dividend yield is:", options: ["0.8%", "2%", "4%", "40%"], answer: 1, explain: "$0.80 ÷ $40 = 2%." },
    { q: "Granite Gear's payout ratio is:", options: ["20%", "40%", "60%", "80%"], answer: 1, explain: "$0.80 ÷ $2.00 = 40%." },
    { q: "A stock's yield jumped from 3% to 9% because its price crashed. What might this signal?", options: ["A great bargain for sure", "Investors fear the dividend will be cut", "The company raised its dividend", "Nothing"], answer: 1, explain: "A sudden very high yield is often a warning, not a gift." },
    { q: "You buy at $50, collect $2 in dividends, and the price ends the year at $48. Your total return is:", options: ["0%", "−4%", "+4%", "−2%"], answer: 0, explain: "Price change −$2 + dividend $2 = $0, so 0% total return." }
  ],
  boss: { question: "Company G earns $3 per share and pays a $3.60 dividend. Company H earns $5 per share and pays a $1.50 dividend. Calculate both payout ratios. Which dividend is safer, and what is G probably doing to pay its dividend?", answer: "G's payout ratio = 3.60 ÷ 3 = 120%. H's = 1.50 ÷ 5 = 30%. H's dividend is much safer because it is well covered by profit, with room to grow. G is paying more than it earns, probably using savings or borrowing. Unless profits rise, G will likely have to cut its dividend." },
  journal: "Would you rather own a company that pays a big dividend or one that pays nothing and uses all its profit to grow? Explain your choice for someone your age."
},

{
  id: "A2-7", title: "Moats: Why Some Companies Keep Winning", minutes: 10,
  objective: "Identify the five common types of competitive advantage and explain why they support a higher value.",
  sections: [
    { heading: "The castle and the moat", text: "Warren Buffett compares a great business to a castle surrounded by a moat. High profits attract competitors who want to storm the castle. A moat is anything that keeps them out so the profits last for years." },
    { heading: "Five common moats", text: "1) Brand: people pay more for a name they trust. 2) Switching costs: changing is painful, like moving all your files to a new system. 3) Network effects: the product gets better as more people use it, like a payment network. 4) Low-cost advantage: making things cheaper than anyone else. 5) Hard-to-copy assets: patents, licenses or rare skills." },
    { heading: "Moats and valuation", text: "A company with a strong moat can keep high margins and keep growing for longer, so investors will pay a higher P/E for it. A company with no moat may earn high profits for a while, but competitors usually pull them down." },
    { heading: "Moats can dry up", text: "Technology can drain a moat. Newspapers once had powerful local advertising businesses until the internet arrived. Ask not only 'Does it have a moat?' but 'Is the moat getting wider or narrower?'" }
  ],
  terms: [
    { term: "Economic moat", def: "A lasting advantage that protects a company's profits from competitors." },
    { term: "Switching costs", def: "The time, money or hassle of changing to a competitor." },
    { term: "Network effect", def: "When a product becomes more valuable as more people use it." },
    { term: "Pricing power", def: "The ability to raise prices without losing many customers." }
  ],
  workedExample: "Granite Gear's backpacks have a loyal following among hikers (a brand moat), but many companies make backpacks and it is easy to switch brands. Its moat is narrow, which helps explain why investors pay a P/E of 20 and not 40.",
  quiz: [
    { q: "A payment network becomes more useful as more stores and shoppers join. This moat is:", options: ["Brand", "Network effect", "Low cost", "Patents"], answer: 1, explain: "Each new user makes the network more valuable for everyone else." },
    { q: "A company's customers would have to retrain every employee to switch to a rival's software. This moat is:", options: ["Switching costs", "Network effect", "Low cost", "None"], answer: 0, explain: "The pain of switching keeps customers in place." },
    { q: "Why do investors pay a higher P/E for a company with a wide moat?", options: ["Moats are required by law", "Its high profits are more likely to last many years", "It has more shares", "It always pays dividends"], answer: 1, explain: "Lasting profits are worth more than profits that competitors will soon take away." },
    { q: "Which question best tests a moat?", options: ["Is the CEO famous?", "Is the moat getting wider or narrower over time?", "Is the stock price above $100?", "Is the logo nice?"], answer: 1, explain: "A moat that is shrinking will not protect profits for long." }
  ],
  boss: { question: "Pick two real companies from the Library: one you think has a wide moat and one with little or no moat. For each, name the type of moat (or explain why there isn't one) and predict what will happen to its profit margins over the next 10 years.", answer: "Strong answers name a specific moat type with evidence (for example, a payment network's network effect, a soft-drink brand's pricing power, a software company's switching costs) and contrast it with a business in a crowded market where anyone can compete on price (for example, a typical airline or a simple product maker). They predict the moat company keeps high margins, while the no-moat company's margins get squeezed by competitors." },
  journal: "What is the moat of a business near your home or school (a store, a restaurant, a service)? How could a competitor try to cross it?"
},

{
  id: "A2-8", title: "Putting It Together: Margin of Safety", minutes: 12,
  objective: "Build a simple valuation with three scenarios and decide on a buy price using a margin of safety.",
  sections: [
    { heading: "A simple valuation", text: "One basic method: estimate the company's EPS a few years from now, multiply by a P/E you think is fair, and compare that future price to today's price. This turns your research into a number you can test." },
    { heading: "Three scenarios", text: "Because the future is uncertain, professionals build a bad case, a middle case and a good case, just like the projections on the Company Terminal. If the stock still looks fine in the bad case, you have found something interesting." },
    { heading: "Margin of safety", text: "Benjamin Graham taught that you should buy only when the price is well below your estimate of value, often 20–30% below. That gap is your margin of safety. It protects you when you are wrong, and every investor is sometimes wrong." },
    { heading: "Humility", text: "Valuation is not a magic formula. Small changes in your growth or P/E guess change the answer a lot. The goal is not a perfect number, but a careful way of thinking that keeps you from paying silly prices." }
  ],
  terms: [
    { term: "Valuation", def: "Estimating what a business is worth." },
    { term: "Scenario analysis", def: "Testing an idea under bad, middle and good assumptions." },
    { term: "Margin of safety", def: "Buying well below your estimated value to protect against mistakes." },
    { term: "Fair value", def: "Your best estimate of what the stock should be worth." }
  ],
  workedExample: "Granite Gear's EPS is $2 and grows 10% a year: in 3 years EPS ≈ $2 × 1.1 × 1.1 × 1.1 ≈ $2.66. At a fair P/E of 18, the price would be about 18 × $2.66 ≈ $48. With a 25% margin of safety, you would want to buy at about $48 × 0.75 = $36 or less. Today's $40 is a little too high by this rule.",
  quiz: [
    { q: "If EPS in 3 years is $3 and a fair P/E is 15, the estimated future price is:", options: ["$18", "$45", "$5", "$30"], answer: 1, explain: "15 × $3 = $45." },
    { q: "You estimate a stock is worth $60. With a 25% margin of safety, your maximum buy price is:", options: ["$75", "$45", "$60", "$35"], answer: 1, explain: "$60 × 0.75 = $45." },
    { q: "Why use three scenarios instead of one?", options: ["It looks more professional", "The future is uncertain, so you test how bad or good things could get", "The law requires it", "It always raises the value"], answer: 1, explain: "Scenarios show the range of outcomes, not just one guess." },
    { q: "What does a margin of safety protect you from?", options: ["Paying taxes", "Your own mistakes and bad luck", "Dividends", "Stock splits"], answer: 1, explain: "Buying well below value leaves room for errors." }
  ],
  boss: { question: "Granite Gear today: EPS $2, price $40. Build three scenarios for 3 years from now. Bad case: EPS stays $2, P/E falls to 14. Middle case: EPS $2.66, P/E 18. Good case: EPS $3.00, P/E 22. Calculate the future price in each case and the percent gain or loss from $40. Would you buy at $40? Explain using your numbers.", answer: "Bad: 14 × $2 = $28, a 30% loss. Middle: 18 × $2.66 ≈ $48, about a 20% gain. Good: 22 × $3 = $66, a 65% gain. The upside is attractive, but the bad case loses 30%. A careful investor might wait for a lower price (around $36 or below) for a margin of safety, or buy a small position only if confident in the middle case." },
  journal: "Use the projection tool on the Company Terminal for one company you own. Write down your bad, middle and good cases, and explain what price would give you a margin of safety."
}
],

challenge: {
  id: "A2-MYSTERY", title: "Valuation Mystery",
  instructions: "Each company below is described only by its valuation numbers. Match each one to the type of business it most likely is. Explain your reasoning in at least three sentences for each.",
  companies: [
    { label: "Company 1", clues: "P/E around 60. Sales growing 35% a year. Pays no dividend. Free cash flow small because it spends heavily on growth." },
    { label: "Company 2", clues: "P/E around 4. Sales falling every year. Dividend yield 11% after the stock price crashed. Payout ratio above 100%." },
    { label: "Company 3", clues: "P/E around 18. Sales grow about 3% a year. Dividend yield 4% with a 65% payout ratio. Large debt but very steady cash flow." },
    { label: "Company 4", clues: "P/E around 25. Sales grow 10% a year. Gross margin above 60%. Strong brand that lets it raise prices every year. Pays a growing dividend." }
  ],
  choices: ["Fast-growing young tech company", "Struggling business that may be a value trap", "Electric utility", "Famous consumer brand with a wide moat"],
  answerKey: { "Company 1": "Fast-growing young tech company", "Company 2": "Struggling business that may be a value trap", "Company 3": "Electric utility", "Company 4": "Famous consumer brand with a wide moat" },
  reflection: "Which of these four would you most want to own for 20 years at its current price? Use at least two valuation tools from this module in your answer."
}
});
