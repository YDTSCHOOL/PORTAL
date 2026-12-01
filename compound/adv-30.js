/* Week 30: Bubbles, crashes and crises */
advWeek(30, "Bubbles, crashes and crises", "Four centuries of financial manias, and the 2008 crisis that nearly broke the world's banks", [
{title:"The first bubbles", desc:"Tulips, the South Sea Company and the pattern every bubble follows",
 steps:[
  ["What a bubble is", `<p>A <b>bubble</b> happens when an asset's price rises far above any reasonable estimate of its value, driven mainly by the expectation that someone else will pay even more later. Buyers stop asking "what is this worth?" and start asking "how much will it go up?"</p><p>Bubbles are easy to see afterward and very hard to see from inside. While prices are rising, the people buying look smart, and the skeptics look foolish, sometimes for years.</p>`,
   "Signs of a bubble", ["Prices rise much faster than earnings or rents", "'This time is different' stories explain why", "New, inexperienced buyers flood in", "Heavy borrowing to buy more"]],
  ["Tulip mania", `<p>In the 1630s, the Dutch Republic was the richest place in Europe. Rare tulip bulbs with streaked, flame-like petals became status symbols. Prices rose, and traders began buying and selling contracts for bulbs still in the ground, months before they bloomed.</p><p>At the peak in early 1637, a single rare bulb reportedly sold for more than a skilled craftsman earned in ten years. In February 1637, buyers suddenly stopped showing up at an auction in Haarlem, and prices collapsed within days. Modern historians think the damage to the wider economy was smaller than legend says, but the story became the classic warning.</p>`,
   "Tulip mania, 1634–1637", ["Rare bulbs became status symbols", "Traders sold contracts on bulbs not yet bloomed", "Peak: one bulb ≈ ten years of a craftsman's pay", "February 1637: buyers vanished, prices crashed"]],
  ["The South Sea Bubble", `<p>In 1720, Britain's South Sea Company offered to take over much of the government's debt in exchange for its own shares and a monopoly on trade with South America, trade that barely existed. Its stock rose from about £128 in January to about £1,000 by summer.</p><p>Dozens of copycat companies sprang up, including, famously, one "for carrying on an undertaking of great advantage, but nobody to know what it is." By December, South Sea shares were back near £125. Isaac Newton lost a fortune and supposedly said he could calculate the motions of the heavens, but not the madness of people.</p>`,
   () => lineChart([{label:"South Sea shares", color:"var(--bad)", vals:[128,175,330,550,890,1000,800,380,200,125]}], ["Jan","Feb","Mar","May","Jun","Jul","Aug","Sep","Oct","Dec"], v=>"£"+Math.round(v))],
  ["The five stages", `<p>The economist Charles Kindleberger, building on Hyman Minsky's ideas, described the life of a bubble in stages. A <b>displacement</b>: a real new opportunity, like a new technology. A <b>boom</b>: prices rise and credit expands. <b>Euphoria</b>: caution disappears and everyone wants in. <b>Distress</b>: insiders start selling quietly. <b>Panic</b>: everyone rushes for the exit at once.</p><p>Nearly every bubble, from tulips to dot-com stocks to houses, fits this shape. Recognizing the euphoria stage in real time is the hard part.</p>`,
   "Kindleberger's stages", ["1. Displacement: a real new opportunity", "2. Boom: rising prices, easy credit", "3. Euphoria: 'prices only go up'", "4. Distress: smart money exits", "5. Panic: everyone sells at once"]],
  ["Why smart people join in", `<p>Bubbles aren't just about foolish people. A professional investor who sits out a bubble can lose clients for years while competitors post huge gains. A banker who refuses risky loans watches rivals take his business. This pressure to keep up is one reason bubbles grow so large.</p><p>In 2007, the head of Citigroup famously said that "as long as the music is playing, you've got to get up and dance." A few months later, the music stopped, and Citigroup needed a government rescue.</p>`,
   "Why it's hard to sit out", ["Clients leave a manager who lags for years", "Competitors win business by taking more risk", "Timing the top is nearly impossible", "Being early can look exactly like being wrong"]]
 ],
 dec:[
  ["A new kind of digital collectible jumps 1,000% in a year. Most buyers say they're buying because 'it will be worth way more next year.' This most resembles:", "The euphoria stage of a bubble", "A displacement with no speculation", "Purchasing power parity", "A normal dividend-paying investment", "When buyers focus only on resale price, not value, that's the bubble mindset."],
  ["Why do professional investors sometimes buy into assets they suspect are overpriced?", "Sitting out can mean lagging rivals and losing clients for years", "They are required to by law once they manage enough money", "Bubbles never collapse", "They earn a guaranteed government return", "Career pressure pushes professionals to keep dancing."]
 ],
 kase:["The trading-card spike",[
  ["The rush","In 2020 and 2021, Avi watched prices of rare trading cards explode. A card he'd seen sell for $300 in 2019 was selling for $3,000. Videos of collectors opening packs got millions of views, and people who'd never collected before started buying."],
  ["Borrowing to buy","His cousin took a $5,000 loan to buy sealed boxes, planning to sell them in a year. Everyone online said prices would keep climbing because collectors were 'just discovering' the hobby."],
  ["The drop","By late 2022, many of those cards had fallen 50% to 70% from their peak. New buyers had stopped coming. His cousin sold at a loss and still owed the loan. Avi noticed the story followed the same stages as tulip mania almost exactly."]
 ],[
  ["What sign of a bubble did Avi notice first?", "Prices rising tenfold as new buyers rushed in", "Card companies stopped printing new cards entirely", "Stores closing", "Prices falling steadily", "Rapid prices and new buyers mark a boom.", "Reread 'The rush.'"],
  ["Why was the cousin's plan especially risky?","He borrowed money to buy","He bought only one card","He planned to keep the cards forever","He bought from a store","Borrowing magnifies losses when prices fall.","Reread 'Borrowing to buy.'"],
  ["What caused prices to fall?","New buyers stopped coming","The government banned cards","The cards became counterfeit","Collectors all retired","A bubble needs ever more buyers.","Reread 'The drop.'"],
  ["In the five stages of a bubble, the stage where caution disappears is:","Euphoria","Displacement","Distress","Panic","Everyone wants in.","Which stage sounds like 'prices only go up'?"],
  ["The South Sea Company's stock in 1720:","Rose about eightfold and then crashed back","Rose slowly for 50 years","Never traded publicly","Paid huge dividends from real trade","£128 to about £1,000 to about £125.","What happened that year?"]
 ]],
 dive:["Isaac Newton's loss",[
  ["The early profit","Isaac Newton, the greatest scientist of his age, owned South Sea shares early in 1720 and sold them for a solid profit in the spring."],
  ["Buying back in","But the price kept climbing, and as his friends got rich, Newton bought back in, with much more money and near the top."],
  ["The crash","When the bubble burst, Newton reportedly lost around £20,000, a fortune worth millions of dollars today. It was said he could never again bear to hear the company's name. The genius who explained gravity couldn't resist the crowd."]
 ],[
  ["What did Newton do early in 1720?","Sold his shares for a profit","Founded the South Sea Company","Warned Parliament about the bubble","Refused to invest at all","He was out early and ahead."],
  ["Why did he lose money in the end?","He bought back in near the top","He never sold anything","The government seized his shares","He invested in tulips","Watching others get rich pulled him back in."],
  ["About how much did Newton reportedly lose?","Around £20,000","Around £20","Nothing","Around £2 million in 1720 money","A fortune at the time."]
 ]]
},
{title:"1929 and the Great Depression", desc:"The crash, the bank runs and the reforms that still protect you",
 steps:[
  ["The Roaring Twenties", `<p>The 1920s brought cars, radios, electricity and a booming stock market. The Dow Jones Industrial Average rose from about 63 in 1921 to 381 in September 1929, a sixfold gain.</p><p>Much of the buying was on <b>margin</b>: investors put down as little as 10% and borrowed the rest from their brokers. A 10% rise doubled their money. But a 10% drop wiped them out, and brokers would then demand more cash, a <b>margin call</b>, or sell the stock.</p>`,
   "Buying on 10% margin", ["Put down $1,000, borrow $9,000: own $10,000 of stock", "Stock rises 10% to $11,000: your $1,000 became $2,000", "Stock falls 10% to $9,000: your $1,000 is gone", "Further drop: you owe the broker more than you have"]],
  ["Black Thursday, Black Tuesday", `<p>On October 24, 1929, Black Thursday, the market plunged as margin calls forced selling. Bankers briefly steadied it. On Monday and Tuesday, October 28 and 29, it fell about 23% in two days. The selling fed on itself: falling prices triggered margin calls, which forced more selling.</p><p>The crash was only the beginning. The Dow kept sliding for almost three years, bottoming at 41 in July 1932, down 89% from its peak. It didn't regain its 1929 high until 1954.</p>`,
   () => lineChart([{label:"Dow Jones", color:"var(--bad)", vals:[381,230,294,240,160,100,73,41,60,100]}], ["Sep 29","Nov 29","Apr 30","Dec 30","Jun 31","Dec 31","Mar 32","Jul 32","Dec 32","1933"], v=>Math.round(v))],
  ["The banking collapse", `<p>The stock crash hurt, but the bank failures turned a recession into the Great Depression. With no deposit insurance, rumors sent depositors running. From 1930 to 1933, about 9,000 U.S. banks failed, and depositors lost their savings.</p><p>Each failure destroyed money. Because of fractional reserve banking (week 26), when banks failed and survivors hoarded cash, the money supply shrank by about a third. The Fed, focused on defending the gold standard, largely stood by. Prices fell about 25% and unemployment reached about 25%.</p>`,
   "The Depression in numbers", ["About 9,000 bank failures, 1930–33", "Money supply down about one-third", "Unemployment peaked near 25%", "Real GDP fell about 25%"]],
  ["The reforms", `<p>In 1933, President Franklin Roosevelt declared a national bank holiday to stop the runs. Congress then passed reforms that still shape your financial life.</p><p>The <b>FDIC</b> insured deposits. The <b>Glass-Steagall Act</b> separated ordinary banking from riskier investment banking (largely repealed in 1999). The <b>Securities and Exchange Commission (SEC)</b>, created in 1934, required companies to publish honest financial reports and policed stock fraud. The Fed gained limits on margin lending.</p>`,
   "1930s reforms still in place", ["FDIC deposit insurance (1933)", "SEC and required financial disclosure (1934)", "Fed limits on margin borrowing", "Glass-Steagall bank separation (mostly repealed 1999)"]],
  ["What we learned", `<p>In a landmark 1963 history, the economist Milton Friedman and a co-author argued that the Fed turned an ordinary downturn into a catastrophe by letting the money supply collapse. Ben Bernanke, who studied the Depression for his whole career, apologized for the Fed on Friedman's 90th birthday in 2002: "You're right, we did it. We're very sorry. But thanks to you, we won't do it again."</p><p>Six years later, as Fed chairman in 2008, Bernanke flooded the system with money and backed banks. Whatever the costs of that response, the money supply did not collapse the way it had in 1930.</p>`,
   "Lessons from the Depression", ["Don't let the banking system collapse", "Don't let the money supply shrink", "Deposit insurance stops runs", "Act fast and big in a panic"]]
 ],
 dec:[
  ["An investor buys $10,000 of stock with $2,000 of his own money and $8,000 borrowed. The stock falls 20%. What happens to his own money?", "It's wiped out: the stock is worth $8,000, exactly what he owes", "He loses 20% of his own money, or $400", "He loses nothing until he sells", "He gains, because the borrowed money absorbs the loss first", "A 20% drop on 5-to-1 leverage erases his entire stake."],
  ["Why did bank failures in the 1930s shrink the money supply?", "Deposits that were lent out vanished, and survivors hoarded cash instead of lending", "The government burned old paper money to limit inflation", "Gold was shipped overseas by banks", "Interest rates were raised to 50% to stop people withdrawing", "Fractional reserve money creation ran in reverse."]
 ],
 kase:["Great-grandfather's lesson",[
  ["1928","Shmuel's great-great-grandfather was a tailor in New York. In 1928 a neighbor bragged about stock profits, so he put his savings into stocks on margin, borrowing three dollars for every dollar of his own."],
  ["1929","When the market crashed, his broker sent a margin call. He didn't have the cash, so the broker sold his shares at the bottom. His savings were gone. Worse, his bank failed in 1931, taking the small emergency account he'd kept."],
  ["The family rule","The family story passed down was simple: never borrow to buy stocks, and keep your savings where they're protected. Shmuel realized both lessons now have names: avoid margin leverage, and keep emergency money in FDIC-insured accounts, a protection his ancestor never had."]
 ],[
  ["How did the ancestor buy his stocks?", "On margin, borrowing three dollars for every one of his", "With cash he saved", "Through a government bond fund his bank sold him", "He inherited them", "Heavy leverage.", "Reread '1928.'"],
  ["Why were his shares sold at the bottom?","He couldn't meet the margin call","He decided to sell","The company went bankrupt","The government took them","Brokers sell when margin calls go unmet.","Reread '1929.'"],
  ["What protection did he lack that savers have today?","FDIC deposit insurance","Credit cards","Online banking","A Social Security number","His bank failure took his savings.","Reread 'The family rule.'"],
  ["The Dow's loss from its 1929 peak to its 1932 bottom was about:","89%","25%","10%","50%","381 down to 41.","How deep was the fall?"],
  ["The SEC was created to:", "Require honest company reports and police securities fraud", "Insure bank deposits against failures and runs", "Set interest rates", "Collect income taxes", "It's the stock market's regulator.", "What does the SEC do?"]
 ]],
 dive:["The bank holiday",[
  ["A country closed","When Franklin Roosevelt took office on March 4, 1933, banks in most states were closed or restricting withdrawals. Two days later he declared a national 'bank holiday,' closing every bank in the country."],
  ["The fireside chat","On March 12, Roosevelt spoke to the nation by radio in the first of his 'fireside chats.' He explained in plain words how banks worked and promised that only sound banks would reopen."],
  ["The money came back","When banks reopened the next day, people lined up, not to withdraw, but to deposit. In two weeks, Americans returned more than half the cash they had hoarded. Confidence, not money, had been the missing ingredient."]
 ],[
  ["What did Roosevelt do two days after taking office?", "Closed every bank in the country temporarily", "Reopened the stock market after a long closure", "Raised taxes", "Abolished the Fed", "A national bank holiday."],
  ["What were the 'fireside chats'?", "Radio talks explaining issues to the public", "Private meetings with the country's bankers", "Newspaper columns", "Court hearings", "He spoke directly to Americans."],
  ["What happened when banks reopened?","People lined up to deposit money","Every bank failed","People withdrew everything","Banks stayed closed for a year","Confidence returned."]
 ]]
},
{title:"The housing bubble", desc:"How home prices doubled, and why 'houses never go down' was wrong",
 steps:[
  ["Prices that only went up", `<p>From 1997 to 2006, U.S. home prices roughly doubled, far faster than incomes or rents. In some cities, like Las Vegas, Phoenix and Miami, prices nearly tripled. Owning a home became a popular investment strategy, not just a place to live.</p><p>A common belief held that nationwide home prices had never fallen since the Great Depression, so they couldn't. That belief was built into the models used by banks, rating agencies and investors.</p>`,
   () => lineChart([{label:"Home prices (2000 = 100)", color:"var(--bad)", vals:[82,90,100,110,123,140,158,166,155,135,128,123]}], ["1998","","2000","","2002","","2004","","2006","2007","2008","2009"], v=>Math.round(v))],
  ["Easy credit", `<p>After 2001, the Fed held interest rates low. Lenders competed to make loans, and standards collapsed. <b>Subprime</b> loans went to borrowers with weak credit. "No-doc" loans skipped checking income at all. Some loans required no down payment.</p><p>Many loans were <b>adjustable-rate mortgages</b> with low "teaser" rates for two years that then reset much higher. Borrowers were told they could refinance before the reset, which only works if home prices keep rising.</p>`,
   "Risky loan features, 2004–2006", ["Subprime: weak-credit borrowers", "No-doc: income not verified", "Zero down: no equity cushion", "Teaser rates that reset sharply higher"]],
  ["Why lenders didn't care", `<p>In the old model, a bank that made a mortgage kept it, so it cared if the borrower could pay. By the 2000s, most lenders used <b>originate-to-distribute</b>: make the loan, collect fees, and sell it to Wall Street within weeks. Whether the borrower paid in five years was someone else's problem.</p><p>Mortgage brokers were paid per loan, not for loan quality. When incentives reward volume over quality, quality collapses. That's one of the clearest lessons of the crisis.</p>`,
   "Who was paid for what", ["Broker: paid per loan closed", "Lender: paid fees, then sold the loan", "Wall Street: paid to package and sell loans", "Nobody along the chain kept the risk"]],
  ["The turn", `<p>Home prices peaked in 2006. As teaser rates reset, payments jumped, and borrowers who'd counted on refinancing couldn't, because their homes were no longer rising. Defaults climbed, foreclosures added more homes for sale, and prices fell further.</p><p>Owners who'd bought with little down quickly owed more than their homes were worth, called being <b>underwater</b>. About a quarter of mortgaged homes were underwater at the worst point. Nationally, prices fell about 27% from peak to bottom.</p>`,
   "The downward spiral", ["Teaser rates reset, payments jump", "Can't refinance because prices stopped rising", "Defaults and foreclosures rise", "More homes for sale push prices down further"]],
  ["Leverage and the homeowner", `<p>A house bought with 3% down is 33-to-1 leverage. A 3% price drop wipes out the owner's entire equity. A 20% drop leaves him owing far more than the house is worth. That's why low down payments, which helped prices rise, made the fall so destructive.</p><p>The same leverage idea applied at every level: homeowners, banks, and investment firms, some of which held $30 or more of assets for every $1 of their own capital.</p>`,
   "A $300,000 home, 3% down", ["Down payment (equity): $9,000", "Loan: $291,000", "Price falls 3%: equity gone", "Price falls 20% to $240,000: owes $51,000 more than it's worth"]]
 ],
 dec:[
  ["A buyer puts 5% down on a home. Home prices then fall 10%. Where does he stand?", "He owes more than the home is worth", "He has lost 10% of his down payment", "He is unaffected until he sells", "He gained equity", "His 5% equity is wiped out and then some: he's underwater."],
  ["Why did the 'originate-to-distribute' model weaken lending standards?", "Lenders sold the loans quickly, so they didn't bear the risk of default", "Borrowers had to be wealthy to get any mortgage at all", "Regulators required riskier loans", "Banks kept every loan for 30 years", "When you don't keep the risk, you care less about it."]
 ],
 kase:["The house flip",[
  ["The plan","In 2005, Yosef's uncle's friend bought a $400,000 condo in Florida with no down payment, planning to sell within a year for a $60,000 profit. Prices there had risen 25% the year before."],
  ["The loan","His adjustable mortgage had a low 2-year teaser rate. After that, his payment would jump from about $1,900 to $2,900 a month. He wasn't worried, because he planned to sell long before."],
  ["The trap","By 2007, prices had stalled and then fell. Buyers vanished. When the rate reset, he couldn't afford the payment and couldn't sell for what he owed. The condo was foreclosed. His credit was ruined for years. He'd been sure prices couldn't fall."]
 ],[
  ["Why did he think he couldn't lose?", "Prices had been rising fast, and he planned to sell quickly", "His loan was fixed-rate", "The government promised to buy condos if prices fell", "He paid cash", "He assumed the trend would continue.", "Reread 'The plan.'"],
  ["What would happen to his payment after two years?", "Jump from about $1,900 to $2,900", "Fall to zero", "Stay the same", "Be paid by the bank until he could sell", "The teaser rate reset.", "Reread 'The loan.'"],
  ["Why couldn't he sell to escape?", "Prices fell and buyers disappeared, so the condo was worth less than he owed", "Florida passed a law banning condo sales for a year", "His lender refused to let him sell until the teaser rate ended", "He forgot to list it", "He was underwater.", "Reread 'The trap.'"],
  ["A homeowner is 'underwater' when:", "He owes more on the mortgage than the home is worth", "His basement floods", "He pays off the mortgage early", "His interest rate is fixed for all thirty years", "Negative equity.", "What does underwater mean?"],
  ["From peak to bottom, U.S. home prices nationally fell about:","27%","2%","90%","They never fell","A big national decline.","How far did they fall?"]
 ]],
 dive:["The man who shorted housing",[
  ["A doctor turned investor","Michael Burry, a former medical doctor who ran a small investment fund in California, read the details of thousands of mortgages in 2005. He concluded that many subprime loans would fail once teaser rates reset."],
  ["Buying insurance","Burry persuaded Wall Street banks to sell him credit default swaps, a kind of insurance, on mortgage bonds. He paid premiums every month. For two years, the bet lost money, and his own investors were furious and tried to pull out."],
  ["Being right","When the defaults came in 2007, the bet paid off enormously. His fund reportedly gained hundreds of millions of dollars. His story became the center of the book 'The Big Short.' It shows that being right early can feel exactly like being wrong."]
 ],[
  ["How did Burry figure out the coming crisis?", "He read the details of thousands of mortgages", "He followed predictions from famous TV analysts", "He worked at a bank", "He guessed", "He did the boring homework."],
  ["Why were his investors angry at first?","The bet lost money for two years","He stole their money","He bought houses with it","He closed the fund","Being early hurt."],
  ["What book centers on his story?","The Big Short","The Wealth of Nations","The General Theory","Liar's Poker","A famous book about 2008."]
 ]]
},
{title:"Mortgage securities and CDOs", desc:"How bad loans were turned into 'AAA' bonds",
 steps:[
  ["Securitization", `<p><b>Securitization</b> means pooling thousands of loans and selling shares of the pool to investors. A <b>mortgage-backed security (MBS)</b> gives its owner a slice of the monthly payments from thousands of homeowners.</p><p>The idea is sound. Pooling spreads risk: if a few borrowers default, the rest still pay. Investors worldwide could fund American mortgages, lowering rates for homebuyers. Government-sponsored companies Fannie Mae and Freddie Mac had securitized mortgages since the 1970s.</p>`,
   "How an MBS works", ["Bank makes 5,000 mortgages", "Sells them to a trust", "Trust issues bonds backed by the payments", "Investors get a share of homeowners' monthly payments"]],
  ["Tranches", `<p>Wall Street then sliced pools into layers called <b>tranches</b>. The <b>senior</b> tranche gets paid first, so it's safest and earns the lowest rate. The <b>mezzanine</b> tranches get paid next. The <b>equity</b> tranche gets paid last, absorbing the first losses, so it earns the highest return.</p><p>If 5% of loans default, the equity tranche takes the hit and the senior tranche is untouched. Rating agencies gave senior tranches AAA ratings, the same as U.S. government bonds.</p>`,
   "Payment waterfall", ["Homeowner payments flow in at the top", "Senior tranche paid first (rated AAA)", "Mezzanine paid next (rated A to BBB)", "Equity tranche paid last, takes first losses"]],
  ["CDOs: repackaging the leftovers", `<p>The risky mezzanine tranches were hard to sell. So banks bundled many of them together into a new security, a <b>collateralized debt obligation (CDO)</b>, and sliced it into tranches again. Rating agencies often rated the top tranche of this pile of BBB pieces as AAA.</p><p>The logic depended on one assumption: that mortgages in different regions wouldn't default at the same time. When home prices fell everywhere at once, the assumption failed, and "AAA" CDO tranches lost most of their value.</p>`,
   "Turning BBB into 'AAA'", ["Take risky BBB tranches from many MBS", "Pool them into a CDO", "Slice again: top slice rated AAA", "Works only if defaults aren't correlated"]],
  ["The rating agencies", `<p>Moody's, Standard & Poor's and Fitch rated these securities. They were paid by the banks that created them, a conflict of interest called the <b>issuer-pays model</b>. If one agency was strict, a bank could take its business to another.</p><p>Of the mortgage bonds rated AAA in 2006, the vast majority were later downgraded to junk. Investors around the world, from pension funds to Norwegian towns, had bought them because the rating said they were safe.</p>`,
   "Why ratings failed", ["Agencies paid by the banks issuing the bonds", "Banks could shop for the best rating", "Models assumed national prices wouldn't fall", "Most 2006 AAA mortgage bonds were later downgraded"]],
  ["Correlation: the hidden risk", `<p>Diversification only works if risks are independent. A pool of 5,000 mortgages from all over the country seemed diversified. But all of them depended on the same thing: home prices. When prices fell nationwide, defaults rose everywhere at once.</p><p>This is the deepest lesson of the CDO disaster: <b>correlation</b> rises in a crisis. Things that seem unrelated in calm times can all fall together when the common factor beneath them breaks.</p>`,
   "Diversification and correlation", ["Calm times: defaults scattered, pools look safe", "Crisis: a common cause hits everything at once", "Correlations jump toward 1", "Diversification fails exactly when you need it"]]
 ],
 dec:[
  ["In a mortgage pool, 8% of loans default. Which tranche is most likely to lose money?", "The equity tranche, because it absorbs the first losses", "The senior tranche, because it holds the most loans", "All tranches lose exactly 8%", "None, because pools never lose", "The waterfall protects senior holders by putting equity holders first in line for losses."],
  ["Why did the issuer-pays model weaken credit ratings?", "Agencies were paid by the banks whose bonds they rated, and banks could shop for better ratings", "Investors paid the agencies directly for each rating", "The government set all the ratings", "Ratings were free, so agencies had little reason to work hard", "A conflict of interest pushed ratings up."]
 ],
 kase:["The town's safe investment",[
  ["The pitch","A small town's pension fund needed safe investments to pay its retired workers. A salesman offered CDO bonds rated AAA, the same rating as Treasuries, but paying about 1% more interest."],
  ["The fine print","The fund's board didn't fully understand what was inside. The salesman explained that the bonds were backed by thousands of mortgages across America and that national home prices hadn't fallen since the 1930s."],
  ["The loss","In 2008, the bonds were downgraded and lost most of their value. The fund had to ask taxpayers to cover the shortfall. Afterward, the board adopted a rule: never buy something you can't explain in two sentences, and never trust a rating alone."]
 ],[
  ["Why did the bonds seem attractive?", "AAA rating with about 1% more interest than Treasuries", "The town's taxpayers guaranteed every payment in full", "They had no risk at all", "They were stocks", "Extra yield with a top rating.", "Reread 'The pitch.'"],
  ["What assumption was the salesman relying on?","National home prices wouldn't fall","Interest rates would stay at zero","The town would grow","Borrowers had perfect credit","The same flawed assumption as the models.","Reread 'The fine print.'"],
  ["What rule did the board adopt?", "Never buy what you can't explain in two sentences, and don't trust ratings alone", "Only buy bonds that pay at least 1% more than Treasuries", "Never invest at all", "Always follow the salesman's advice about ratings", "Understand what you own.", "Reread 'The loss.'"],
  ["In a tranche structure, the senior tranche:", "Gets paid first and takes losses last", "Gets paid last", "Earns the highest return", "Takes the first losses but earns the highest return", "It's the safest layer.", "Waterfall order."],
  ["Diversification fails when:", "The assets are all driven by the same underlying factor", "There are too many assets in the pool to track", "Assets are from different states", "Interest rates are low", "High correlation defeats diversification.", "What happened in 2008?"]
 ]],
 dive:["Lewis Ranieri, father of securitization",[
  ["A mailroom start","Lewis Ranieri began at the investment bank Salomon Brothers working in the mailroom in the 1960s. He rose to become a trader and, in the late 1970s and 1980s, built the market for mortgage-backed securities."],
  ["A revolution","His team turned home loans, which banks had always held themselves, into bonds that could be bought and sold. The market grew into trillions of dollars and made mortgages cheaper and more available."],
  ["His regret","When the crisis hit, Ranieri said publicly that the market had gone far beyond what he imagined, with loans so poorly underwritten that no one should have securitized them. A good invention, he argued, had been badly abused."]
 ],[
  ["Where did Ranieri start at Salomon Brothers?","In the mailroom","As president","As a lawyer","As a regulator","He worked his way up."],
  ["What market did he help build?", "Mortgage-backed securities", "Cryptocurrency trading platforms", "Tulip futures", "Stock options", "He turned home loans into bonds."],
  ["What was his view after the crisis?","A good idea had been abused with terrible loans","Securitization should never have existed","The crisis was entirely the Fed's fault","Nothing went wrong","He blamed poor underwriting."]
 ]]
},
{title:"2008: the crisis and the rescue", desc:"Lehman Brothers, AIG, the bailouts and the rules that followed",
 steps:[
  ["Leverage at the investment banks", `<p>By 2007, Wall Street's big investment banks, including Bear Stearns, Lehman Brothers and Merrill Lynch, were holding $30 or more of assets for every $1 of their own capital. A 3% fall in the value of their assets could wipe out all their equity.</p><p>Much of their funding was very short-term, borrowed overnight in the <b>repo</b> market using their securities as collateral. When lenders doubted the collateral, they could refuse to roll over the loans the next morning. That's a bank run without a line of depositors.</p>`,
   "30-to-1 leverage", ["$1 of capital supports $30 of assets", "Assets fall 3.3%: capital is gone", "Funding borrowed overnight", "Lenders can disappear in a day"]],
  ["Bear and Lehman", `<p>In March 2008, Bear Stearns ran out of cash in days. The Fed arranged a rescue sale to JPMorgan. In September, Lehman Brothers, with over $600 billion in assets, faced the same run. No buyer would take it without government backing, and officials decided they didn't have legal authority, or willingness, to provide it.</p><p>Lehman filed for bankruptcy on September 15, 2008, the largest in U.S. history. Panic spread instantly: a big money market fund that held Lehman debt "broke the buck," dropping below $1 a share, and investors fled money funds everywhere.</p>`,
   "September 2008", ["Sept 7: Fannie Mae and Freddie Mac taken over by government", "Sept 15: Lehman bankrupt; Merrill sold to Bank of America", "Sept 16: AIG rescued; money fund breaks the buck", "Oct 3: Congress passes $700 billion TARP"]],
  ["AIG and credit default swaps", `<p>AIG, the world's largest insurance company, had sold <b>credit default swaps</b> on hundreds of billions of dollars of mortgage securities. A CDS is like insurance: the buyer pays premiums, and if the bond defaults, the seller pays. AIG collected premiums for years, treating it as almost free money, and set aside little to cover losses.</p><p>When the securities fell, AIG owed billions in collateral to banks worldwide. If AIG failed, those banks would lose their insurance at the worst moment. The government lent AIG $85 billion, later raised to about $180 billion.</p>`,
   "How AIG's CDS bet worked", ["Collect small premiums every year", "Promise to pay if mortgage bonds default", "Assumed defaults were nearly impossible", "Nationwide defaults: owed far more than it had"]],
  ["The rescue", `<p>Congress passed the <b>Troubled Asset Relief Program (TARP)</b>, authorizing $700 billion. The Treasury used much of it to buy ownership stakes in banks, adding capital. The FDIC guaranteed new bank debt. The Fed lent trillions through emergency programs and cut rates to near zero.</p><p>The rescues were deeply unpopular: taxpayers were saving the firms that caused the crisis. Most TARP money was eventually repaid with a profit. Critics still argue it created <b>moral hazard</b>, teaching big firms they'd be saved. Defenders argue a collapse of the banking system would have caused a second Great Depression.</p>`,
   "The response", ["TARP: $700 billion authorized", "Capital injected into banks", "Fed: rates to zero, emergency lending, QE", "Most TARP funds repaid with a profit"]],
  ["The new rules", `<p>The <b>Dodd-Frank Act</b> of 2010 rewrote financial rules. Big banks must hold more capital and pass yearly <b>stress tests</b> showing they could survive a severe recession. Most derivatives must be traded through clearinghouses that require collateral. The <b>Volcker Rule</b> limits banks from making speculative bets with their own money. A new agency, the Consumer Financial Protection Bureau, oversees mortgages and credit cards.</p><p>Mortgage lenders must now verify that borrowers can repay. The "no-doc" loan is essentially gone.</p>`,
   "After 2008", ["Higher bank capital requirements", "Yearly stress tests for big banks", "Derivatives cleared with collateral", "Lenders must verify ability to repay"]]
 ],
 dec:[
  ["A firm holds $40 of assets for every $1 of its own capital. Its assets fall 3%. What happens?", "Its capital is wiped out and it's insolvent", "It loses 3% of its capital", "Nothing, because the assets will recover", "It gains, because of leverage", "At 40-to-1, a 2.5% drop erases all capital; 3% leaves it owing more than it owns."],
  ["Why did the government rescue AIG?", "Banks worldwide depended on AIG's promises to pay on credit default swaps", "AIG was partly owned by the government already", "AIG owned the Federal Reserve", "AIG had too much cash that needed to be invested quickly", "Its failure would have spread losses through the whole system."]
 ],
 kase:["The overnight run",[
  ["Friday","Natan's uncle worked in the trading department of a mid-sized investment firm in 2008. The firm funded its bond holdings by borrowing billions overnight, rolling the loans every morning."],
  ["The rumor","After Lehman failed, rumors spread that his firm owned similar mortgage bonds. On Monday morning, several lenders refused to roll over their loans. Others demanded much more collateral. The firm had to sell bonds into a falling market to raise cash, pushing prices down further."],
  ["The weekend deal","Within days the firm was sold to a large bank at a fraction of its former value. Natan's uncle kept his job, but many coworkers lost theirs. He told Natan the firm hadn't died from losing money slowly. It died because its funding vanished in a day."]
 ],[
  ["How did the firm fund its holdings?", "By borrowing billions overnight and rolling it daily", "With deposits insured by the FDIC", "With money raised by selling new shares of stock", "With cash it had saved", "Very short-term funding.", "Reread 'Friday.'"],
  ["What did lenders do after the rumor?", "Refused to roll over loans or demanded more collateral", "Lent even more money at lower rates", "Bought the firm's stock because the price had fallen so far", "Ignored the rumor", "A run on short-term funding.", "Reread 'The rumor.'"],
  ["Why did forced selling make things worse?", "Selling into a falling market pushed bond prices lower", "It raised the firm's credit rating and lowered its costs", "It was illegal", "It lowered interest rates", "Fire sales feed the spiral.", "Reread 'The rumor.'"],
  ["Bank stress tests check whether:","A bank could survive a severe recession","A bank's employees are healthy","Customers are happy","A bank pays taxes","Required after 2008.","What do regulators test?"],
  ["A credit default swap works like:", "Insurance against a bond defaulting", "A savings account that pays interest monthly", "A home mortgage", "A share of stock", "The buyer pays premiums for protection.", "What does AIG sell?"]
 ]],
 dive:["The weekend that saved Wall Street",[
  ["Sunday deadlines","In September 2008, Treasury Secretary Henry Paulson, Fed Chairman Ben Bernanke and New York Fed President Timothy Geithner spent weekend after weekend locked in meetings with bank chiefs, trying to arrange deals before Asian markets opened Sunday night."],
  ["Nine banks in one room","On October 13, 2008, Paulson called the heads of the nine biggest U.S. banks to the Treasury and handed each a one-page document. Each would accept a government investment, $125 billion in total, whether it wanted one or not, so no single bank would look weak."],
  ["Did it work?","Markets stayed shaky for months, and the economy fell into its deepest recession since the 1930s. But no other giant U.S. bank failed after Lehman, and the banks repaid the government's investments with interest within a few years."]
 ],[
  ["Why did officials race to finish deals by Sunday night?", "Asian markets opened Sunday night, U.S. time", "U.S. banks were closed on Mondays back then", "Thai law required builders to borrow abroad", "Congress met on Sundays", "The world's markets never sleep."],
  ["Why did Paulson make all nine banks take investments?","So no single bank would look weak","To punish them","Because they asked for it","To buy their headquarters","Stigma would have hurt any bank singled out."],
  ["What happened to those investments?","They were repaid with interest within a few years","They were all lost","The banks were nationalized forever","Nothing was ever invested","Taxpayers got their money back."]
 ]]
}
], [
 ["Bubble","A rise in an asset's price far above its underlying value, driven by expectations of selling to someone else for more."],
 ["Margin","Buying securities partly with money borrowed from a broker."],
 ["Margin call","A broker's demand for more cash when the value of borrowed-against securities falls."],
 ["Subprime mortgage","A home loan to a borrower with weak credit."],
 ["Mortgage-backed security (MBS)","A bond backed by payments from a pool of home mortgages."],
 ["Tranche","A layer of a pooled security with its own place in line for payments and losses."],
 ["Collateralized debt obligation (CDO)","A security built from pooled debt, often other tranches, sliced again into tranches."],
 ["Credit default swap (CDS)","A contract in which one party pays premiums and the other pays out if a borrower defaults."],
 ["Stress test","A regulator's check of whether a bank could survive a severe economic downturn."]
]);
