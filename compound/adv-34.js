/* Week 34: Corporate finance */
advWeek(34, "Corporate finance", "How companies raise money, choose projects, buy each other and, sometimes, go bankrupt", [
{title:"Startups and venture capital", desc:"Funding rounds, valuations and dilution",
 steps:[
  ["The funding ladder", `<p>Most startups can't get bank loans: they have no profits and few assets to pledge. Instead they sell ownership. Founders often start with their own savings and money from family and friends. Next come <b>angel investors</b>, wealthy individuals who invest early. Then <b>venture capital (VC)</b> firms invest in a series of rounds: seed, Series A, Series B and onward.</p><p>Each round funds the company to reach the next milestone: a working product, real customers, then rapid growth.</p>`,
   "A typical path", ["Founders, family and friends: first $50K–$500K", "Angels and seed round: $500K–$3M", "Series A: $5M–$20M, product working", "Series B, C...: scaling to big growth"]],
  ["Pre-money and post-money", `<p>When a VC invests, the two sides agree on a <b>valuation</b>. The <b>pre-money</b> valuation is what the company is worth before the new money. The <b>post-money</b> valuation is pre-money plus the investment.</p><div class="idea"><span>The big idea</span>An investor's share of a startup depends on how much he puts in compared with what the whole company is worth after his money arrives.</div><p>For example, if the investor's money ends up being one fifth of what the whole company is worth afterward, he owns one fifth of the company: 20%.</p>`,
   "A Series A round", ["Pre-money valuation: $8 million", "New investment: $2 million", "Post-money valuation: $10 million", "Investor owns 20%; founders' share shrinks"]],
  ["Dilution", `<p>Each round issues new shares, so earlier owners' percentage shrinks: <b>dilution</b>. A founder who owned 100% might own 60% after seed, 45% after Series A and 30% after Series B.</p><p>Dilution isn't bad if the company's value grows faster. 30% of a $300 million company ($90 million) beats 100% of a $1 million company. The goal isn't to keep the biggest slice; it's to make the pie much bigger.</p>`,
   "A founder's stake over time", ["Start: 100% of a $1M idea = $1M", "After seed: 60% of $5M = $3M", "After Series A: 45% of $20M = $9M", "After Series B: 30% of $300M = $90M"]],
  ["How VCs think", `<p>Venture capitalists know most startups will fail. A typical fund expects many investments to lose money, several to return roughly what was invested, and one or two to return 50 or 100 times the money. Those few huge winners pay for everything else.</p><p>That's why VCs push for enormous growth, not modest profit. A company that becomes a solid $20 million business may be a great success for its founders but a disappointment for its VCs.</p>`,
   "A VC fund's 20 investments (illustration)", ["10 fail: lose most of the money", "6 return roughly 1×–3×", "3 return 5×–10×", "1 returns 50× or more: drives the whole fund"]],
  ["Unicorns and down rounds", `<p>A private startup valued at $1 billion or more is called a <b>unicorn</b>. Valuations in private rounds can be inflated by investor terms, like guarantees that they'll be paid back first in a sale.</p><p>When a company raises money at a lower valuation than its last round, it's a <b>down round</b>. Earlier investors and employees with stock options see their stakes shrink sharply. WeWork, once valued privately at $47 billion, saw its planned IPO collapse in 2019 after investors examined its losses.</p>`,
   "Private valuations: cautions", ["Unicorn: valued at $1 billion or more", "Investor protections can inflate headline values", "Down round: lower price than last time", "Public markets may judge more harshly"]]
 ],
 dec:[
  ["A startup raises money from a new investor. What decides how much of the company the investor gets?", "How much he puts in compared with what the whole company is worth", "How old the investor is", "How many employees the startup has", "Whatever the investor demands, no matter what the company is worth", "Investors buy a slice; the price of the slice depends on the value of the whole company."],
  ["A founder owns a smaller share of his company after a new investment round, but the company is now worth far more. What happened to the value of his stake?", "It can rise, because a smaller slice of a much bigger pie can be worth more", "It always falls, because a smaller percentage is always worth less money to him", "It stays exactly the same", "It disappears, because the investors control everything", "Founders accept dilution because growth can make their smaller slice much more valuable."]
 ],
 kase:["The game studio's first round",[
  ["The idea","Meir's cousin and two friends built a mobile game that hit a million downloads with almost no marketing. They needed money to hire developers and build a second game."],
  ["The offer","An angel investor offered $500,000 at a $2 million pre-money valuation. The founders wanted to keep 100% of the company and nearly refused. Their advisor explained it: with the new money in, the company would be worth $2.5 million, and the investor's $500,000 was one fifth of that. He would own 20%."],
  ["The choice","They took the deal. Two years later, a larger studio bought the company for $40 million. Even after another round, the three founders owned about 60% together, worth about $24 million. Without the angel's money, they couldn't have built the second game that made the company valuable."]
 ],[
  ["Why did the founders need outside money?", "To hire developers and build a second game", "To pay off credit cards and personal loans", "To buy a bank", "To pay taxes", "Growth needed capital.", "Reread 'The idea.'"],
  ["What share did the angel investor get?","20%","50%","2%","100%","His $500,000 was one fifth of the $2.5 million post-money value, so 20%.","Reread 'The offer.'"],
  ["Why was taking the deal smart?", "The money made the company far more valuable", "They kept 100% ownership and control of the company", "The angel paid them a salary", "It avoided all risk", "A smaller share of a bigger company.", "Reread 'The choice.'"],
  ["Post-money valuation equals:", "Pre-money valuation plus the new investment", "Pre-money valuation minus the new investment", "Revenue times ten", "The founders' salaries", "Value after the money arrives.", "Pre vs. post."],
  ["Dilution means:", "Existing owners' percentage shrinks when new shares are issued", "The company's total value falls after each round", "The total value of the company falls after every new round of funding", "Investors lose all their money", "More shares, smaller slices.", "What happens to old owners?"]
 ]],
 dive:["The garage in Palo Alto",[
  ["A coin toss","In 1939, Bill Hewlett and David Packard started a company in a rented garage in Palo Alto, California, with about $538. They flipped a coin to decide whose name would go first."],
  ["The first customer","One of their first big customers was Walt Disney Studios, which bought audio oscillators to help produce the sound for the film 'Fantasia.'"],
  ["The birthplace","Hewlett-Packard grew into a technology giant. The garage is now a California historic landmark, often called the birthplace of Silicon Valley, the region where venture capital later became an industry."]
 ],[
  ["About how much money did Hewlett and Packard start with?","About $538","About $5 million","About $53,000","Nothing","A very small start."],
  ["How did they decide whose name came first?","They flipped a coin","Alphabetical order","By age","Their investors decided","Hewlett won the toss."],
  ["What is their garage often called?","The birthplace of Silicon Valley","The first bank in California","The home of Wall Street","A national park","A historic landmark."]
 ]]
},
{title:"Going public: IPOs", desc:"How a private company sells stock to the public for the first time",
 steps:[
  ["Why go public?", `<p>An <b>initial public offering (IPO)</b> is a company's first sale of stock to the general public. Companies go public to raise large amounts of money, to let early investors and employees sell shares, and to use their stock to buy other companies or pay employees.</p><p>The costs are real: IPO fees often run around 4% to 7% of the money raised, public companies must file detailed reports every quarter, and management faces constant pressure from shareholders and analysts.</p>`,
   "Public vs. private", ["Public: easy to raise money and sell shares", "Public: quarterly reports and constant scrutiny", "Private: more control and secrecy", "Private: harder to raise large sums"]],
  ["Underwriters and the roadshow", `<p>A company hires investment banks as <b>underwriters</b>. They help prepare the <b>S-1</b> registration filed with the SEC, a long document disclosing the business, finances and risks. Then executives go on a <b>roadshow</b>, presenting to big investors like pension and mutual funds.</p><p>The bankers gather orders and set the IPO price the night before trading begins. The underwriters typically guarantee the sale by buying all the shares and reselling them, earning a fee called the <b>gross spread</b>.</p>`,
   "IPO timeline", ["Hire underwriters", "File the S-1 with the SEC", "Roadshow to big investors", "Set the price; shares start trading the next day"]],
  ["The first-day pop", `<p>U.S. IPOs have historically risen about 15% to 20% on average on their first day. That <b>pop</b> sounds like success, but it means the company sold shares too cheaply: money left on the table that went to the investors who got IPO shares, not the company.</p><p>Why underprice? Bankers want happy institutional clients and a successful debut; a stock that falls on day one is embarrassing. Some companies have instead used <b>direct listings</b>, letting shares trade without a traditional underwritten sale.</p>`,
   "The pop, in dollars", ["IPO: 10 million shares at $20 = $200 million raised", "First day close: $30", "Same shares worth $300 million", "$100 million 'left on the table'"]],
  ["Lockups and long-run returns", `<p>Insiders, like founders and early investors, usually agree to a <b>lockup</b>: they can't sell for about 180 days. When the lockup ends, a flood of selling can push the price down.</p><p>Research by economist Jay Ritter and others has found that, on average, IPO stocks have underperformed similar established stocks over the following three to five years. The excitement around a new listing often pushes prices higher than the business can support.</p>`,
   "After the IPO", ["Lockup: insiders can't sell for ~180 days", "Lockup expiration can bring selling pressure", "Average IPO underperforms over 3–5 years", "Hype at listing often fades"]],
  ["Famous IPOs", `<p>Google went public in 2004 at $85 a share using an unusual auction. Adjusted for later splits, that's about $2.13, and the stock has since risen many times over. Facebook went public in 2012 at $38, fell to about $18 within months amid technical problems and doubts, then soared over the following decade.</p><p>Meanwhile, many hot IPOs of the dot-com era, like Pets.com, went public with huge excitement and were out of business within a year. The listing day says almost nothing about the long run.</p>`,
   "Three IPO stories", ["Google 2004: unusual auction, huge long-term winner", "Facebook 2012: fell by half, then soared", "Pets.com 2000: closed within a year", "Day one rarely predicts the future"]]
 ],
 dec:[
  ["A company sells shares in its IPO at $30. They close the first day at $45. From the company's point of view:", "It left money on the table by pricing too low", "It made an extra $15 per share from the higher price", "It lost $15 per share in cash", "Nothing changed for the company", "The extra gain went to IPO buyers, not to the company."],
  ["Six months after an IPO, a stock falls 15% in a week with no bad news. A likely reason is:", "The lockup expired and insiders began selling", "The IPO was cancelled and shares were returned", "The SEC banned the stock", "Dividends were doubled", "Lockup expirations often bring a wave of selling."]
 ],
 kase:["Buying the hottest IPO",[
  ["The buzz","Dov's older brother read that a popular food-delivery company was going public. News sites called it the hottest IPO of the year. The IPO was priced at $102."],
  ["Day one","He couldn't get shares at the IPO price; those went to large clients of the underwriters. When trading began, the stock opened at $182. He bought at $180, afraid of missing out."],
  ["Two years later","The company kept growing but kept losing money, and competition was fierce. The stock fell below $60. He realized he'd bought at a price set by excitement, and that ordinary investors usually get IPO shares only after the pop."]
 ],[
  ["Why couldn't he buy at the $102 IPO price?", "Those shares went to large clients of the underwriters", "The SEC banned individual investors from that IPO", "He was too young", "The IPO was cancelled and shares were returned", "Allocation favors big clients.", "Reread 'Day one.'"],
  ["What drove his decision to buy at $180?", "Fear of missing out on a hot stock", "A careful valuation of the company's future profits", "A dividend", "His employer's advice", "Buzz, not analysis.", "Reread 'Day one.'"],
  ["What did research on IPOs suggest about long-run returns?", "On average, IPOs lag similar stocks over three to five years", "IPOs usually double within the first five years", "IPOs usually double in price within their first five years of trading", "IPOs pay the highest dividends", "Excitement fades.", "Think about Ritter's research."],
  ["An underwriter's job in an IPO is to:", "Help prepare filings, market and sell the shares", "Run the company's operations after it goes public", "Insure deposits", "Set interest rates", "Investment banks manage the sale.", "Who runs the IPO?"],
  ["The S-1 is:", "The registration document filed with the SEC before an IPO", "A type of stock option given to employees", "A bank loan", "The tax form a company files after its first profitable year", "It discloses business, finances and risks.", "What gets filed?"]
 ]],
 dive:["The Google auction",[
  ["Breaking the rules","When Google went public in August 2004, its founders, Larry Page and Sergey Brin, chose a 'Dutch auction' so ordinary investors could bid for shares directly, instead of letting bankers decide who got them."],
  ["A letter to investors","They included a letter warning that Google would not focus on short-term results, saying it was 'not a conventional company' and they did not intend to become one."],
  ["The result","The IPO priced at $85 a share, lower than the range first proposed, and Wall Street saw it as a disappointment. Shares rose 18% the first day. Over the next two decades, the company, now Alphabet, became one of the most valuable in the world."]
 ],[
  ["What unusual method did Google use for its IPO?", "A Dutch auction open to ordinary investors", "A lottery among the bank's best clients", "Selling only to employees", "A private sale to one bank", "Bidders set the price."],
  ["What did the founders' letter warn investors about?","Google wouldn't focus on short-term results","Google would pay huge dividends","Google would sell itself soon","Google would be paying out unusually large dividends","It's not a conventional company."],
  ["At what price did Google's IPO sell?","$85 a share","$850 a share","$8.50 a share","$1,000 a share","Lower than first proposed."]
 ]]
},
{title:"Choosing projects: NPV, IRR and WACC", desc:"How companies decide which investments are worth making",
 steps:[
  ["Capital budgeting", `<p>Every company has more ideas than money: a new factory, a new product line, new software. <b>Capital budgeting</b> is the process of deciding which projects to fund. The core question is the same one you learned in week 3: is the money the project returns, adjusted for time and risk, worth more than the money it costs today?</p><p>Three tools dominate: net present value, internal rate of return and payback period.</p>`,
   "The three tools", ["Net present value (NPV): dollars of value created", "Internal rate of return (IRR): the project's percentage return", "Payback period: how fast money comes back", "Most companies use more than one"]],
  ["Net present value", `<p><b>NPV</b> = the present value of all future cash a project produces, minus its cost today. A positive NPV means the project creates value for owners; a negative NPV destroys it.</p><p>Example: a machine costs $100,000 and produces $30,000 a year for five years. At a 10% discount rate, that $150,000 of future cash is worth about $113,700 today. The future cash is worth more than the machine costs, so the NPV is positive (about $13,700). Build it.</p><div class="idea"><span>The big idea</span>A project is worth doing only if the money it will bring in, counted in today's dollars, is more than what it costs today.</div>`,
   "The machine", ["Cost today: $100,000", "Cash: $30,000 a year for 5 years", "Present value at 10%: about $113,700", "NPV: about +$13,700 → accept"]],
  ["IRR and payback", `<p>The <b>internal rate of return</b> is the discount rate that makes NPV exactly zero: the project's own return. The machine above has an IRR of about 15%. If that beats the company's required return, accept it.</p><p><b>Payback period</b> is how long until the project's cash repays its cost: about 3.3 years for the machine. It's simple, but it ignores time value and ignores everything after payback. A project that pays back in 3 years and then stops can lose to one that pays back in 4 years and then runs for 20.</p>`,
   "Comparing the tools", ["NPV: best measure of value created", "IRR: intuitive percentage, can mislead with odd cash flows", "Payback: simple, ignores later years", "When they disagree, trust NPV"]],
  ["WACC", `<p>What discount rate should a company use? Its <b>weighted average cost of capital (WACC)</b>: the blend of what its lenders and its shareholders require, weighted by how much of each it uses.</p><p>Debt is usually cheaper, because lenders get paid first and interest is tax-deductible. Equity is more expensive, because shareholders bear more risk (the CAPM from last week estimates their required return). A company that pays 5% on its loans but whose shareholders expect 11% ends up with a WACC somewhere in between, closer to whichever source it uses more. That blended number is the bar every new project has to clear.</p>`,
   "WACC example", ["Debt: 30% of capital, after-tax cost 5%", "Equity: 70% of capital, cost 11%", "WACC = 0.3 × 5% + 0.7 × 11%", "= 9.2%: the hurdle for new projects"]],
  ["Sunk costs and real decisions", `<p>A crucial rule: ignore <b>sunk costs</b>, money already spent that can't be recovered. If a company has spent $50 million on a project and needs $10 million more to finish it, the only question is whether the future cash is worth more than the $10 million. The $50 million is gone either way.</p><p>People find this rule emotionally hard; abandoning a project feels like admitting the $50 million was wasted. Continuing because of past spending, called the <b>sunk cost fallacy</b>, has kept failing projects alive for years.</p>`,
   "The sunk cost rule", ["Already spent: $50M (gone either way)", "Needed to finish: $10M", "Value of finished project: $8M", "Decision: stop, despite the $50M already spent"]]
 ],
 dec:[
  ["A project costs $500,000 today. The present value of its future cash flows, at the company's WACC, is $460,000. The company should:", "Reject it, because NPV is negative", "Accept it, because it produces cash", "Accept it, because $460,000 is a lot", "Delay forever", "The project brings in less (in today's dollars) than it costs, so the NPV is negative: it destroys value."],
  ["A company has spent $30 million developing a product that now looks like it will fail. Finishing it costs $5 million more and would bring in $2 million. What should drive the decision?", "Only the future: $5 million more for $2 million back means stop", "The $30 million already spent: they must finish", "The $30 million already spent, since stopping now would mean wasting all of it", "Spend more to double the return", "Sunk costs shouldn't matter; only future cash flows do."]
 ],
 kase:["The concert tour",[
  ["The plan","Avi's uncle ran a small events company. He considered a project: rent a large hall for a series of shows costing $200,000 upfront, expected to bring in $70,000 a year in profit for four years."],
  ["Running the numbers","His accountant used the company's 10% cost of capital. The present value of $70,000 a year for four years was about $222,000. NPV: about +$22,000. The IRR was about 15%. The project paid back in just under three years."],
  ["Halfway","Two years in, a new competing venue opened. Expected profits fell to $20,000 a year. The uncle had already spent $200,000 and felt he should keep going to 'get his money back.' His accountant reminded him to ignore the sunk cost and compare only future cash with future costs."]
 ],[
  ["What was the project's NPV at a 10% discount rate?","About +$22,000","About −$200,000","About $280,000","Exactly zero","PV of $222,000 minus $200,000.","Reread 'Running the numbers.'"],
  ["What was the project's IRR?", "About 15%", "About 10% of his final total", "About 50%", "About 2%", "Higher than the 10% hurdle.", "Reread 'Running the numbers.'"],
  ["What mistake was the uncle at risk of making halfway?","The sunk cost fallacy","Ignoring inflation","Paying too little tax","Borrowing too little","Past spending shouldn't drive future choices.","Reread 'Halfway.'"],
  ["A positive NPV means a project:","Creates value for the owners","Loses money","Has no risk","Will pay back in one year","Future cash is worth more than the cost.","What does NPV tell you?"],
  ["WACC is:", "The blended required return of a company's lenders and shareholders", "The interest rate the company earns on its savings", "A company's tax rate", "The interest that a company earns on the money in its savings", "The hurdle rate for new projects.", "Cost of capital."]
 ]],
 dive:["The Concorde fallacy",[
  ["A supersonic dream","In 1962, Britain and France agreed to build the Concorde, a passenger jet that would fly faster than the speed of sound. Costs soared far beyond estimates."],
  ["Too far to stop","As it became clear the plane would never earn back its cost, both governments kept funding it, partly because so much had already been spent and partly because of national pride."],
  ["A name for a mistake","Concorde flew from 1976 to 2003, a technical marvel but a financial loss. Economists and biologists now use 'the Concorde fallacy' as another name for the sunk cost fallacy."]
 ],[
  ["Which two countries built the Concorde?","Britain and France","The U.S. and Japan","Germany and Italy","Russia and China","They agreed in 1962."],
  ["Why did funding continue despite losses?", "So much had already been spent, plus national pride", "It was earning huge profits on every flight", "The airlines had already paid for a hundred of the planes", "It was cheap to build", "Classic sunk-cost thinking."],
  ["What is 'the Concorde fallacy' another name for?","The sunk cost fallacy","Loss aversion","Anchoring","The paradox of thrift","Continuing because of past spending."]
 ]]
},
{title:"Mergers, buyouts and private equity", desc:"Why companies buy each other, and how borrowed money buys whole companies",
 steps:[
  ["Mergers and acquisitions", `<p>In an <b>acquisition</b>, one company buys another. In a <b>merger</b>, two combine into one. The usual reason given is <b>synergy</b>: the combined company will be worth more than the two separately, through lower costs (closing duplicate offices) or higher revenue (selling each other's products).</p><p>Buyers usually pay a <b>premium</b>, often 20% to 40% above the target's market price, to persuade its shareholders to sell.</p>`,
   "Why companies merge", ["Cost synergies: cut duplicate costs", "Revenue synergies: cross-selling", "Buy growth or technology faster than building it", "Reduce competition (watched by regulators)"]],
  ["The winner's curse", `<p>Studies of acquisitions find that, on average, the target's shareholders do very well, often gaining that 20% to 40% premium. The buyer's shareholders often gain little or lose. Synergies are frequently overestimated, and cultures clash.</p><p>This is a version of the <b>winner's curse</b>: in a bidding contest, the winner is usually the one who was most optimistic, and therefore most likely to have overpaid. The AOL and Time Warner merger of 2000, valued at about $165 billion, became the textbook disaster: within two years, the company wrote off about $99 billion.</p>`,
   "Who wins in a typical deal", ["Target shareholders: get the premium", "Buyer shareholders: often flat or worse", "Overestimated synergies", "Winner's curse: the most optimistic bidder wins"]],
  ["The leveraged buyout", `<p>In a <b>leveraged buyout (LBO)</b>, a private equity firm buys a company using a small amount of its own money and a large amount of borrowed money, often 60% to 70% debt. The debt is placed on the purchased company itself, which must repay it from its own cash flow.</p><p>If the company grows and pays down debt, the equity can multiply. That's leverage working in the owners' favor.</p>`,
   "A simple LBO", ["Buy company for $100M: $30M equity, $70M debt", "Over 5 years, cash pays debt down to $40M", "Sell for $120M; repay $40M debt", "Equity: $30M becomes $80M (about 2.7×)"]],
  ["How private equity adds or extracts value", `<p>Private equity firms argue they improve companies: tighter cost control, better management, focused strategy, and owners with strong incentives. Many studies find PE-owned firms often become more productive.</p><p>Critics point to cases where heavy debt left companies too fragile to survive a downturn, where firms paid themselves large fees and special dividends funded by more borrowing, and where layoffs followed. The retailer Toys "R" Us, bought in a 2005 LBO, carried billions in debt and went bankrupt in 2017, closing its U.S. stores.</p>`,
   "The debate over PE", ["For: sharper management, focus and incentives", "For: often raises productivity", "Against: debt makes companies fragile", "Against: fees and debt-funded payouts to owners"]],
  ["Antitrust", `<p>Large mergers in the U.S. are reviewed by the Department of Justice and the Federal Trade Commission. They can block deals that would substantially reduce competition and raise prices for consumers, under laws going back to the Sherman Antitrust Act of 1890.</p><p>The most famous breakup was Standard Oil in 1911, which controlled about 90% of U.S. oil refining before the Supreme Court split it into 34 companies. Today, regulators weigh whether tech, airline and grocery mergers would harm customers.</p>`,
   "Antitrust basics", ["Sherman Act (1890): bans monopolizing", "Clayton Act (1914): reviews mergers", "DOJ and FTC review big deals", "Standard Oil split into 34 companies (1911)"]]
 ],
 dec:[
  ["A company announces it will buy a rival for 35% above the rival's current stock price. Historically, whose shareholders usually gain the most?", "The target's shareholders", "The buyer's shareholders", "Both gain exactly equally", "Neither; deals have no effect", "The premium goes straight to the target's owners."],
  ["A private equity firm buys a company with 70% debt. A recession cuts the company's cash flow in half. What's the main danger?", "It may not be able to pay its debt, risking bankruptcy", "Its stock will double because debt is cheap", "Its taxes will rise until they reach 70% of everything it earns", "Nothing; debt is always safe", "Heavy leverage leaves little room when cash flow falls."]
 ],
 kase:["The bakery chain buyout",[
  ["The deal","A private equity firm bought a regional bakery chain for $200 million: $60 million of its own money and $140 million borrowed, with the debt placed on the bakery company."],
  ["The changes","The new owners closed unprofitable stores, renegotiated flour contracts and upgraded the ovens. Profits rose. Over six years, cash flow paid the debt down to $60 million."],
  ["The exit","They sold the chain to a larger food company for $260 million. After repaying the $60 million of debt, $200 million was left for the PE firm: more than three times its $60 million. Moshe's father, who worked there, noted that some stores closed, but the remaining stores were healthier than before."]
 ],[
  ["How much of the purchase price was borrowed?","$140 million","$60 million","$200 million","Nothing","70% debt.","Reread 'The deal.'"],
  ["What improved the company's profits?", "Closing weak stores, cheaper contracts and better ovens", "Raising prices tenfold at every location", "Raising prices tenfold at every one of its locations", "Borrowing even more", "Operational changes.", "Reread 'The changes.'"],
  ["How much did the PE firm's $60 million become?","$200 million","$60 million","$260 million","$140 million","$260M sale minus $60M debt.","Reread 'The exit.'"],
  ["In a leveraged buyout, the debt is usually placed on:","The company being bought","The buyer's employees","The government","The previous owners","The target repays it from its own cash.","Who owes the debt?"],
  ["The winner's curse suggests that in bidding wars, the winner often:", "Overpays, because he was the most optimistic", "Gets a bargain, because rivals dropped out", "Pays the lowest price", "Loses nothing", "Optimism wins auctions.", "Why do buyers struggle?"]
 ]],
 dive:["Barbarians at the Gate",[
  ["The biggest deal","In 1988, the food and tobacco giant RJR Nabisco, maker of Oreo cookies, became the target of a fierce bidding war. Its CEO, Ross Johnson, had proposed a buyout of his own company."],
  ["The battle","The private equity firm Kohlberg Kravis Roberts (KKR) entered the fight. After weeks of rival bids, KKR won with an offer valued at about $25 billion, at the time the largest leveraged buyout in history."],
  ["A famous book","Two Wall Street Journal reporters, Bryan Burrough and John Helyar, wrote 'Barbarians at the Gate' about the deal. It became a bestseller and a symbol of the excesses of 1980s Wall Street."]
 ],[
  ["Which company was at the center of the 1988 bidding war?","RJR Nabisco","Apple","Enron","General Motors","Maker of Oreos."],
  ["Which firm won the deal?", "Kohlberg Kravis Roberts (KKR)", "Goldman Sachs and its partners", "Berkshire Hathaway", "Vanguard", "KKR won at about $25 billion."],
  ["What book told the story?","Barbarians at the Gate","The Big Short","Liar's Poker","The Intelligent Investor","A bestseller about the deal."]
 ]]
},
{title:"Bankruptcy", desc:"What happens when a company can't pay, and who gets paid first",
 steps:[
  ["Two paths", `<p>When a U.S. company can't pay its debts, it usually files under one of two chapters of the Bankruptcy Code. <b>Chapter 7</b> is <b>liquidation</b>: the business shuts down, a trustee sells its assets, and the money goes to creditors. <b>Chapter 11</b> is <b>reorganization</b>: the company keeps operating while it works out a plan to restructure its debts and emerge healthier.</p><p>Filing triggers an <b>automatic stay</b>, which stops creditors from seizing assets or suing while the case proceeds.</p>`,
   "Chapter 7 vs. Chapter 11", ["Chapter 7: close and sell everything", "Chapter 11: keep operating and restructure", "Automatic stay: creditors must wait", "A bankruptcy court oversees both"]],
  ["Who gets paid first", `<p>Bankruptcy follows the <b>absolute priority rule</b>. First come <b>secured creditors</b>, whose loans are backed by specific assets like buildings or equipment. Then administrative costs and certain priority claims like some wages and taxes. Then <b>unsecured creditors</b>: bondholders, suppliers. Then preferred stockholders. Last of all: common stockholders.</p><p>In most large bankruptcies, common shareholders get nothing. That's why owning stock is riskier than owning a company's bonds.</p>`,
   "The payment line", ["1. Secured creditors (backed by collateral)", "2. Administrative and priority claims", "3. Unsecured creditors (bonds, suppliers)", "4. Preferred stock", "5. Common stock (usually nothing)"]],
  ["Reorganizing in Chapter 11", `<p>In Chapter 11, existing management usually keeps running the company as a "debtor in possession." It may get new <b>DIP financing</b>, loans that are paid back before older debts, so lenders are willing to lend to a bankrupt firm.</p><p>The company proposes a plan, often swapping old debt for new shares. Bondholders frequently become the new owners, while old shareholders are wiped out. The court must approve the plan, and creditors vote on it.</p>`,
   "A typical reorganization", ["Old debt: $1 billion the company can't pay", "Bondholders swap debt for most new shares", "Debt cut to $300 million", "Old shareholders: wiped out"]],
  ["Famous cases", `<p>General Motors filed for Chapter 11 in June 2009 and emerged in about 40 days with government backing, smaller and with less debt. Old GM shareholders got nothing, but the company survived and later returned to profit.</p><p>Many airlines, including American, Delta and United, have used Chapter 11 to cut costs and debts and keep flying. Lehman Brothers' bankruptcy took years to unwind and, unusually, eventually paid creditors far more than first expected.</p>`,
   "Bankruptcy case files", ["GM 2009: in and out in about 40 days", "Airlines: repeated restructurings, kept flying", "Lehman 2008: took years to wind down", "Toys \"R\" Us 2017: reorganization failed, liquidated"]],
  ["What it means for investors", `<p>When a company is near bankruptcy, its stock may still trade at a few dollars, and some investors buy, hoping for a comeback. In most cases, the old shares end up worthless after reorganization. Specialists called <b>distressed debt investors</b> instead buy the company's bonds cheaply, aiming to become the new owners.</p><p>The lesson: the further up the payment line you are, the safer you are. A company can survive bankruptcy even when its shareholders don't.</p>`,
   "Investing near bankruptcy", ["Old common stock: usually worthless", "Bonds bought cheaply: may become the new equity", "The company can survive while owners are wiped out", "Position in the payment line decides your fate"]]
 ],
 dec:[
  ["A bankrupt company's assets are sold, but the money isn't enough to repay everyone it owes. What do common shareholders usually get?", "Nothing, because they are paid last", "They are paid first, because they own the company", "An equal share with the lenders", "Whatever the judge thinks is fair", "In bankruptcy, lenders line up before owners. Shareholders get only what's left, and usually nothing is left."],
  ["Which type of bankruptcy lets a company keep operating while it restructures its debts?", "Chapter 11", "Chapter 7", "Neither", "Both close the company", "Chapter 11 is reorganization."]
 ],
 kase:["The cheap stock",[
  ["The bargain","A well-known retailer filed for Chapter 11. Its stock had fallen from $40 to $1.50. Chaim's older cousin thought it was a bargain: the company still had hundreds of stores and a famous brand. He bought 2,000 shares for $3,000."],
  ["The plan","Months later, the company's reorganization plan was announced. Bondholders, owed $2 billion, would swap their debt for nearly all the shares of the new company. The old shares would be cancelled."],
  ["The result","The company survived, smaller, with new owners. His shares became worthless. He learned that in bankruptcy, the business and the stock can have completely different fates, and that shareholders stand last in line."]
 ],[
  ["Why did the cousin think the stock was a bargain?", "The company still had many stores and a famous brand", "The stock still paid a quarterly dividend", "The government guaranteed it", "The government had promised to protect the company's shareholders", "He saw a strong business.", "Reread 'The bargain.'"],
  ["Who became the new owners?","The bondholders","The old shareholders","The government","The employees","Debt swapped for equity.","Reread 'The plan.'"],
  ["What was his main lesson?", "The business can survive while old shareholders are wiped out", "Bankruptcy always helps shareholders by cutting debt", "Bankruptcy usually helps shareholders, since it cuts the company's debt", "Bonds are worthless in bankruptcy", "Shareholders are last in line.", "Reread 'The result.'"],
  ["Under the absolute priority rule, who is paid last?","Common stockholders","Secured creditors","Unsecured bondholders","The bankruptcy court","Owners get what's left, if anything.","The payment line."],
  ["Chapter 7 bankruptcy means:", "The business is shut down and its assets sold", "The business keeps operating while debts are restructured", "Debts are paid in full", "Shareholders get paid first", "Liquidation.", "Which chapter closes the company?"]
 ]],
 dive:["The railroad receiverships",[
  ["A nation of bankrupt railroads","In the late 1800s, railroads were the biggest companies in America, and many borrowed far more than they could repay. After the Panic of 1893, about a quarter of all U.S. railroad mileage was in receivership, a court-supervised form of bankruptcy."],
  ["Keeping the trains running","Courts realized that shutting down a railroad and selling its tracks for scrap would help no one. Instead, they let the railroads keep operating while debts were restructured, often with J.P. Morgan's bank organizing new financing."],
  ["The roots of Chapter 11","Lawyers called this 'equity receivership,' and the idea of keeping a valuable business alive during bankruptcy grew into modern Chapter 11, written into law in the Bankruptcy Reform Act of 1978."]
 ],[
  ["After the Panic of 1893, about how much U.S. railroad mileage was in receivership?", "About a quarter", "About 1% of all railroad mileage", "All of it", "None", "Many railroads had over-borrowed."],
  ["Why did courts keep bankrupt railroads running?","A working railroad was worth more than scrap","It was required by the Constitution","No one owned them","To help competitors","Value lies in the operating business."],
  ["When was modern Chapter 11 written into law?","1978","1893","1929","2009","The Bankruptcy Reform Act of 1978."]
 ]]
}
], [
 ["Venture capital","Money invested in young, high-growth companies in exchange for ownership."],
 ["Post-money valuation","A company's value immediately after a new investment: pre-money plus the money raised."],
 ["Dilution","The shrinking of existing owners' percentage when new shares are issued."],
 ["Initial public offering (IPO)","A company's first sale of stock to the public."],
 ["Lockup period","A period, often about 180 days, when insiders can't sell shares after an IPO."],
 ["Net present value (NPV)","The present value of a project's future cash flows minus its cost today."],
 ["Weighted average cost of capital (WACC)","The blended return required by a company's lenders and shareholders."],
 ["Sunk cost","Money already spent that can't be recovered and shouldn't affect future decisions."],
 ["Leveraged buyout (LBO)","Buying a company mostly with borrowed money placed on the company itself."],
 ["Chapter 11","U.S. bankruptcy that lets a company keep operating while it restructures its debts."]
]);
