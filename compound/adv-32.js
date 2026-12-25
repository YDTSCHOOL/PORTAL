/* Week 32: Markets and trading */
advWeek(32, "Markets and trading", "How trades actually happen, short selling, squeezes, options and futures", [
{title:"How a trade really happens", desc:"Exchanges, market makers, the bid-ask spread and order types",
 steps:[
  ["Exchanges", `<p>When you press "buy" in a brokerage app, your order goes somewhere to be matched with a seller. The best-known places are <b>exchanges</b> like the New York Stock Exchange and Nasdaq. But many orders from individual investors are filled by large trading firms called <b>wholesalers</b> or <b>market makers</b>, and some trading happens in private venues called dark pools.</p><p>Every trade needs two sides. When you buy 10 shares, someone sold you 10 shares. The price is simply where the last buyer and seller agreed.</p>`,
   "Where an order can go", ["Public exchanges: NYSE, Nasdaq", "Wholesale market makers", "Dark pools for large private trades", "All must give you the best available price"]],
  ["Bid, ask and spread", `<p>At every moment a stock has a <b>bid</b>, the highest price a buyer is offering, and an <b>ask</b>, the lowest price a seller will accept. The gap between them is the <b>spread</b>.</p><p>Market makers earn money by buying at the bid and selling at the ask, collecting the spread thousands of times a day. For large, popular stocks the spread is often a penny. For small, rarely traded stocks it can be much wider, a hidden cost every time you trade.</p>`,
   "A quote", ["Bid: $49.98 (best buyer)", "Ask: $50.02 (best seller)", "Spread: $0.04", "Buy and sell instantly: you lose the spread"]],
  ["Order types", `<p>A <b>market order</b> buys or sells immediately at the best available price. It's fast, but in a fast-moving or thinly traded stock, the price can be worse than you expected. A <b>limit order</b> sets the worst price you'll accept; it may not fill at all.</p><p>A <b>stop order</b> becomes a market order once the price hits a trigger, often used to limit losses. But in a sudden crash, a stop can fill far below its trigger, because it turns into a market order in a falling market.</p>`,
   "Order types", ["Market: fill now at whatever price", "Limit: fill only at my price or better", "Stop: becomes a market order at a trigger", "Stop-limit: becomes a limit order at a trigger"]],
  ["Payment for order flow", `<p>Many "commission-free" apps earn money by sending your orders to wholesalers, who pay the app for the right to fill them. This is <b>payment for order flow</b>. The wholesaler profits from the spread, and often gives you a price slightly better than the public quote.</p><p>Critics argue it creates a conflict of interest and encourages apps to push frequent trading. Supporters argue it made trading free for millions of people. Nothing is ever entirely free: the cost just moves somewhere less visible.</p>`,
   "How 'free' trading is paid for", ["App sends your order to a wholesaler", "Wholesaler pays the app", "Wholesaler earns the spread", "Apps profit more when you trade more"]],
  ["High-frequency trading", `<p>Today, most stock trading is done by computers. <b>High-frequency trading (HFT)</b> firms use algorithms and ultra-fast connections, measured in millionths of a second, to trade huge volumes for tiny profits each. Some firms paid for straight-line cables and microwave towers between Chicago and New Jersey to shave milliseconds off their trades.</p><p>HFT has narrowed spreads, lowering costs for ordinary investors. But on May 6, 2010, during the <b>Flash Crash</b>, the Dow fell nearly 1,000 points in minutes and recovered most of it within the hour, showing how fast automated markets can lurch.</p>`,
   "HFT: pros and cons", ["Pro: tighter spreads, cheaper trading", "Pro: more liquidity most of the time", "Con: liquidity can vanish in a panic", "Con: an arms race for speed"]]
 ],
 dec:[
  ["A rarely traded stock shows a bid of $9.50 and an ask of $10.50. You place a market order to buy. What price will you likely pay?", "About $10.50, the ask", "About $9.50, the bid", "Exactly $10.00", "Whatever price you choose", "Market buy orders fill at the ask; the wide spread is a hidden cost."],
  ["You want to sell a stock but only if you get at least $45. Which order fits?", "A limit order to sell at $45", "A market order placed before the open", "A stop order at $45", "A buy order at $45", "A limit order guarantees the price, though not that it will fill."]
 ],
 kase:["The stop that slipped",[
  ["The protection","Dov owned shares of a company at $80. To protect himself, he placed a stop order at $72: if the price fell that far, his shares would be sold."],
  ["Overnight","After the market closed, the company announced bad news. The next morning, the stock opened at $58. There was never a trade at $72. His stop order became a market order and sold at about $58."],
  ["The lesson","Dov thought the stop guaranteed he'd lose at most $8 a share. He lost $22. He learned that a stop order triggers a sale, but it doesn't guarantee the price. A stop-limit order would guarantee the price but might not sell at all."]
 ],[
  ["What was Dov's stop order supposed to do?","Sell if the price fell to $72","Buy more at $72","Sell at $90","Hold the stock forever","Limit his losses.","Reread 'The protection.'"],
  ["Why did his shares sell at $58 instead of $72?", "The stock opened far below $72, and the stop became a market order", "His broker entered the order at the wrong price by mistake", "His broker had typed in the wrong price by mistake when he entered the order", "Stops always sell at $58", "The price gapped down overnight.", "Reread 'Overnight.'"],
  ["What would a stop-limit order have done differently?", "Guaranteed the price but possibly not sold at all", "Sold right away at $80, before the news came out", "Bought more shares", "Sold all of his shares at $80, just before the news came out", "Price certainty vs. execution certainty.", "Reread 'The lesson.'"],
  ["The bid-ask spread is:", "The gap between the highest buy offer and lowest sell offer", "A small dividend paid to traders who hold overnight", "A small fee that is paid to traders who hold a stock overnight", "The stock's daily high minus its low", "A hidden trading cost.", "Bid vs. ask."],
  ["'Payment for order flow' means:","Wholesalers pay apps to fill customers' orders","Customers pay the exchange directly","The SEC pays brokers","Companies pay shareholders","How 'free' trading is funded.","Who pays the app?"]
 ]],
 dive:["The buttonwood tree",[
  ["Under a tree","On May 17, 1792, twenty-four stockbrokers met under a buttonwood tree outside 68 Wall Street in New York and signed a short agreement to trade only with each other and to charge a fixed commission."],
  ["The first big trades","Much of the early trading was in government bonds issued under Alexander Hamilton's plan and in shares of a few banks. Trading moved indoors to a coffee house and, in 1817, the brokers formally organized the New York Stock & Exchange Board."],
  ["The floor","For two centuries, traders shouted and used hand signals on the exchange floor. Today almost all trading is electronic, and the famous floor is used mainly for a small amount of trading and for television."]
 ],[
  ["Where did the brokers sign their 1792 agreement?", "Under a buttonwood tree on Wall Street", "In the White House with the President", "In a bank vault", "In the vault of a new bank on Wall Street", "The Buttonwood Agreement."],
  ["What did early traders mostly trade?", "Government bonds and a few bank shares", "Tech stocks", "Cryptocurrency trading platforms", "Oil futures", "Hamilton's bonds were key."],
  ["How is most trading done today?","Electronically","By shouting on the floor","By mail","By telegraph","The floor is mostly symbolic now."]
 ]]
},
{title:"Short selling", desc:"Betting a stock will fall, and why the risk has no ceiling",
 steps:[
  ["How a short works", `<p>To <b>short</b> a stock, you borrow shares from your broker (who borrows them from other customers) and sell them right away. Later you buy shares back, hopefully at a lower price, and return them. Your profit is the difference.</p><p>Sell borrowed shares at $100, buy them back at $70, return them: you keep $30 a share. While you're short, you pay a borrowing fee and owe any dividends the stock pays.</p>`,
   "A winning short", ["Borrow 100 shares, sell at $100: receive $10,000", "Stock falls to $70", "Buy back 100 shares for $7,000", "Return shares; profit $3,000 minus fees"]],
  ["Unlimited risk", `<p>When you buy a stock, the most you can lose is what you paid: it can't go below zero. When you short, the most you can <i>gain</i> is 100% (if the stock goes to zero), but your possible loss has no limit, because a stock's price has no ceiling.</p><p>Short at $100, and if the stock rises to $300, you lose $200 a share, twice what you started with. Short sellers must keep collateral in a margin account, and if the stock rises, they face margin calls.</p>`,
   "Long vs. short", ["Long: max loss 100%, gain unlimited", "Short: max gain 100%, loss unlimited", "Short at $100, stock to $300: lose $200/share", "Rising prices bring margin calls"]],
  ["Why people short", `<p>Some shorts are bets that a company is overvalued. Others are <b>hedges</b>: a fund that owns many bank stocks might short a bank index to reduce its overall risk.</p><p>Short sellers also act as detectives. Because they profit when hidden problems come out, they dig into accounts that others accept. Short sellers were among the first to question Enron and, more recently, several companies later found to have committed fraud.</p>`,
   "Reasons to short", ["Betting a stock is overvalued", "Hedging other holdings", "Exposing fraud or weak accounting", "Arbitrage between related securities"]],
  ["Is shorting harmful?", `<p>Critics say short sellers attack companies, spread rumors and make crashes worse. During the 2008 crisis, regulators in several countries temporarily banned shorting bank stocks.</p><p>Defenders, and most economists, argue that shorts make markets more accurate by pushing overpriced stocks toward their real value, and that bans didn't stop the decline. Spreading false rumors to drive a price down is illegal market manipulation, whether you're short or not.</p>`,
   "The debate", ["Critics: shorts pile on in crashes", "Critics: some spread false rumors (illegal)", "Defenders: shorts correct overpricing", "Defenders: they uncover fraud early"]],
  ["Short interest", `<p><b>Short interest</b> is the share of a company's available stock that has been sold short. Most companies have under 5%. When short interest is very high, it means many investors expect a fall, but it also sets up a dangerous situation for them.</p><p>If good news arrives and the price rises, all those shorts may rush to buy back shares at once to limit their losses. That buying pushes the price even higher. You'll study that next lesson: the short squeeze.</p>`,
   "Reading short interest", ["Under 5%: normal", "10–20%: heavy pessimism", "Over 20%: crowded short", "Crowded shorts can trigger squeezes"]]
 ],
 dec:[
  ["An investor shorts a stock at $50. What's the most he can possibly gain per share?", "$50, if the stock goes to zero", "Unlimited, if the stock keeps falling", "$100", "$25", "A stock can't fall below zero, so the short's gain is capped at the sale price."],
  ["A fund owns many airline stocks and shorts an airline index. Its main purpose is probably to:", "Hedge, reducing its overall airline risk", "Bet that its own stocks will rise", "Bet that the prices of the airline stocks it owns will rise", "Increase its risk on purpose", "The short offsets part of the risk of its holdings."]
 ],
 kase:["The skeptic",[
  ["The story","A fast-growing company claimed huge sales in overseas markets. Its stock tripled in a year. A small research firm noticed that its reported number of stores didn't match photos of the actual locations, and its shipping records were far too small for its claimed sales."],
  ["The short","The research firm shorted the stock and published a long report with its evidence. The company called the report lies and the stock briefly rose. The short sellers faced margin calls and public attacks."],
  ["The result","Months later, the company admitted that a large share of its sales had been invented. The stock fell over 80%. Investors who had read the short report early were spared. Regulators later charged executives with fraud."]
 ],[
  ["What did the research firm notice?", "Store counts and shipping records didn't match the claimed sales", "The company was holding far more cash than it had ever reported to investors", "The stock paid no dividend", "The company was holding much more cash than it reported", "Evidence didn't fit the story.", "Reread 'The story.'"],
  ["Why was the short painful at first?", "The stock rose briefly, bringing margin calls", "Shorting that stock was temporarily banned by regulators", "The firm lost its report", "The company paid them to stop", "Being early is costly when you're short.", "Reread 'The short.'"],
  ["What role did the short sellers play here?", "They exposed a fraud before most investors knew", "They spread false rumors to cause the stock to fall", "They hid the evidence", "They helped inflate the stock", "Shorts as detectives.", "Reread 'The result.'"],
  ["The maximum possible loss on a short sale is:","Unlimited","The amount received from the sale","Zero","50% of the price","Prices have no ceiling.","Long vs. short risk."],
  ["Short interest measures:","The share of available stock sold short","The interest rate on a loan","The interest rate that a short seller pays","How long a stock has been listed","How crowded the bet against it is.","What does high short interest mean?"]
 ]],
 dive:["The Volkswagen squeeze",[
  ["A crowded short","In 2008, many hedge funds were short Volkswagen, expecting carmakers to suffer in the recession. Few shares were available to trade, because a state government and the carmaker Porsche held large stakes."],
  ["The surprise","On October 26, 2008, Porsche revealed it controlled about 74% of Volkswagen's shares through stock and options. With the state's 20%, almost no shares were left for short sellers to buy back."],
  ["For a moment, the biggest","Short sellers rushed to buy. Over two days, Volkswagen's stock rose about fivefold, and for a short time it was the most valuable company in the world. Hedge funds reportedly lost billions."]
 ],[
  ["Why were hedge funds short Volkswagen?", "They expected carmakers to suffer in the recession", "Volkswagen was hiding losses from investors", "They thought that Volkswagen had been hiding its losses", "Volkswagen paid no dividends", "A recession bet."],
  ["What did Porsche reveal?", "It controlled about 74% of Volkswagen's shares", "It was going bankrupt and selling its shares", "It would stop making cars", "It sold all its shares", "Almost no shares were left to buy."],
  ["What briefly happened to Volkswagen's value?", "It became the most valuable company in the world", "It fell to zero after the shorts gave up", "It was delisted", "Its price fell to nothing after all the shorts gave up", "A historic squeeze."]
 ]]
},
{title:"Short squeezes and GameStop", desc:"How an online crowd took on Wall Street, and what really happened",
 steps:[
  ["The setup", `<p>By late 2020, GameStop, the video game retailer, was struggling as games moved to downloads. Hedge funds had shorted it heavily: short interest topped 100% of the shares available to trade, because some shares had been borrowed and lent more than once.</p><p>On the Reddit forum r/wallstreetbets, investors including Keith Gill, who posted as "Roaring Kitty," argued the stock was undervalued and that the crowded short could be squeezed.</p>`,
   "GameStop, late 2020", ["Struggling retailer, shift to digital games", "Short interest above 100% of the float", "A new board member and strategy", "Online investors began buying"]],
  ["The squeeze", `<p>In January 2021, buying from millions of small investors, many using call options, pushed the price up. Shorts facing huge losses had to buy shares to close their positions, which drove the price higher still. Option dealers who sold calls also bought shares to hedge, adding fuel.</p><p>GameStop went from about $17 at the start of January to an intraday high of about $483 on January 28. Hedge fund Melvin Capital, one of the biggest shorts, lost over half its value that month and needed a rescue investment.</p>`,
   () => lineChart([{label:"GameStop (pre-split $)", color:"var(--bad)", vals:[17,19,31,35,65,76,148,347,325,90,53,40]}], ["Jan 4","","Jan 13","","Jan 22","","Jan 26","Jan 27","Jan 29","Feb 2","Feb 4","Feb 19"], v=>"$"+Math.round(v))],
  ["The trading halt", `<p>On January 28, Robinhood and other apps restricted buying of GameStop. Users were furious, believing the apps were protecting hedge funds. The real reason was more technical: trades take time to settle, and the clearinghouse that guarantees them demanded billions of dollars of extra collateral overnight because of the wild volatility. Robinhood had to raise over $3 billion in days.</p><p>Congress held hearings. The settlement period for U.S. stock trades has since been shortened from two days to one, partly in response.</p>`,
   "Why buying was restricted", ["Trades take time to settle", "Clearinghouses require collateral against risk", "Volatility made collateral demands explode", "Apps lacked the cash, so they limited buying"]],
  ["Winners and losers", `<p>Some early buyers made fortunes. Keith Gill's position grew to tens of millions of dollars. Many who bought near the top at $300 to $400 lost most of their money as the price fell back below $50 within weeks.</p><p>The short sellers lost billions, but so did many latecomers. In a squeeze, the timing of entry matters enormously, and most people who hear about it on the news arrive late.</p>`,
   "Who gained and lost", ["Early buyers: huge gains", "Short sellers: billions in losses", "Late buyers at the peak: large losses", "Market makers and some funds: profited from volume"]],
  ["What it taught", `<p>The GameStop episode showed that crowds of small investors, organized online, can move markets, and that crowded shorts are dangerous. It also showed the hidden plumbing of markets: clearinghouses, settlement and collateral.</p><p>And it reminded everyone of an old lesson: a price driven by a squeeze isn't a judgment about a company's value. When the squeeze ends, prices tend to return to what the business can support.</p>`,
   "Lessons of January 2021", ["Crowded shorts can be squeezed", "Online crowds can move prices", "Market plumbing matters: settlement and collateral", "Squeeze prices don't reflect business value"]]
 ],
 dec:[
  ["A stock with very high short interest reports surprisingly good news. What's the risk for the short sellers?", "A squeeze, as shorts rush to buy back and push the price higher", "Nothing, because good news doesn't affect short sellers", "They automatically profit", "Nothing at all, because good news has no effect on people who are short", "Forced buying by shorts can drive prices sharply up."],
  ["Why did trading apps restrict GameStop buying in January 2021, according to their explanation?", "Clearinghouses demanded much more collateral because of extreme volatility", "The SEC banned trading in GameStop shares for a day", "GameStop's managers asked the apps to stop new buying", "GameStop's own managers asked the apps to stop people from buying any more shares", "Settlement rules require collateral, and the requirements soared."]
 ],
 kase:["Late to the squeeze",[
  ["The news","On January 27, 2021, Natan's older cousin saw GameStop all over the news. It had jumped from about $40 to over $300 in a week. Friends were posting screenshots of huge gains."],
  ["The buy","He used $3,000 of savings to buy at about $340, convinced it would reach $1,000 because the shorts were 'trapped.' He hadn't looked at GameStop's revenue or debts."],
  ["The fall","The next day, apps restricted buying. Within two weeks, the stock was near $50. His $3,000 was worth about $450. He realized he had bought the news, not the business, and arrived after the people who'd done the research had already made their money."]
 ],[
  ["What made the cousin want to buy?", "News coverage and friends' screenshots of gains", "GameStop's steadily improving profits and sales", "Advice from a financial planner", "A dividend announcement", "Fear of missing out.", "Reread 'The news.'"],
  ["What hadn't he checked before buying?","GameStop's revenue and debts","The stock's price","His savings balance","The app's color scheme","He skipped the homework.","Reread 'The buy.'"],
  ["What was his key lesson?", "He bought the news late, not the business", "Squeezes always keep going once the news covers them", "Stocks only rise", "Apps are always right", "Timing and research matter.", "Reread 'The fall.'"],
  ["In a short squeeze, short sellers:", "Rush to buy back shares, pushing the price higher", "Sell even more shares to push the price back down", "Receive dividends", "Are paid by the exchange", "Covering creates buying pressure.", "What do trapped shorts do?"],
  ["After a squeeze ends, prices tend to:", "Fall back toward what the business can support", "Stay near the peak because short sellers are gone", "Double again", "Become fixed by law", "Squeeze prices aren't value.", "What happened to GameStop?"]
 ]],
 dive:["The Northern Pacific corner",[
  ["A railroad fight","In May 1901, two groups of financiers, one led by J.P. Morgan and the other by E.H. Harriman, both tried to buy control of the Northern Pacific Railway at the same time."],
  ["Shorts trapped","Between them they bought up nearly all the shares. Traders who had shorted the stock, thinking it was overpriced, couldn't find shares to buy back. The price shot from about $110 to $1,000 in two days."],
  ["The panic","To raise cash to cover their shorts, traders sold everything else, and the rest of the market crashed on May 9, 1901. The two sides finally agreed to let shorts settle at $150 a share, ending the panic."]
 ],[
  ["Why did Northern Pacific's price soar in 1901?", "Two groups both tried to buy control of it", "It discovered gold along its railroad tracks", "It paid a huge dividend", "The government bought it", "A battle for control."],
  ["How high did the price go?","About $1,000","About $150","About $50","About $10,000","Up from about $110."],
  ["How did the panic end?", "The buyers let shorts settle at $150 a share", "The exchange closed for a year to sort it out", "The railroad went bankrupt", "Shorts were jailed", "A negotiated settlement."]
 ]]
},
{title:"Options: calls and puts", desc:"The right, but not the obligation, to buy or sell",
 steps:[
  ["What an option is", `<p>An <b>option</b> is a contract that gives its buyer the right, but not the obligation, to buy or sell something at a set price, called the <b>strike price</b>, until a set date, the <b>expiration</b>. The buyer pays a price for this right, called the <b>premium</b>.</p><p>A <b>call</b> gives the right to buy. A <b>put</b> gives the right to sell. In the U.S., one stock option contract usually covers 100 shares.</p>`,
   "Option vocabulary", ["Call: right to buy at the strike", "Put: right to sell at the strike", "Premium: what the buyer pays", "Expiration: the deadline"]],
  ["Calls in action", `<p>A stock trades at $100. You buy a call with a $110 strike, expiring in three months, for a $3 premium. If the stock rises to $130, you can buy at $110 and the call is worth $20, a profit of $17 on your $3, nearly 570%.</p><p>If the stock stays below $110, the call expires worthless and you lose the $3. Calls offer huge <b>leverage</b>: big percentage gains, but most short-dated calls on stocks that don't move much expire worthless.</p>`,
   "A $110 call bought for $3", ["Stock at $130 at expiration: worth $20, profit $17", "Stock at $113: worth $3, break even", "Stock at $110 or below: worthless, lose $3", "Break-even = strike + premium = $113"]],
  ["Puts as insurance", `<p>A put gains value as the stock falls. If you own a stock at $100, you can buy a $90 put. If the stock crashes to $60, you can still sell at $90. Your loss is limited to $10 a share plus the premium.</p><p>That's why puts are often described as <b>insurance</b>. Like insurance, they cost money every time, and most of the time you won't need them. Large investors buy puts on stock indexes to protect their portfolios from crashes.</p>`,
   "Protecting a $100 stock with a $90 put ($2)", ["Stock falls to $60: sell at $90 via the put", "Loss: $10 + $2 premium = $12 per share", "Without the put: $40 loss per share", "If stock rises: lose only the $2 premium"]],
  ["The other side", `<p>Every option buyer has a seller, called the <b>writer</b>. The call writer collects the premium and must sell shares at the strike if asked. If the stock soars, an uncovered call writer can face enormous losses. The writer of a put must buy shares at the strike, even if the company has collapsed.</p><p>Option sellers are like insurance companies: they collect small premiums most of the time and occasionally pay out big. If they've sold too much protection, a crash can wipe them out.</p>`,
   "Buyer vs. writer", ["Call buyer: pays premium, wants a rise", "Call writer: collects premium, risks a big rise", "Put buyer: pays premium, protected from a fall", "Put writer: collects premium, must buy if it falls"]],
  ["What makes an option expensive", `<p>An option's premium depends mainly on how far the strike is from the current price, how much time is left, and how much the stock tends to swing, its <b>volatility</b>. More time and more volatility both make options more valuable, because there's a bigger chance of a large move.</p><p>In 1973, economists Fischer Black and Myron Scholes published a formula for pricing options. Robert Merton extended it. The <b>Black-Scholes model</b> transformed finance, and Scholes and Merton won the Nobel Prize in 1997 (Black had died in 1995).</p>`,
   "Options cost more when", ["The strike is closer to (or past) the current price", "There's more time until expiration", "The stock is more volatile", "Interest rates are higher (for calls)"]]
 ],
 dec:[
  ["You own 100 shares at $50 and fear a crash before earnings, but don't want to sell. Which option protects you?", "Buying a put", "Buying a call", "Selling a put", "Nothing; options can't protect stock", "A put lets you sell at the strike even if the price collapses."],
  ["A buyer pays for a call option. At expiration, the stock is only a little above the strike price. Why might he still have lost money?", "The small gain may be less than what he paid for the option", "Calls always lose money", "He has to buy the shares at the market price, not the strike price", "Options can only be sold at a loss", "An option only makes a profit if the stock moves enough to cover its cost, called the premium."]
 ],
 kase:["The option that expired",[
  ["The tip","Eli's older brother heard that a tech company would announce strong results. Shares were $200. He bought ten call contracts with a $220 strike expiring in two weeks, for $4 each, spending $4,000 for the right to buy 1,000 shares."],
  ["The results","The company did report strong results. The stock rose to $214. But his calls had a $220 strike, so on expiration day they were worth nothing. He lost all $4,000, even though he was right about the news."],
  ["The math he missed","His break-even was $224: the strike plus the premium. The stock needed to rise 12% in two weeks just for him to break even. Options buyers need to be right about the direction, the size of the move and the timing, all at once."]
 ],[
  ["What did the brother buy?", "Call options with a $220 strike", "1,000 shares of the stock at $200 each", "Put options", "Bonds", "The right to buy at $220.", "Reread 'The tip.'"],
  ["Why did he lose everything even though the news was good?", "The stock didn't rise above the $220 strike", "The company lied about its quarterly results", "The options were fake", "The broker made an error", "Right direction, not enough size.", "Reread 'The results.'"],
  ["What was his break-even price?","$224","$200","$214","$220","Strike plus premium.","Reread 'The math he missed.'"],
  ["A put option gives the buyer the right to:","Sell at the strike price","Buy at the strike price","Receive dividends","Vote at shareholder meetings","Put = sell.","Call vs. put."],
  ["Higher volatility generally makes options:", "More expensive", "Cheaper, because buyers worry about big swings", "Worthless", "Illegal", "Bigger possible moves raise their value.", "What drives premiums?"]
 ]],
 dive:["Thales and the olive presses",[
  ["A philosopher's challenge","The ancient Greek philosopher Thales of Miletus, around 600 B.C., was mocked for being poor. If philosophy was so useful, people asked, why wasn't he rich?"],
  ["Reserving the presses","According to Aristotle, Thales studied the stars and predicted a large olive harvest. In winter, when no one wanted them, he paid small deposits for the right to use all the olive presses in his area at harvest time."],
  ["The payoff","When the huge harvest came, everyone needed presses, and Thales rented them out at high prices, making a fortune. Aristotle told the story to show philosophers could be rich if they wanted to. It's often called the first recorded option."]
 ],[
  ["Who told the story of Thales and the olive presses?","Aristotle","Plato","Homer","Socrates","It's in Aristotle's Politics."],
  ["What did Thales pay for in winter?", "The right to use olive presses at harvest", "The olives themselves, before they were grown", "Land for farming", "A ship", "A small deposit for a future right."],
  ["Why is this called an early option?", "He paid a small fee for a right, not an obligation, to use the presses", "He bought stock in the companies that owned presses", "He bought shares in all of the companies that owned the olive presses", "He sold olives short", "A premium for a future right."]
 ]]
},
{title:"Futures and hedging", desc:"Locking in prices, and how farmers and airlines manage risk",
 steps:[
  ["Forwards and futures", `<p>A <b>forward contract</b> is an agreement today to buy or sell something at a set price on a future date. A wheat farmer and a bakery might agree in March on a price for wheat to be delivered in August. Both lock in certainty.</p><p>A <b>futures contract</b> is a standardized forward traded on an exchange, like the Chicago Mercantile Exchange. Each contract has a fixed size (for example, 5,000 bushels of wheat) and date, so traders can buy and sell them easily.</p>`,
   "Forward vs. futures", ["Forward: private, custom deal", "Futures: standardized, traded on an exchange", "Both: lock in a price today for later", "Futures exist for grain, oil, metals, currencies, stock indexes"]],
  ["Hedging", `<p>A <b>hedger</b> uses futures to reduce risk. A farmer who will harvest corn in the fall can sell corn futures in spring. If corn prices fall, his crop is worth less, but his futures position gains, offsetting the loss. If prices rise, the reverse happens.</p><p>Either way, he has locked in a price. He gives up the chance of a windfall in exchange for not being ruined by a collapse. That trade-off is what makes long-term planning possible for farmers.</p>`,
   "A farmer's hedge (100,000 bushels)", ["Spring: sells futures at $4.50", "Fall price drops to $3.50: crop worth $100,000 less", "Futures gain about $100,000", "Net: he effectively got about $4.50"]],
  ["Speculators", `<p>Who takes the other side of the farmer's trade? Often a <b>speculator</b>, a trader with no corn to grow or buy, betting on where prices will go. Speculators get blamed when prices swing, but they provide the liquidity that lets hedgers find a partner quickly.</p><p>Futures are highly leveraged. A trader posts only a small <b>margin</b> deposit, often 5% to 10% of the contract's value. Gains and losses are settled every day, called <b>mark-to-market</b>. A bad week can wipe out a speculator's deposit and more.</p>`,
   "Daily mark-to-market", ["Futures gains and losses settle each day", "Margin deposit: often 5–10% of contract value", "Losses below maintenance margin: margin call", "Small price moves = big percentage gains or losses"]],
  ["Airlines and fuel", `<p>Fuel is one of an airline's biggest costs. Some airlines hedge by buying oil futures or options, locking in fuel costs for a year or more. Southwest Airlines famously hedged heavily before oil prices soared in the mid-2000s and saved billions of dollars while competitors suffered.</p><p>Hedging cuts both ways. When oil prices crashed in 2014–2015, airlines that had locked in high prices paid more than competitors who hadn't hedged. A hedge isn't a bet to win; it's a decision to give up some upside for certainty.</p>`,
   "Hedging outcomes", ["Hedged, prices rise: big savings", "Hedged, prices fall: paid more than rivals", "Unhedged: fully exposed both ways", "Goal of a hedge: predictability, not profit"]],
  ["Negative oil", `<p>On April 20, 2020, the price of the May oil futures contract fell to about <b>negative $37 a barrel</b>, for the first time in history. With the pandemic shutting down travel, there was nowhere left to store oil. Traders holding contracts that required them to take physical delivery paid others to take the oil away.</p><p>Most speculators never intend to receive physical barrels, so they sell their contracts before expiration. When everyone tried to sell at once and storage was full, the price fell below zero. It shows that futures are tied to real, physical goods, with real limits.</p>`,
   "April 20, 2020", ["Demand collapsed in the pandemic", "Storage tanks nearly full", "May contract holders had to take delivery", "Price fell to about −$37 per barrel"]]
 ],
 dec:[
  ["A cereal company worries wheat prices will rise before it buys next year's supply. Which hedge fits?", "Buy wheat futures to lock in today's price", "Sell wheat futures to lock in today's price", "Short its own stock", "Buy put options on wheat", "Buying futures protects a buyer against rising prices."],
  ["An airline hedged fuel at high prices, and then oil prices crashed. What happened?", "It paid more for fuel than unhedged competitors", "Its hedge became worthless, but the airline lost nothing", "Its hedge became worthless with no effect", "It could cancel the contracts for free", "Hedging trades away the benefit of favorable moves."]
 ],
 kase:["The farmer's choice",[
  ["Spring","Yosef's grandfather grew soybeans. In April, futures for November delivery were $12 a bushel, a price that would give him a good profit. He sold futures on about two-thirds of his expected crop."],
  ["The neighbor","His neighbor didn't hedge, saying he'd wait for higher prices. Over the summer, a record harvest worldwide pushed soybean prices down to $9.50."],
  ["Harvest","Yosef's grandfather's futures gains made up for most of the lower price on two-thirds of his crop. His neighbor sold at $9.50 and barely covered costs. His grandfather explained that he wasn't trying to outguess the market; he was making sure one bad year couldn't cost him the farm."]
 ],[
  ["What did the grandfather do in April?", "Sold futures on about two-thirds of his crop", "Bought more land", "Sold his whole farm", "Bought soybean futures for November delivery", "He locked in $12 on most of his crop.", "Reread 'Spring.'"],
  ["Why did soybean prices fall?","A record worldwide harvest","A drought","New tariffs","The Fed raised rates","More supply, lower price.","Reread 'The neighbor.'"],
  ["What was the grandfather's goal in hedging?", "Making sure one bad year couldn't ruin him", "Beating the market and his neighbors every year", "Avoiding taxes", "Helping his neighbor", "Predictability over profit.", "Reread 'Harvest.'"],
  ["A futures contract is:", "A standardized agreement to buy or sell at a set price on a future date, traded on an exchange", "A share of a company that grows or ships commodities", "An insurance policy that pays when crop prices fall", "An insurance policy that pays farmers money whenever the price of their crop falls during the year", "Standardized forwards.", "Forward vs. futures."],
  ["In April 2020, an oil futures contract briefly traded at:", "About negative $37 a barrel", "About $370 a barrel because storage ran short", "Exactly $0", "About $100 a barrel", "Storage was full.", "What happened to oil?"]
 ]],
 dive:["The Dojima rice market",[
  ["Rice as money","In 17th- and 18th-century Japan, samurai were paid in rice, and landlords collected rents in rice. Rice was the center of the economy in Osaka."],
  ["Trading future rice","Merchants at the Dojima Rice Exchange in Osaka began trading receipts for rice not yet delivered. In 1730, the government officially recognized the exchange, which is often called the world's first organized futures market."],
  ["Candlesticks","A rice trader named Munehisa Homma is said to have studied price patterns and traders' emotions there. The 'candlestick' charts that traders around the world still use are traditionally traced to that market."]
 ],[
  ["Why was rice so important in old Japan?", "Samurai were paid in it and rents were collected in it", "It was the only food grown in Japan", "It was the only food that could be grown anywhere in Japan", "It was exported to Europe for silver and gold", "Rice worked like money."],
  ["When was the Dojima exchange officially recognized?","1730","1929","1066","1990","Often called the first organized futures market."],
  ["What trading tool is traced to that market?","Candlestick charts","Credit cards","Stock tickers","Index funds","Still used by traders today."]
 ]]
}
], [
 ["Bid-ask spread","The gap between the highest price buyers offer and the lowest price sellers accept."],
 ["Limit order","An order to buy or sell only at a specific price or better."],
 ["Short selling","Selling borrowed shares, hoping to buy them back later at a lower price."],
 ["Short interest","The share of a company's available stock that has been sold short."],
 ["Short squeeze","A rapid price rise as short sellers rush to buy back shares."],
 ["Call option","The right, but not the obligation, to buy at a set strike price before expiration."],
 ["Put option","The right, but not the obligation, to sell at a set strike price before expiration."],
 ["Futures contract","A standardized, exchange-traded agreement to buy or sell something at a set price on a future date."],
 ["Hedging","Taking a position to reduce the risk of another position."]
]);
