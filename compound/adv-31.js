/* Week 31: Valuing a company */
advWeek(31, "Valuing a company", "How professional analysts read a company's reports and decide what it's worth", [
{title:"Reading an annual report", desc:"The 10-K, the three statements, and where the bodies are buried",
 steps:[
  ["The 10-K", `<p>Every U.S. public company must file an annual report with the SEC called the <b>10-K</b>, plus a shorter quarterly <b>10-Q</b>. They're free to read on the SEC's EDGAR website. A 10-K for a large company often runs 100 to 300 pages.</p><p>Professionals don't read it front to back. They go straight to a few sections: the business description, the <b>risk factors</b>, <b>Management's Discussion and Analysis (MD&amp;A)</b>, the financial statements and, especially, the footnotes.</p>`,
   "Where analysts look first", ["Item 1: what the business actually does", "Item 1A: risk factors", "Item 7: management's discussion (MD&A)", "Item 8: financial statements and footnotes"]],
  ["Three statements, one story", `<p>You met the income statement (week 17) and balance sheet (week 18). The third is the <b>cash flow statement</b>, which tracks actual cash in and out in three groups: <b>operating</b> (running the business), <b>investing</b> (buying equipment, acquisitions) and <b>financing</b> (borrowing, repaying, issuing stock, paying dividends).</p><p>The three connect. Net income from the income statement starts the cash flow statement. The cash at the end of the cash flow statement appears on the balance sheet. A mismatch is a warning sign.</p>`,
   "How they link", ["Income statement: profit over the year", "Cash flow statement: starts with net income, adjusts to real cash", "Balance sheet: ending cash appears here", "Retained earnings grow by profit not paid out"]],
  ["Profit vs. cash", `<p>A company can report a profit and still run out of cash. Revenue is counted when a sale is made, not when the customer pays. Big equipment purchases hit cash immediately but are spread over years as depreciation.</p><p>Analysts watch <b>free cash flow</b>: cash from operations minus spending on equipment (capital expenditures). It's the cash a business actually generates that could go to owners. Many investors trust it more than reported earnings, because it's harder to dress up.</p><div class="idea"><span>The big idea</span>Free cash flow is the cash left over after a business pays to run itself and to replace its equipment. It is the money owners could actually take out.</div>`,
   "Example company", ["Net income: $50 million", "Operating cash flow: $70 million (adds back depreciation)", "Capital expenditures: $30 million", "Free cash flow: $40 million"]],
  ["The footnotes", `<p>Footnotes explain how the numbers were made: when revenue is recognized, how inventory is valued, what debts come due when, pending lawsuits, and leases. Many accounting scandals were visible, at least partly, in the footnotes before they exploded.</p><p>A classic warning sign is a change in accounting methods that conveniently raises profit, or "related-party transactions," deals with companies owned by executives or their families.</p>`,
   "Footnote red flags", ["Changes in how revenue is counted", "Deals with executives' own companies", "Large debts coming due soon", "Unusual 'one-time' charges every year"]],
  ["Enron", `<p>Enron was an energy company named "America's Most Innovative Company" by Fortune for six straight years. Its executives used complex partnerships to hide billions of dollars of debt off the balance sheet and to book profits that didn't exist.</p><p>A few short sellers and a reporter noticed that Enron's cash flow didn't match its earnings and that its disclosures were nearly impossible to understand. In 2001 the company collapsed into bankruptcy. Its accounting firm, Arthur Andersen, was destroyed. Congress responded with the <b>Sarbanes-Oxley Act</b>, which makes CEOs and CFOs personally certify their financial statements.</p>`,
   "Enron's warning signs", ["Earnings rising, but cash flow weak", "Disclosures almost no one could understand", "Debt hidden in off-balance-sheet partnerships", "Executives selling stock while praising it"]]
 ],
 dec:[
  ["A company reports rising profits every year, but its operating cash flow keeps shrinking. An analyst should:", "Dig deeper, because profit without cash is a warning sign", "Buy immediately, since profits are rising", "Ignore cash flow, since only profit matters", "Buy more shares at once, because rising profits are all that matters", "Earnings that don't turn into cash deserve suspicion."],
  ["A company spends $100 million on a new factory. In the year it buys the factory, which statement shows the full $100 million going out?", "The cash flow statement, under investing", "The income statement, as one big expense", "Neither statement", "Only the footnotes", "Cash leaves immediately; the income statement spreads the cost through depreciation."]
 ],
 kase:["The company that grew too fast",[
  ["The numbers","Meir followed a small software company whose revenue doubled two years in a row. Its stock tripled. The income statement showed healthy profits."],
  ["The question","Meir opened its 10-K and found that 'accounts receivable,' money customers owed but hadn't paid, had quadrupled. Operating cash flow was negative. In the footnotes, the company had changed its rules to count multi-year contracts as revenue all at once."],
  ["What happened","Six months later, several big customers cancelled before paying. The company had to restate its earnings, cutting two years of profit by more than half. The stock fell 70% in a week. Meir had sold early, because the cash didn't match the story."]
 ],[
  ["What first made the company look great?", "Revenue doubling and reported profits", "Rising cash flow from its customers", "Falling debt", "A big dividend", "The income statement looked strong.", "Reread 'The numbers.'"],
  ["What warning sign did Meir find?", "Customers owed much more, and cash flow was negative", "The chief executive had resigned without giving a reason", "The company had no revenue from its main product", "The stock price fell", "Profits weren't turning into cash.", "Reread 'The question.'"],
  ["What accounting change appeared in the footnotes?", "Counting multi-year contracts as revenue all at once", "Switching to a new auditor halfway through the year", "Switching to a new auditor halfway through the year", "Ending depreciation", "It pulled future revenue into the present.", "Reread 'The question.'"],
  ["Free cash flow equals:", "Operating cash flow minus capital expenditures", "Revenue minus all taxes paid that year", "Net income plus dividends", "Total assets minus debt", "Cash the business generates for owners.", "The formula."],
  ["The Sarbanes-Oxley Act requires:", "CEOs and CFOs to personally certify financial statements", "All public companies to pay yearly dividends", "Stocks to trade only on weekdays", "All public companies to pay their shareholders a dividend each year", "A response to Enron.", "Who signs off?"]
 ]],
 dive:["The analyst who asked 'why?'",[
  ["A conference call","In April 2001, on a call with investors, short seller Richard Grubman pressed Enron's CEO, Jeffrey Skilling, about why Enron hadn't released a balance sheet with its earnings."],
  ["A famous insult","Skilling responded by insulting him on the call. Many observers later saw the moment as a sign that something was very wrong: honest companies answer the question."],
  ["The end","By December 2001, Enron had filed for bankruptcy. Skilling was later convicted of fraud and conspiracy and spent over a decade in prison. The simple question about a missing balance sheet had pointed straight at the problem."]
 ],[
  ["What did Grubman ask about?", "Why Enron hadn't released a balance sheet with earnings", "Why Enron's stock price had fallen", "Who would replace the CEO if he stepped down", "Enron's office location", "A basic question about disclosure."],
  ["Why did the CEO's response worry observers?", "Honest companies answer basic questions instead of insulting people", "His answer was too polite and long-winded", "He gave too many numbers for investors to follow", "He gave so many numbers that investors weren't able to follow his answer", "Evasion is a red flag."],
  ["What happened to Enron by December 2001?","It filed for bankruptcy","It doubled in value","It was bought by Apple","It became a bank","The collapse was fast."]
 ]]
},
{title:"Financial ratios", desc:"Margins, returns, leverage and liquidity, the analyst's toolkit",
 steps:[
  ["Why ratios?", `<p>Raw numbers don't compare well. A company with $1 billion in profit sounds better than one with $100 million, until you learn the first needed $50 billion of assets to earn it. <b>Ratios</b> put numbers on the same scale so you can compare companies of different sizes, or the same company across years.</p><p>Analysts group ratios into four families: profitability, returns, leverage and liquidity.</p>`,
   "Four families of ratios", ["Profitability: how much of each sale is profit", "Returns: how well capital is used", "Leverage: how much is borrowed", "Liquidity: can it pay bills coming due?"]],
  ["Margins", `<p><b>Gross margin</b> = gross profit ÷ revenue: what's left after the direct cost of the product. <b>Operating margin</b> = operating income ÷ revenue: after running costs too. <b>Net margin</b> = net income ÷ revenue: after interest and taxes.</p><p>Margins vary hugely by industry. Grocery stores often earn 1% to 3% net margins and make up for it with volume. Software companies can earn 25% or more, because selling one more copy costs almost nothing. Compare margins only within an industry.</p>`,
   "Typical net margins (rough)", ["Grocery stores: 1–3%", "Car makers: 3–8%", "Railroads: about 25%", "Large software companies: 25–35%"]],
  ["Return on equity", `<p><b>Return on equity (ROE)</b> = net income ÷ shareholders' equity. It tells you how much profit the company earns on the owners' money. Warren Buffett has long favored businesses that earn high returns on equity without heavy borrowing.</p><p>The <b>DuPont breakdown</b> splits ROE into three parts, showing where it comes from:</p><div class="idea"><span>The big idea</span>A high return on equity can come from three places: a business that is very profitable, one that sells a lot with few assets, or one that borrows heavily. The third is the risky one.</div><p>Two companies can have the same ROE for very different reasons: one with fat margins, another by borrowing heavily. The second is much riskier.</p>`,
   "Same 20% ROE, different stories", ["Company A: 20% margin × 1.0 turnover × 1.0 leverage", "Company B: 4% margin × 1.25 turnover × 4.0 leverage", "A earns it from its business", "B earns it partly from borrowing"]],
  ["Leverage ratios", `<p><b>Debt-to-equity</b> compares what a company owes to what its owners have put in. A ratio of 2 means $2 of debt for every $1 of equity. <b>Interest coverage</b> = operating income ÷ interest expense: how many times over the company can pay its interest. Below about 2, lenders get nervous.</p><p>Debt isn't bad in itself. It magnifies results in both directions, as you saw with margin and housing. Stable businesses like utilities can carry a lot; cyclical ones like airlines get crushed by it in recessions.</p>`,
   "Reading leverage", ["Debt-to-equity: debt ÷ equity", "Interest coverage: operating income ÷ interest", "Coverage of 10: very safe", "Coverage under 2: danger zone"]],
  ["Liquidity ratios", `<p>The <b>current ratio</b> = current assets ÷ current liabilities: can the company pay what's due in the next year with what it will turn into cash in that time? Below 1 can signal trouble. The stricter <b>quick ratio</b> leaves out inventory, which may be hard to sell fast.</p><p>No ratio tells the whole story. Analysts look at trends over five or ten years and compare against competitors. A single ratio is a clue, never a verdict.</p>`,
   "Liquidity check", ["Current ratio = current assets ÷ current liabilities", "Quick ratio leaves out inventory", "Below 1: may struggle to pay bills", "Always compare to the industry and the trend"]]
 ],
 dec:[
  ["Two companies each have a 20% return on equity. One has little debt; the other has debt four times its equity. Which is riskier in a recession?", "The one with heavy debt, because leverage magnifies losses", "The one with little debt, because it grows more slowly", "They're equally risky, since ROE is equal", "The one with little debt, because it will grow much more slowly", "The DuPont breakdown shows its ROE depends on borrowing."],
  ["A grocery chain has a 2% net margin and a software firm has a 30% net margin. What's the best conclusion?", "Compare each to its own industry; grocery margins are naturally thin", "The grocery chain is badly run compared with software", "The software firm must be cheating", "The grocery chain must be badly run, since its margin is so much smaller", "Industries have very different normal margins."]
 ],
 kase:["Two airlines",[
  ["The comparison","Sam's class compared two airlines in 2019. Airline A had an ROE of 30%; Airline B had 15%. Most students picked A as the better company."],
  ["Underneath","Sam broke the ROE apart. A's margins were about the same as B's. The difference was debt: A had borrowed five times its equity; B had borrowed about one times. A's interest coverage was 3; B's was 12."],
  ["2020","When the pandemic grounded flights, both airlines lost money. Airline B used its cash and borrowing room to survive. Airline A, with huge interest payments and little cushion, needed emergency loans on harsh terms and issued so much new stock that existing shareholders lost most of their value."]
 ],[
  ["Why did most students first pick Airline A?","Its ROE was twice as high","It had lower debt","It paid a bigger dividend","It had more planes","They looked at one ratio.","Reread 'The comparison.'"],
  ["What really explained A's higher ROE?","Much more debt","Much better margins","Lower fuel prices","Better pilots","Leverage boosted returns.","Reread 'Underneath.'"],
  ["Why did B survive 2020 better?", "It had cash and room to borrow, with low debt", "It had more passengers on every flight", "It had been given a loan that it never had to repay", "The government owned it", "Low leverage gave it a cushion.", "Reread '2020.'"],
  ["Interest coverage is:", "Operating income divided by interest expense", "Total debt divided by shareholders' equity", "Revenue divided by assets", "Cash divided by inventory", "How many times interest is covered.", "Can it pay its interest?"],
  ["The current ratio measures:", "Whether short-term assets can cover short-term bills", "Profitability over the next ten years", "How fast the stock price rises over a full year", "Whether the company will be profitable over ten years", "A liquidity ratio.", "Current assets ÷ current liabilities."]
 ]],
 dive:["The DuPont formula",[
  ["An explosives company","In 1914, Donaldson Brown, an engineer and salesman at the DuPont chemical company, developed a way to break return on investment into its parts, so managers could see what drove profitability."],
  ["Spreading to GM","DuPont owned a large stake in General Motors, and Brown later became GM's chief financial officer. His system helped GM manage dozens of divisions by comparing their returns."],
  ["Still taught","More than a century later, the DuPont breakdown of return on equity, margin times turnover times leverage, is still taught in nearly every finance and accounting course in the world."]
 ],[
  ["Who developed the DuPont formula?","Donaldson Brown","Warren Buffett","Benjamin Graham","Alfred Nobel","He worked at DuPont in 1914."],
  ["Which company did Brown later serve as chief financial officer?", "General Motors", "Ford Motor Company", "Enron", "Apple", "DuPont owned a large stake in GM."],
  ["What three parts does the DuPont breakdown use?","Margin, turnover and leverage","Revenue, taxes and dividends","Debt, cash and inventory","Price, volume and fees","Return on equity in three parts."]
 ]]
},
{title:"Discounted cash flow", desc:"What a business is worth: the present value of all its future cash",
 steps:[
  ["The core idea", `<p>In week 3 you learned that money in the future is worth less than money today. A business is just a machine that produces cash over many years. So its value is the <b>present value</b> of all the cash it will ever produce for its owners. That's a <b>discounted cash flow (DCF)</b> valuation.</p><p>It's the method behind almost every serious valuation, from a corner store to a trillion-dollar tech company. The math is simple. The hard part is guessing the future.</p>`,
   "DCF in three steps", ["1. Forecast free cash flow for each future year", "2. Discount each year's cash back to today", "3. Add them up: that's the value"]],
  ["The discount rate", `<p>What rate do you discount at? It's the return investors require for the risk, often the company's <b>weighted average cost of capital (WACC)</b>, which you'll meet in week 34. Riskier businesses get higher discount rates, which shrinks the value of their future cash.</p><p>Small changes matter a lot. Cash 10 years away is worth about 46% of its face value at an 8% discount rate, but only about 39% at 10%. That's why rising interest rates hit the stocks of fast-growing companies the hardest: most of their cash is far in the future.</p>`,
   "$100 received in year 10, today's value", ["Discounted at 6%: about $56", "Discounted at 8%: about $46", "Discounted at 10%: about $39", "Discounted at 12%: about $32"]],
  ["The terminal value", `<p>Nobody forecasts every year forever. Analysts forecast 5 to 10 years in detail, then estimate a <b>terminal value</b> for everything after, usually assuming cash grows at a modest steady rate forever:</p><div class="idea"><span>The big idea</span>Most of a company's value comes from cash it will earn far in the future, so small changes in your guesses about growth and risk change the answer a lot.</div><p>For many companies, the terminal value is more than half of the total. That's uncomfortable: most of the value depends on assumptions about the distant future.</p>`,
   "A simple DCF", ["Years 1–5 cash flows, discounted: $300 million", "Terminal value, discounted: $700 million", "Total value: $1 billion", "70% of value comes from beyond year 5"]],
  ["Garbage in, garbage out", `<p>A DCF is only as good as its inputs. Raise the growth assumption a little, or lower the discount rate a little, and the value can double. Analysts who want a stock to look cheap can almost always make the spreadsheet say so.</p><p>Good analysts handle this by testing <b>scenarios</b>: a pessimistic case, a base case and an optimistic case. If the stock only looks cheap in the optimistic case, it probably isn't cheap.</p>`,
   "Sensitivity of a DCF (example)", ["Growth 2%, discount 9%: $1.0 billion", "Growth 3%, discount 9%: $1.2 billion", "Growth 3%, discount 8%: $1.5 billion", "Small changes, big swings"]],
  ["Margin of safety", `<p>Because estimates are uncertain, value investors insist on a <b>margin of safety</b>: buy only when the price is well below their estimate of value, often 25% to 50% below. If they're somewhat wrong, they still don't lose much.</p><p>Benjamin Graham, who coined the phrase, compared it to building a bridge that can hold 30,000 pounds but only letting 10,000-pound trucks drive over it. You build in room for mistakes, because mistakes are certain.</p>`,
   "Margin of safety", ["Estimated value: $100 per share", "Buy only below $70: a 30% margin", "If value is really $85, you still profit", "Room for the errors you will make"]]
 ],
 dec:[
  ["Interest rates rise sharply. Which company's DCF value usually falls the most?", "A fast-growing company whose cash flows are mostly far in the future", "A utility paying steady cash to shareholders today", "A company holding mostly cash", "They all fall by the same amount", "Distant cash flows are hit hardest by a higher discount rate."],
  ["An analyst's DCF shows a stock is undervalued only in his most optimistic scenario. What's the sensible conclusion?", "The stock probably isn't a bargain", "It's definitely a bargain", "DCF models are always right", "Buy more to average down", "If it's only cheap in the best case, there's no margin of safety."]
 ],
 kase:["The spreadsheet that said 'buy'",[
  ["The model","Ari built a DCF model for a popular electric-scooter company for his finance club. With 30% growth for ten years and a 7% discount rate, his model said the stock was worth twice its price."],
  ["The challenge","The club's advisor asked him to change two inputs: growth of 15% instead of 30%, and a 10% discount rate because the company was young and unprofitable. The new value was less than half the stock price."],
  ["The lesson","Ari realized his model hadn't discovered a bargain; it had simply repeated his own optimism. He rebuilt it with three scenarios. The stock only looked cheap in the best one, so the club passed. The company later raised money at a much lower price."]
 ],[
  ["What did Ari's first model say?","The stock was worth twice its price","The stock was worthless","The stock was fairly priced","The company would go bankrupt","His assumptions were optimistic.","Reread 'The model.'"],
  ["Why did the advisor raise the discount rate to 10%?", "The company was young and unprofitable, so riskier", "Interest rates were zero", "The model had a typo in the revenue column", "The company paid a dividend", "More risk means a higher required return.", "Reread 'The challenge.'"],
  ["What did Ari learn about his first model?", "It reflected his own optimism, not a real bargain", "It was perfectly accurate", "DCF models never work for any company", "It was so accurate that he no longer needed any advice", "Inputs drive outputs.", "Reread 'The lesson.'"],
  ["A DCF values a business as:", "The present value of all its future cash flows", "Its total revenue this year", "Its stock price times the number of employees", "The total of all the sales that it has made since it began", "Future cash, discounted to today.", "What is a business worth?"],
  ["A 'margin of safety' means:","Buying well below your estimate of value","Buying only stocks that are rising","Never selling","Keeping all money in cash","Room for errors.","Graham's bridge."]
 ]],
 dive:["John Burr Williams",[
  ["A dissertation in 1937","Economist John Burr Williams wrote his Harvard dissertation on how to value stocks. He argued that a stock's value is the present value of all its future dividends."],
  ["Hard to publish","Publishers thought a book full of formulas wouldn't sell. 'The Theory of Investment Value' came out in 1938 only after Williams agreed to pay part of the printing costs himself."],
  ["The foundation","His idea became the foundation of discounted cash flow valuation. Decades later, Warren Buffett cited Williams's framework when explaining how he thinks about the value of any business."]
 ],[
  ["What did Williams argue a stock is worth?", "The present value of its future dividends", "Its book value on the balance sheet", "Whatever the market says", "The value listed on the company's own balance sheet", "Value comes from future payouts."],
  ["Why was his book hard to publish?", "Publishers doubted a formula-heavy book would sell", "It was banned by the government for a time", "The government had banned books about stocks for a time", "It was written in Latin", "He helped pay for printing."],
  ["Which famous investor later cited his framework?", "Warren Buffett", "Isaac Newton", "Banker J.P. Morgan", "Charles Ponzi", "Buffett used the same logic."]
 ]]
},
{title:"Enterprise value and multiples", desc:"The shortcuts analysts use to compare companies fast",
 steps:[
  ["Market cap isn't the whole price", `<p>You learned that <b>market capitalization</b> = share price × shares outstanding (week 10). But if you bought every share of a company, you'd also inherit its debt, and you'd get its cash.</p><p><b>Enterprise value (EV)</b> measures the price of the whole business:</p><div class="idea"><span>The big idea</span>Enterprise value is the price of buying the whole company: you pay for the stock, you take on its debts, and you get to keep its cash.</div><p>Two companies with the same market cap can have very different enterprise values if one has piles of debt and the other piles of cash.</p>`,
   "Two companies, same $10 billion market cap", ["Company A: $5B debt, $1B cash → EV $14B", "Company B: no debt, $4B cash → EV $6B", "A buyer pays far more for A's business", "Market cap alone would hide that"]],
  ["EBITDA", `<p><b>EBITDA</b> stands for earnings before interest, taxes, depreciation and amortization. It's a rough measure of the cash a business's operations produce before financing decisions and accounting choices. Because it ignores interest, it's useful for comparing companies with different amounts of debt.</p><p>Be careful: EBITDA ignores real costs. Machines do wear out and must be replaced. Buffett's partner Charlie Munger once suggested replacing the phrase with "bull-something earnings." Use it as one lens, not as profit.</p>`,
   "From net income to EBITDA", ["Net income: $80 million", "+ Interest: $20 million", "+ Taxes: $25 million", "+ Depreciation & amortization: $35 million", "= EBITDA: $160 million"]],
  ["EV/EBITDA and P/E", `<p>The <b>P/E ratio</b> (week 11) compares share price to earnings per share. <b>EV/EBITDA</b> compares the whole business's price to its operating cash earnings. Lower multiples can mean a stock is cheap, or that investors expect weak growth or see risk.</p><p>Typical EV/EBITDA multiples run from about 6 to 12 for mature companies, and much higher for fast growers. Like margins, multiples only mean something compared with similar companies.</p>`,
   "Common multiples", ["P/E: price ÷ earnings per share", "EV/EBITDA: enterprise value ÷ EBITDA", "EV/Sales: for companies with no profits yet", "Price/Book: price ÷ book value per share"]],
  ["Comparable companies", `<p>The <b>comparables</b> method values a company by looking at what similar companies trade for. If five similar restaurant chains trade at about 10× EBITDA, and your chain earns $50 million of EBITDA, a first estimate of its EV is about $500 million.</p><p>It's fast and grounded in real market prices. Its weakness: if the whole group is overvalued, as in a bubble, comparables tell you your company is fairly priced at a crazy level.</p>`,
   "A comparables valuation", ["Peer group EV/EBITDA: about 10×", "Target's EBITDA: $50 million", "Implied EV: about $500 million", "Subtract $100M debt, add $20M cash: equity ≈ $420 million"]],
  ["Why multiples differ", `<p>Why might one company trade at 20× earnings and a similar one at 10×? The market may expect faster growth, steadier profits, stronger competitive advantages, better management, or less debt.</p><p>A low multiple isn't automatically a bargain. Sometimes it's a <b>value trap</b>: the company is cheap because its business is shrinking. Analysts must answer the question: is the market wrong, and why?</p>`,
   "Reasons for a higher multiple", ["Faster expected growth", "More stable, predictable profits", "A strong competitive 'moat'", "Lower debt and risk"]]
 ],
 dec:[
  ["Two companies each have a $5 billion market cap. One has $3 billion of debt; the other has $3 billion of cash and no debt. Which has the higher enterprise value?", "The one with $3 billion of debt", "The one with $3 billion of cash", "They're the same", "It can't be determined", "EV adds debt and subtracts cash: $8 billion vs. $2 billion."],
  ["A newspaper company trades at 4× earnings, far below the market. Before calling it a bargain, an analyst should ask:", "Whether its business is shrinking, making it a value trap", "Whether its logo and brand are popular with readers", "Whether readers would like it better with a new logo and larger print", "Nothing; low P/E always means a bargain", "Cheap stocks are often cheap for a reason."]
 ],
 kase:["The cash-rich company",[
  ["The discovery","Yehuda found a small electronics maker trading at a market cap of $300 million. It had $200 million in cash and no debt. Its operating business earned about $40 million of EBITDA a year."],
  ["Doing the math","He calculated enterprise value: $300 million minus $200 million of cash equals $100 million. The business itself was priced at about 2.5× EBITDA, while competitors traded around 9×."],
  ["The question","Yehuda asked why the market was so pessimistic. He found that the founder controlled most of the voting shares and refused to use the cash for buybacks or dividends. The cash might sit unused forever. Still, a year later an activist investor pushed for a dividend, and the stock rose 60%."]
 ],[
  ["What was unusual about the company's balance sheet?", "Cash was two-thirds of its market cap, with no debt", "It had huge debts coming due soon", "It had huge debts that were all coming due within one year", "It owned a bank that held most of its savings", "Lots of cash, no debt.", "Reread 'The discovery.'"],
  ["What was the company's enterprise value?","About $100 million","About $300 million","About $500 million","About $40 million","Market cap minus cash.","Reread 'Doing the math.'"],
  ["Why might the market have priced it so low?", "The founder refused to return the cash to shareholders", "The products were illegal", "Its products had been banned in several countries that year", "Its EBITDA was negative for several years", "Trapped cash is worth less to outside owners.", "Reread 'The question.'"],
  ["Enterprise value equals:","Market cap + debt − cash","Market cap − debt + cash","Revenue × 10","Assets − liabilities","The price of the whole business.","The EV formula."],
  ["A 'value trap' is:", "A stock that's cheap because its business is declining", "A stock that rises no matter what the market does", "A type of bond", "A tax shelter", "Cheap for a reason.", "Not every low multiple is a bargain."]
 ]],
 dive:["Graham's net-nets",[
  ["Buying below cash","In the 1930s, after the crash, Benjamin Graham found companies trading for less than their current assets minus all their debts. Buying them was like buying a wallet for less than the cash inside."],
  ["A diversified basket","Graham didn't try to pick the single best one. He bought dozens at a time, knowing some would fail but that, on average, the group would be worth far more than he paid."],
  ["A young student","One of his students at Columbia, Warren Buffett, used the same method early in his career. Buffett later called these 'cigar butts': discarded stocks with one free puff left in them."]
 ],[
  ["What were Graham's 'net-net' stocks?", "Companies trading below current assets minus all debts", "The fastest-growing technology stocks of the day", "Companies whose sales were growing the fastest that year", "Stocks with the highest P/E", "Like a wallet worth more than its price."],
  ["Why did Graham buy dozens at once?", "Some would fail, but the group would do well on average", "He liked owning shares of many famous companies", "He wanted to own shares in as many famous companies as he could", "He couldn't choose", "Diversification protected him."],
  ["What did Buffett call these stocks?","Cigar butts","Diamonds","Moonshots","Blue chips","One free puff left."]
 ]]
},
{title:"The great investors", desc:"Graham, Buffett, Lynch and Bogle: four philosophies of investing",
 steps:[
  ["Benjamin Graham", `<p>Benjamin Graham, a Columbia professor, is called the father of <b>value investing</b>. His books <i>Security Analysis</i> (1934) and <i>The Intelligent Investor</i> (1949) taught that a stock is a piece of a real business, and that price and value are different things.</p><p>His most famous image is <b>Mr. Market</b>: an emotional business partner who offers every day to buy your share or sell you his, at wildly varying prices. You don't have to accept his offer. You can take advantage of his moods.</p>`,
   "Graham's principles", ["A stock is part ownership of a business", "Price and value are different", "Demand a margin of safety", "Use Mr. Market's moods; don't follow them"]],
  ["Warren Buffett", `<p>Warren Buffett, Graham's student, turned a failing textile company, Berkshire Hathaway, into one of the largest companies in the world. From 1965 to 2024, its stock grew at roughly 20% a year, compared with about 10% for the S&amp;P 500, a difference that compounded into a gain thousands of times larger.</p><p>Buffett moved beyond buying cheap "cigar butts" to buying wonderful businesses at fair prices: companies with durable advantages, or <b>moats</b>, like brands, low costs or networks that competitors can't easily copy.</p>`,
   "Buffett's ideas", ["Buy wonderful businesses at fair prices", "Look for durable competitive 'moats'", "Hold for a very long time", "'Be fearful when others are greedy'"]],
  ["Peter Lynch", `<p>Peter Lynch ran Fidelity's Magellan Fund from 1977 to 1990, earning about 29% a year, one of the best records in mutual fund history. His big idea: ordinary people can spot great companies in daily life, at the mall or in their own jobs, before Wall Street does.</p><p>But Lynch also insisted on homework. Liking a product isn't enough; you have to check the balance sheet and earnings. His rule of thumb: never invest in any idea you can't illustrate with a crayon.</p>`,
   "Lynch's approach", ["Invest in what you understand", "Notice great products before Wall Street does", "Then do the research on the financials", "Keep the story simple enough for a crayon"]],
  ["John Bogle", `<p>John Bogle founded Vanguard and launched the first index fund for ordinary investors in 1976. Critics called it "Bogle's folly": why settle for average? Bogle's answer was arithmetic. All investors together <i>are</i> the market. Before costs, the average investor earns the market return. After costs, the average active investor must trail it.</p><p>So the lowest-cost way to own the whole market beats most professionals over time. Index funds now hold trillions of dollars, and Buffett has said Bogle did more for ordinary investors than anyone.</p>`,
   "Bogle's arithmetic", ["Together, investors earn the market return", "Fees and trading costs come out of that", "So the average active investor trails the index", "Low-cost index funds win by default"]],
  ["Which way is right?", `<p>These philosophies can look like they disagree, but they share a core: understand what you own, think long term, keep costs low and control your emotions.</p><p>Buffett himself has advised that most people should simply buy a low-cost S&amp;P 500 index fund. Picking individual stocks well takes skill, time and temperament that most people don't have, and even professionals rarely beat the index after fees. If you do pick stocks, Graham and Lynch show how to do the homework.</p>`,
   "What they agree on", ["Think like a business owner", "Be patient: years, not days", "Keep costs low", "Don't let fear or greed decide"]]
 ],
 dec:[
  ["The market crashes 30% in a panic. A Graham-style value investor sees this as:", "A chance to buy good businesses from an emotional 'Mr. Market'", "Proof that stocks are worthless over the long run", "A reason to sell everything immediately", "A clear sign that it is time to sell every one of his shares immediately", "Mr. Market's panics create bargains."],
  ["According to Bogle's arithmetic, why does the average actively managed dollar trail an index fund?", "All investors together earn the market return, and active investors pay more in costs", "Index funds are guaranteed by the government against losses", "Index funds are guaranteed by the government, so in the long run they can't ever lose to anyone", "Index funds pay no taxes, so they always grow faster than others", "Before costs it's average; after costs, it's below."]
 ],
 kase:["Mr. Market's offer",[
  ["The partner","Chaim's grandfather owned half of a hardware store with a moody partner. Every day the partner offered to buy his half or sell his own, naming a price. Some days he offered $50,000; on bad days, $20,000."],
  ["The temptation","After a slow month, the partner offered to buy him out for $18,000. Chaim's grandfather was tempted to sell in frustration. But the store still earned about $8,000 a year for each partner, and its building and inventory were worth much more than $18,000."],
  ["The decision","He refused. Instead, he offered to buy the partner's half at $20,000, and the partner, in a gloomy mood, accepted. Chaim's grandfather later explained that this was Benjamin Graham's lesson: the stock market is a moody partner, and you profit by using his offers, not by catching his moods."]
 ],[
  ["What did the partner do every day?", "Offer to buy or sell at a price that changed with his mood", "Count the inventory and set the store's prices", "Raise wages", "Count the inventory and then set the prices for the next day", "He's Mr. Market.", "Reread 'The partner.'"],
  ["Why didn't the grandfather sell at $18,000?", "The store's earnings and assets were worth far more", "He couldn't legally sell his half of the store", "The partner had no money", "The law didn't allow him to sell his half of the store", "Price was below value.", "Reread 'The temptation.'"],
  ["What did he do instead?", "Bought the partner's half cheaply", "Closed the store and sold off the stock", "Sold for $50,000", "Hired a new manager", "He used the gloomy offer.", "Reread 'The decision.'"],
  ["Peter Lynch encouraged investors to:", "Invest in what they understand, then do the research", "Buy whatever stock is rising fastest that month", "Never look at financial statements", "Buy whichever stock is rising the fastest that month", "Know the business and check the numbers.", "Crayon rule."],
  ["John Bogle is famous for:", "Launching the first index fund for ordinary investors", "Founding Berkshire Hathaway and buying insurers", "Creating the Fed", "Inventing credit default swaps", "Vanguard, 1976.", "Who made indexing popular?"]
 ]],
 dive:["The $1 million bet",[
  ["The challenge","In 2007, Warren Buffett bet $1 million that a simple S&P 500 index fund would beat a hand-picked group of hedge funds over the next ten years, after fees."],
  ["The opponent","A hedge fund firm called Protégé Partners accepted. It chose five funds of hedge funds, each made up of many hedge funds run by professional managers."],
  ["The result","Over 2008 to 2017, the index fund gained about 126%. The hedge fund group averaged about 36%. Buffett won easily, and the winnings went to a charity. Fees, he explained, had eaten the professionals' returns."]
 ],[
  ["What did Buffett bet would win?","An S&P 500 index fund","A group of hedge funds","Gold","Government bonds","Simple and cheap."],
  ["About how much did the index fund gain over the ten years?","About 126%","About 36%","About 5%","About 500%","It beat the hedge funds by far."],
  ["Why did Buffett say the hedge funds lost?","Fees ate their returns","They were frauds","They bought only bonds","They didn't invest at all","Costs compound too."]
 ]]
}
], [
 ["10-K","The detailed annual report a U.S. public company must file with the SEC."],
 ["Free cash flow","Operating cash flow minus capital expenditures: cash available for owners."],
 ["Return on equity (ROE)","Net income divided by shareholders' equity."],
 ["Interest coverage","Operating income divided by interest expense: how many times a company can pay its interest."],
 ["Discounted cash flow (DCF)","A valuation that adds up the present value of all expected future cash flows."],
 ["Terminal value","The estimated value of all cash flows beyond a forecast period."],
 ["Enterprise value (EV)","Market cap plus debt minus cash: the price of the whole business."],
 ["EBITDA","Earnings before interest, taxes, depreciation and amortization."],
 ["Margin of safety","Buying well below estimated value to leave room for error."],
 ["Value trap","A stock that looks cheap but keeps falling because its business is declining."]
]);
