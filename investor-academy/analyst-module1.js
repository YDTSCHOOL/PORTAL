// Investor Academy - Analyst Level, Module 1: Reading Financial Statements
// 8 lessons (2 weeks of sessions) + a Mystery Company challenge.
// Reading level: grades 9-10. Every lesson uses the same practice company, Pretzel Works Inc.
// Fields per lesson: id, title, minutes, objective, sections[], terms[], workedExample,
//                    quiz[] {q, options, answer (index), explain}, boss {question, answer}, journal

window.ANALYST_MODULES = window.ANALYST_MODULES || [];
window.ANALYST_MODULES.push({
id: "A1",
title: "Reading Financial Statements",
summary: "Learn to read the three reports every public company must publish, and use them to judge a business like a professional analyst.",
practiceCompany: {
  name: "Pretzel Works Inc.",
  about: "A made-up company that bakes soft pretzels and sells them to stores and stadiums. Its numbers are simple so you can focus on the ideas.",
  incomeStatement: { revenue: 500000, costOfGoodsSold: 300000, grossProfit: 200000, operatingExpenses: 120000, operatingIncome: 80000, interestExpense: 10000, taxes: 14000, netIncome: 56000 },
  balanceSheet: {
    assets: { cash: 60000, accountsReceivable: 50000, inventory: 40000, equipment: 250000, total: 400000 },
    liabilities: { accountsPayable: 30000, shortTermLoan: 20000, longTermDebt: 150000, total: 200000 },
    equity: 200000
  },
  cashFlow: { operating: 70000, capitalExpenditures: -30000, investing: -30000, debtRepaid: -15000, dividendsPaid: -10000, financing: -25000, netChangeInCash: 15000 },
  shares: 20000, sharePrice: 42
},
lessons: [

{
  id: "A1-1", title: "Why Companies Must Show Their Numbers", minutes: 10,
  objective: "Explain what a 10-K and 10-Q are, who checks them, and why investors trust them.",
  sections: [
    { heading: "The rule", text: "Every company listed on a U.S. stock exchange must publish its financial results. The Securities and Exchange Commission (SEC) was created in 1934, after the 1929 crash, partly because investors had been buying stocks with almost no reliable information." },
    { heading: "The reports", text: "A 10-K is the full yearly report. A 10-Q is a shorter report every three months, called a quarter. Each one contains three main statements: the income statement, the balance sheet, and the cash flow statement." },
    { heading: "Who checks the numbers", text: "Outside accountants called auditors review the yearly numbers and sign an opinion. Companies must follow a rulebook called GAAP (Generally Accepted Accounting Principles), so you can compare one company to another." },
    { heading: "Why it is not perfect", text: "Managers still make choices about how to count some things. In 2001 the energy company Enron hid huge debts using tricks, and its auditor failed to stop it. Both collapsed. A good analyst reads carefully and asks questions instead of trusting blindly." }
  ],
  terms: [
    { term: "10-K", def: "A company's full annual report filed with the SEC." },
    { term: "10-Q", def: "A quarterly report filed three times a year." },
    { term: "Auditor", def: "An independent accounting firm that checks a company's financial statements." },
    { term: "GAAP", def: "The standard accounting rules U.S. companies follow." }
  ],
  workedExample: "Pretzel Works is public, so every quarter it must file a 10-Q. Once a year it files a 10-K with audited statements. Investors can compare this year to last year line by line.",
  quiz: [
    { q: "Which report is the full yearly report?", options: ["10-Q", "10-K", "8-K", "Press release"], answer: 1, explain: "The 10-K is the annual report. 10-Qs are quarterly." },
    { q: "Why was the SEC created in 1934?", options: ["To set stock prices", "To protect investors after the 1929 crash by requiring honest information", "To run the stock exchange", "To collect taxes"], answer: 1, explain: "The SEC was created after the crash to require companies to share reliable information." },
    { q: "What does an auditor do?", options: ["Picks the stock price", "Runs the company", "Independently checks the financial statements", "Sells the company's products"], answer: 2, explain: "Auditors review the numbers and give an opinion on whether they follow the rules." },
    { q: "What lesson does Enron teach?", options: ["Audited numbers can never be wrong", "Energy stocks always fail", "Even audited reports can hide problems, so analysts must read critically", "Small companies are riskier"], answer: 2, explain: "Enron's tricks fooled many people, including its auditor." }
  ],
  boss: { question: "A company says its results are 'adjusted' and its adjusted profit is much higher than its GAAP profit. Why should you be careful, and what would you look for?", answer: "Adjusted numbers are chosen by management and can leave out real costs. Compare adjusted profit to GAAP profit, see exactly what was removed, and ask whether those costs happen again every year." },
  journal: "If you ran a company, would you be tempted to make your numbers look better? What rules would stop you, and what would stop you even without rules?"
},

{
  id: "A1-2", title: "The Income Statement: From Sales to Profit", minutes: 10,
  objective: "Follow money from revenue down to net income and name each step.",
  sections: [
    { heading: "The top line", text: "Revenue (also called sales) is all the money a company brings in from customers. Analysts call it the top line because it sits at the top of the income statement." },
    { heading: "Gross profit", text: "Subtract cost of goods sold (COGS), the direct cost to make the product: flour, ovens' energy, factory workers. What remains is gross profit." },
    { heading: "Operating income", text: "Next subtract operating expenses: office staff, rent, marketing, research. What remains is operating income, the profit from running the main business." },
    { heading: "Net income", text: "Finally subtract interest on debt and taxes. The result is net income, the bottom line. This is the profit that belongs to the owners, the shareholders." }
  ],
  terms: [
    { term: "Revenue", def: "Total money earned from sales before any costs." },
    { term: "Cost of goods sold (COGS)", def: "The direct cost of making the products that were sold." },
    { term: "Operating income", def: "Profit from the main business before interest and taxes." },
    { term: "Net income", def: "Final profit after all costs, interest and taxes." }
  ],
  workedExample: "Pretzel Works: Revenue $500,000 - COGS $300,000 = Gross profit $200,000. Minus operating expenses $120,000 = Operating income $80,000. Minus interest $10,000 and taxes $14,000 = Net income $56,000.",
  quiz: [
    { q: "Pretzel Works' gross profit is:", options: ["$500,000", "$200,000", "$80,000", "$56,000"], answer: 1, explain: "$500,000 revenue - $300,000 COGS = $200,000." },
    { q: "Which cost is subtracted to get from gross profit to operating income?", options: ["Taxes", "Interest", "Operating expenses like rent and marketing", "Dividends"], answer: 2, explain: "Operating expenses are the costs of running the business beyond making the product." },
    { q: "If Pretzel Works' interest expense doubled to $20,000 and taxes stayed $14,000, net income would be:", options: ["$56,000", "$46,000", "$66,000", "$80,000"], answer: 1, explain: "$80,000 - $20,000 - $14,000 = $46,000." },
    { q: "Why do analysts look at operating income and not only net income?", options: ["It is always bigger", "It shows how well the main business performs before debt and tax choices", "It includes dividends", "The SEC requires it to be positive"], answer: 1, explain: "Operating income isolates the core business, which makes comparing companies fairer." }
  ],
  boss: { question: "Pretzel Works raises prices 10 percent and sells the same number of pretzels. COGS and operating expenses do not change. Ignoring taxes and interest changes, how much does operating income rise, and by what percent?", answer: "Revenue rises $50,000 to $550,000. All of it falls to operating income, which goes from $80,000 to $130,000, an increase of 62.5 percent. A small price increase can cause a large profit increase." },
  journal: "The boss question shows a 10 percent price rise creating a 62.5 percent profit rise. Why don't companies raise prices all the time? What stops them?"
},

{
  id: "A1-3", title: "Margins: Comparing Big and Small Companies Fairly", minutes: 10,
  objective: "Calculate gross, operating and net margins and use them to compare businesses.",
  sections: [
    { heading: "Why margins?", text: "A giant company will always earn more dollars than a small one. Margins turn profit into a percentage of revenue, so you can compare companies of any size." },
    { heading: "The three margins", text: "Gross margin = gross profit / revenue. Operating margin = operating income / revenue. Net margin = net income / revenue." },
    { heading: "Margins tell a story", text: "Grocery stores often keep only a few cents of profit from each dollar of sales. Large software companies can keep 20 cents or more. Neither is good or bad by itself. A low-margin business must sell huge amounts. A high-margin business attracts competitors who want those profits." },
    { heading: "Watch the trend", text: "Rising margins can mean a company has pricing power or is becoming more efficient. Falling margins can be an early warning sign of competition or rising costs." }
  ],
  terms: [
    { term: "Gross margin", def: "Gross profit divided by revenue." },
    { term: "Operating margin", def: "Operating income divided by revenue." },
    { term: "Net margin", def: "Net income divided by revenue." },
    { term: "Pricing power", def: "The ability to raise prices without losing many customers." }
  ],
  workedExample: "Pretzel Works: Gross margin = 200,000 / 500,000 = 40%. Operating margin = 80,000 / 500,000 = 16%. Net margin = 56,000 / 500,000 = 11.2%.",
  quiz: [
    { q: "Pretzel Works' operating margin is:", options: ["40%", "16%", "11.2%", "25%"], answer: 1, explain: "80,000 / 500,000 = 0.16 = 16%." },
    { q: "Company A earns $1 million net income on $50 million revenue. Company B earns $1 million on $5 million. Which has the higher net margin?", options: ["A (2%)", "B (20%)", "They are equal", "Cannot tell"], answer: 1, explain: "B: 1/5 = 20%. A: 1/50 = 2%." },
    { q: "A company's gross margin falls from 45% to 38% over three years. What is a likely cause?", options: ["It hired more office workers", "Its product costs rose or it cut prices to fight competitors", "It paid more taxes", "It bought back stock"], answer: 1, explain: "Gross margin only includes revenue and direct product costs." },
    { q: "Why can very high margins be a risk?", options: ["They are illegal", "They attract competitors who want a share of those profits", "They lower revenue", "Banks will not lend"], answer: 1, explain: "High profits invite competition unless the company has a strong advantage, called a moat." }
  ],
  boss: { question: "Two pretzel companies each have $1,000,000 revenue. Company X has a 10% operating margin. Company Y has 25%. If both lose 20% of revenue and their costs stay the same, what happens to each company's operating income?", answer: "X: costs are $900,000. Revenue drops to $800,000, so operating income goes from $100,000 to a loss of $100,000. Y: costs are $750,000. Revenue drops to $800,000, so income falls from $250,000 to $50,000. Higher margins give a cushion in bad times." },
  journal: "Pick a company from your portfolio. Would you guess it has high or low margins? Why? What would you need to check?"
},

{
  id: "A1-4", title: "The Balance Sheet: What a Company Owns and Owes", minutes: 10,
  objective: "Use the equation Assets = Liabilities + Equity to read a balance sheet.",
  sections: [
    { heading: "A snapshot", text: "The income statement covers a period of time, like a video. The balance sheet is a snapshot of one day, like a photo." },
    { heading: "The equation", text: "Assets = Liabilities + Shareholders' equity. Everything a company owns was paid for either with borrowed money (liabilities) or the owners' money (equity). It must always balance." },
    { heading: "Assets", text: "Current assets can turn into cash within a year: cash, accounts receivable (money customers owe), and inventory. Long-term assets include buildings and equipment." },
    { heading: "Liabilities and equity", text: "Current liabilities are due within a year, like bills to suppliers and short-term loans. Long-term debt is due later. Equity is what would be left for shareholders if the company sold its assets at their recorded value and paid all its debts." }
  ],
  terms: [
    { term: "Assets", def: "Everything a company owns that has value." },
    { term: "Liabilities", def: "Everything a company owes to others." },
    { term: "Shareholders' equity", def: "Assets minus liabilities; the owners' share." },
    { term: "Accounts receivable", def: "Money customers owe for products already delivered." }
  ],
  workedExample: "Pretzel Works owns $400,000 of assets: cash $60,000, receivables $50,000, inventory $40,000 and equipment $250,000. It owes $200,000: supplier bills $30,000, a short-term loan $20,000 and long-term debt $150,000. Equity = $400,000 - $200,000 = $200,000.",
  quiz: [
    { q: "Which equation is always true?", options: ["Assets = Revenue - Costs", "Assets = Liabilities + Equity", "Equity = Assets + Liabilities", "Cash = Profit"], answer: 1, explain: "This is the basic accounting equation." },
    { q: "Pretzel Works borrows $50,000 more and keeps it as cash. What happens?", options: ["Equity rises $50,000", "Assets and liabilities each rise $50,000; equity stays $200,000", "Assets fall", "Nothing changes"], answer: 1, explain: "Cash (asset) goes up and debt (liability) goes up by the same amount." },
    { q: "Which is a current asset?", options: ["A 20-year factory", "Long-term debt", "Inventory", "Shareholders' equity"], answer: 2, explain: "Inventory is expected to be sold within a year." },
    { q: "The balance sheet is best described as:", options: ["A video of the whole year", "A snapshot on one day", "A forecast", "A list of customers"], answer: 1, explain: "It shows what the company owns and owes at a single point in time." }
  ],
  boss: { question: "A company has $2 million in assets and $2.4 million in liabilities. What is its equity, and what does that mean for shareholders?", answer: "Equity is -$400,000 (negative). On paper the company owes more than it owns. If it were sold off and paid its debts, shareholders would get nothing. Some strong companies show negative equity because of buybacks, so analysts must check why." },
  journal: "Think of your own 'balance sheet': things you own and anything you owe. How does knowing what you owe change how you make decisions?"
},

{
  id: "A1-5", title: "Debt and Safety: Can the Company Pay Its Bills?", minutes: 10,
  objective: "Calculate the current ratio and debt-to-equity ratio and judge financial safety.",
  sections: [
    { heading: "Short-term safety", text: "The current ratio = current assets / current liabilities. Above 1.0 means the company has more short-term resources than short-term bills. Much below 1.0 can mean trouble paying bills on time." },
    { heading: "Long-term safety", text: "Debt-to-equity = total debt / shareholders' equity. It shows how much the company relies on borrowed money compared to owners' money." },
    { heading: "Debt is a tool and a danger", text: "Debt can help a company grow faster, like a ladder. But interest must be paid in good years and bad years. Teva, Carvana and GE all found that heavy debt turns a hard year into a crisis." },
    { heading: "It depends on the business", text: "A utility with steady customers can safely carry more debt than a restaurant chain or a chip maker whose sales swing up and down." }
  ],
  terms: [
    { term: "Current ratio", def: "Current assets divided by current liabilities." },
    { term: "Debt-to-equity", def: "Total debt divided by shareholders' equity." },
    { term: "Leverage", def: "Using borrowed money to increase potential returns, and risks." },
    { term: "Liquidity", def: "How easily a company can pay its short-term bills." }
  ],
  workedExample: "Pretzel Works current assets = 60,000 + 50,000 + 40,000 = $150,000. Current liabilities = 30,000 + 20,000 = $50,000. Current ratio = 3.0. Total debt = 20,000 + 150,000 = $170,000. Debt-to-equity = 170,000 / 200,000 = 0.85.",
  quiz: [
    { q: "Pretzel Works' current ratio is:", options: ["0.33", "1.5", "3.0", "0.85"], answer: 2, explain: "$150,000 / $50,000 = 3.0." },
    { q: "A company has a current ratio of 0.6. What should worry you?", options: ["It has too much cash", "It may struggle to pay bills due this year", "It pays too much dividend", "Its stock is cheap"], answer: 1, explain: "It has only 60 cents of current assets for every dollar of current bills." },
    { q: "Which business can usually handle more debt safely?", options: ["A new electric car startup", "An electric utility with steady customers", "A fashion retailer", "A biotech with no approved drugs"], answer: 1, explain: "Steady, predictable cash makes debt payments more reliable." },
    { q: "If Pretzel Works paid off its $150,000 long-term debt using new shares sold to investors, its debt-to-equity would:", options: ["Rise", "Fall sharply", "Stay the same", "Become negative"], answer: 1, explain: "Debt drops to $20,000 and equity rises to $350,000, so the ratio falls to about 0.06." }
  ],
  boss: { question: "Two companies each earn $100,000 operating income. Company A has no debt. Company B pays $70,000 interest each year. A recession cuts both companies' operating income in half. Compare what is left before taxes.", answer: "A: $50,000 left. B: $50,000 - $70,000 = a $20,000 loss, so it cannot cover its interest from operating income. Debt magnified B's bad year." },
  journal: "Some families and companies refuse to borrow at all. Others borrow to grow. What are the advantages of each approach? Which do you prefer, and why?"
},

{
  id: "A1-6", title: "The Cash Flow Statement: Following Real Money", minutes: 10,
  objective: "Read the three sections of the cash flow statement and calculate free cash flow.",
  sections: [
    { heading: "Why cash matters", text: "Profit is an accounting measurement. Cash is what pays workers, suppliers and lenders. A company can show a profit and still run out of cash." },
    { heading: "Three sections", text: "Operating cash flow: cash from running the business. Investing cash flow: buying or selling equipment, buildings or other companies. Financing cash flow: borrowing, repaying debt, selling shares, buying back shares and paying dividends." },
    { heading: "Free cash flow", text: "Free cash flow = operating cash flow - capital expenditures (money spent on equipment and buildings). It is the cash left over that a company can use to pay dividends, buy back shares, pay down debt or invest in growth." },
    { heading: "Investors love free cash flow", text: "Many professional investors, including Warren Buffett, care more about the cash a business produces than its reported profit." }
  ],
  terms: [
    { term: "Operating cash flow", def: "Cash produced by the company's normal business." },
    { term: "Capital expenditures (capex)", def: "Money spent on long-lasting assets like machines and buildings." },
    { term: "Free cash flow", def: "Operating cash flow minus capital expenditures." },
    { term: "Financing cash flow", def: "Cash moving between the company and its lenders and owners." }
  ],
  workedExample: "Pretzel Works: operating cash flow +$70,000. Capex (new ovens) -$30,000, so free cash flow = $40,000. Financing: repaid debt -$15,000 and paid dividends -$10,000 = -$25,000. Net change in cash = 70,000 - 30,000 - 25,000 = +$15,000.",
  quiz: [
    { q: "Pretzel Works' free cash flow is:", options: ["$70,000", "$40,000", "$15,000", "$56,000"], answer: 1, explain: "$70,000 - $30,000 = $40,000." },
    { q: "Paying a dividend appears in which section?", options: ["Operating", "Investing", "Financing", "It does not appear"], answer: 2, explain: "Dividends are cash paid to owners, a financing activity." },
    { q: "A company buys a rival company for cash. Which section shows this?", options: ["Operating", "Investing", "Financing", "Income statement only"], answer: 1, explain: "Buying businesses or equipment is an investing activity." },
    { q: "A company has positive net income but negative operating cash flow for three straight years. What should you think?", options: ["It is very healthy", "Its profits may not be turning into real cash; investigate", "It must be paying big dividends", "It has no debt"], answer: 1, explain: "Profit that never becomes cash is a major warning sign." }
  ],
  boss: { question: "A company's free cash flow is $40 million a year. It pays $50 million in dividends every year. What must be happening, and can it last?", answer: "It is paying out more than it earns in free cash, so it must be using savings, borrowing or selling assets. That cannot last forever. The dividend may eventually be cut, as happened at GE and Leggett & Platt." },
  journal: "Why do you think some investors trust cash more than profit? Do you agree?"
},

{
  id: "A1-7", title: "Profit Is Not Cash: How Growing Companies Go Broke", minutes: 10,
  objective: "Explain how receivables and inventory can make a profitable company run short of cash.",
  sections: [
    { heading: "Selling on credit", text: "When Pretzel Works sells to a stadium, the stadium may pay 60 days later. The sale counts as revenue now, but the cash arrives later. That unpaid money is accounts receivable." },
    { heading: "Inventory ties up cash", text: "Flour and boxes must be bought before pretzels are sold. Money sitting in inventory cannot pay bills." },
    { heading: "The growth trap", text: "A fast-growing company must buy more inventory and wait for more customer payments. Profits rise on paper while cash shrinks. Many small businesses fail this way even with good products." },
    { heading: "What analysts watch", text: "If receivables or inventory grow much faster than revenue, ask why. Customers may be slow to pay, or products may not be selling." }
  ],
  terms: [
    { term: "Working capital", def: "Current assets minus current liabilities." },
    { term: "Accrual accounting", def: "Recording revenue and costs when they are earned or owed, not when cash moves." },
    { term: "Days sales outstanding", def: "About how many days customers take to pay." },
    { term: "Inventory turnover", def: "How many times a year a company sells through its inventory." }
  ],
  workedExample: "Pretzel Works gets a giant stadium order: $200,000 of pretzels, paid in 90 days. It must spend $120,000 now on ingredients and workers. It only has $60,000 in cash. The order is profitable, yet without a loan Pretzel Works cannot fill it.",
  quiz: [
    { q: "Revenue grows 10% but accounts receivable grows 60%. What should you investigate?", options: ["Whether customers are paying more slowly or sales are being booked too early", "Whether the dividend is too small", "Whether the CEO is too young", "Nothing, this is normal"], answer: 0, explain: "Receivables growing much faster than sales is a classic warning sign." },
    { q: "Why can rapid growth be dangerous for a small company's cash?", options: ["Growth lowers prices", "It must pay for inventory and workers before customers pay", "Growth is taxed more", "Banks dislike growth"], answer: 1, explain: "Cash goes out before it comes in." },
    { q: "Under accrual accounting, when is revenue recorded?", options: ["Only when cash arrives", "When it is earned, even if payment comes later", "At the end of the year only", "When the auditor approves"], answer: 1, explain: "That is why revenue and cash can be different." },
    { q: "Which could help Pretzel Works handle the giant stadium order?", options: ["Ask for a deposit up front", "Wait longer to collect payment", "Buy extra inventory", "Pay a larger dividend"], answer: 0, explain: "A deposit brings cash in earlier and reduces the gap." }
  ],
  boss: { question: "Costco collects cash from shoppers immediately but pays many suppliers weeks later. Explain why that is a powerful advantage, using the ideas from this lesson.", answer: "Costco receives cash before it has to pay for the goods, so suppliers are effectively funding its inventory. It can grow without running short of cash, the opposite of the growth trap." },
  journal: "Imagine you start a small business. Describe one way you would protect yourself from running out of cash while growing."
},

{
  id: "A1-8", title: "Per-Share Numbers: EPS, Buybacks and P/E", minutes: 10,
  objective: "Calculate earnings per share and the price-to-earnings ratio and explain how buybacks change them.",
  sections: [
    { heading: "Your slice", text: "When you own a share, you own a slice of the company. Earnings per share (EPS) = net income / number of shares. It shows how much profit belongs to each share." },
    { heading: "Buybacks", text: "When a company buys back its own shares, there are fewer slices. Each remaining share owns a bigger piece of the profit, so EPS rises even if total profit does not." },
    { heading: "The P/E ratio", text: "Price-to-earnings (P/E) = share price / EPS. It tells you how many dollars investors pay for one dollar of yearly profit. A P/E of 15 means paying $15 for each $1 of earnings." },
    { heading: "High or low P/E?", text: "A high P/E usually means investors expect fast growth. A low P/E may mean a bargain, or it may mean investors expect trouble. A P/E is a starting question, not an answer." }
  ],
  terms: [
    { term: "EPS", def: "Earnings per share: net income divided by shares outstanding." },
    { term: "Buyback", def: "A company buying its own shares, reducing the number outstanding." },
    { term: "P/E ratio", def: "Share price divided by earnings per share." },
    { term: "Dilution", def: "When new shares are issued and each existing share owns a smaller slice." }
  ],
  workedExample: "Pretzel Works earned $56,000 with 20,000 shares, so EPS = $2.80. At $42 per share, P/E = 42 / 2.80 = 15. If it buys back 4,000 shares, leaving 16,000, EPS = 56,000 / 16,000 = $3.50.",
  quiz: [
    { q: "Pretzel Works' EPS is:", options: ["$2.80", "$3.50", "$15", "$42"], answer: 0, explain: "$56,000 / 20,000 = $2.80." },
    { q: "If Pretzel Works' price stays $42 after the buyback (EPS $3.50), the new P/E is:", options: ["15", "12", "10", "18"], answer: 1, explain: "42 / 3.50 = 12." },
    { q: "A company issues many new shares to pay employees. Net income stays the same. EPS will:", options: ["Rise", "Fall", "Stay the same", "Double"], answer: 1, explain: "More shares share the same profit. This is dilution." },
    { q: "Company A has a P/E of 45. Company B has a P/E of 9. What is the best conclusion?", options: ["B is definitely a better buy", "A is definitely overpriced", "Investors expect A to grow much faster; you must research why B is cheap", "They have the same value"], answer: 2, explain: "P/E reflects expectations. Both could be good or bad depending on the facts." }
  ],
  boss: { question: "A company's net income stays flat for five years, but its EPS rises 30%. How is that possible, and is it as good as real profit growth?", answer: "It bought back shares, so each share owns more profit. That can reward owners if the shares were bought at fair prices, but it is not the same as the business growing. Analysts check whether the buybacks were paid with free cash flow or with debt." },
  journal: "Pick one stock you own or follow. If its P/E were very high, what would investors have to believe about its future? Do you believe it?"
}
],

challenge: {
  id: "A1-MYSTERY", title: "Mystery Company Challenge",
  instructions: "Each company below is described only by its numbers and habits. Match each one to the type of business it most likely is. Explain your reasoning in at least three sentences for each.",
  companies: [
    { label: "Company 1", clues: "Net margin about 2 percent. Inventory sells very quickly. Customers pay immediately. Revenue is enormous." },
    { label: "Company 2", clues: "Gross margin above 75 percent. Almost no inventory. Heavy spending on salespeople and research. Customers pay yearly subscriptions." },
    { label: "Company 3", clues: "Very high debt-to-equity but steady cash flow every year. Profits barely change in recessions. Prices are set with government approval." },
    { label: "Company 4", clues: "Profits swing from big gains to losses every few years. Huge spending on factories. Prices depend on world supply and demand." }
  ],
  choices: ["Electric utility", "Warehouse store", "Steelmaker", "Software company"],
  answerKey: { "Company 1": "Warehouse store", "Company 2": "Software company", "Company 3": "Electric utility", "Company 4": "Steelmaker" },
  reflection: "Which clue was most helpful? Which company would you most want to own for 20 years, and why?"
}
});
