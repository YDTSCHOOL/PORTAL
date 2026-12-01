/* Week 28: Government finance */
advWeek(28, "Government finance", "Budgets, deficits, the national debt, Treasury bonds and the debates around them", [
{title:"The federal budget", desc:"Where Washington's money comes from and where it goes",
 steps:[
  ["The scale", `<p>The U.S. federal government spends roughly $7 trillion a year, close to a quarter of the whole economy. It collects roughly $5 trillion in taxes. The gap, nearly $2 trillion, is the <b>budget deficit</b>, and it's covered by borrowing.</p><p>Numbers this large are hard to picture. One trick is to divide by the number of households, about 130 million. Federal spending works out to more than $50,000 per household per year.</p>`,
   "Federal budget, rough annual figures", ["Spending: about $7 trillion", "Revenue: about $5 trillion", "Deficit: close to $2 trillion", "Spending per U.S. household: over $50,000"]],
  ["Where revenue comes from", `<p>About half of federal revenue comes from the <b>individual income tax</b> you studied in week 21. Another third comes from <b>payroll taxes</b>, the Social Security and Medicare withholding (FICA) on every paycheck. <b>Corporate income taxes</b> bring in roughly a tenth. The rest comes from tariffs, excise taxes on things like gasoline, and the Fed's earnings.</p>`,
   () => barChart([50,34,10,6], ["Income","Payroll","Corporate","Other"], v=>Math.round(v)+"%") + work("Shares of federal revenue (approximate)", ["Individual income taxes: about half", "Payroll taxes (FICA): about a third", "Corporate taxes: about a tenth", "Tariffs, excise taxes, other: the rest"])],
  ["Where spending goes", `<p>Federal spending falls into two buckets. <b>Mandatory spending</b> is set by existing law and happens automatically unless Congress changes the law: Social Security, Medicare, Medicaid and other benefit programs. It's about two-thirds of the budget. <b>Discretionary spending</b> is decided each year: defense, highways, scientific research, national parks, education grants.</p><p>A third category is growing fast: <b>net interest</b> on the national debt, which now costs more than the entire defense budget.</p>`,
   "Biggest spending categories (approximate)", ["Social Security: about 21%", "Medicare and Medicaid together: about 25%", "Defense: about 13%", "Net interest: about 13%", "Everything else: the remaining quarter"]],
  ["How a budget becomes law", `<p>The President proposes a budget each February, but Congress holds the "power of the purse" under the Constitution. Congress passes <b>appropriations bills</b> to fund discretionary programs. If it can't agree in time, it may pass a temporary <b>continuing resolution</b> to keep funding at current levels.</p><p>If neither happens, the government partially <b>shuts down</b>: nonessential workers are sent home, and some services pause. Mandatory programs like Social Security keep paying, because their funding doesn't depend on yearly votes.</p>`,
   "The yearly cycle", ["President's budget request (February)", "Congress writes appropriations bills", "Deadline: October 1, the start of the fiscal year", "No deal → continuing resolution or shutdown"]],
  ["The long-term pressure", `<p>Mandatory spending grows automatically as the population ages. In 1960 there were about five workers paying into Social Security for every retiree; today there are under three, heading toward two. Health costs also tend to rise faster than the economy.</p><p>Any long-term fix involves some mix of higher taxes, slower benefit growth or faster economic growth. Which mix is best is a political choice, and reasonable people weigh the trade-offs very differently.</p>`,
   "Workers per Social Security beneficiary", ["1960: about 5.1", "2000: about 3.4", "Today: about 2.7", "Projected 2035: about 2.3"]]
 ],
 dec:[
  ["Congress doesn't pass any spending bills by October 1. Which program keeps paying anyway?", "Social Security, because it's mandatory spending", "National parks, because they're popular", "Scientific research grants", "New highway construction", "Mandatory programs are funded by existing law, so they continue during a shutdown."],
  ["Which choice would shrink a budget deficit?", "Raising taxes or cutting spending, or both", "Cutting taxes while raising spending", "Printing more Treasury bonds", "Raising the debt ceiling", "The deficit is spending minus revenue; it shrinks only if that gap narrows."]
 ],
 kase:["The household that ran like Washington",[
  ["The comparison","Avi's economics club compared the federal budget to a family. If a family earned $50,000 but spent $70,000, it would borrow $20,000 a year and owe more every year."],
  ["Where the comparison works","They agreed that, like a family, a government that keeps borrowing pays more and more interest. Interest becomes a bill that crowds out other spending, and lenders may eventually demand higher rates."],
  ["Where it breaks","But they found key differences. The U.S. government borrows in dollars, a currency its own central bank issues, so it can't run out of dollars the way a family can. It also doesn't retire: it can keep rolling over its debt. The real limit is whether investors keep trusting it, and whether interest costs grow faster than the economy."]
 ],[
  ["In the club's example, the family borrows each year:","$20,000","$50,000","$70,000","Nothing","Spending minus income.","Reread 'The comparison.'"],
  ["Where is the family comparison accurate?", "Growing debt brings growing interest costs", "The government can never borrow", "Families can print their own money just like governments", "Interest rates never change", "Interest crowds out other spending for both.", "Reread 'Where the comparison works.'"],
  ["Why can't the U.S. 'run out of dollars' like a family?", "It borrows in a currency its own central bank issues", "It keeps a large gold reserve in Fort Knox", "Families never borrow", "The Constitution forbids it", "That's a key difference.", "Reread 'Where it breaks.'"],
  ["Mandatory spending is:","Set by existing law and paid automatically","Voted on every single year","Only for defense","Always smaller than discretionary spending","Social Security and Medicare are mandatory.","Which programs run automatically?"],
  ["The largest source of federal revenue is:", "Individual income taxes", "Corporate income taxes on company profits", "Tariffs", "Sales taxes", "About half of revenue.", "Who pays most?"]
 ]],
 dive:["The first Treasury Secretary",[
  ["A country in debt","When Alexander Hamilton became the first Secretary of the Treasury in 1789, the new country owed about $75 million from the Revolutionary War, and its bonds traded far below face value because many doubted they'd ever be repaid."],
  ["Assumption","Hamilton proposed that the federal government take over the war debts of the states and pay all of them in full. Opponents, including Thomas Jefferson and James Madison, objected. A famous dinner compromise in 1790 traded support for Hamilton's plan for placing the national capital on the Potomac River."],
  ["Building credit","By paying debts reliably, Hamilton gave the United States a strong credit reputation. That trust let the government borrow cheaply for generations, and it's a big reason U.S. Treasury bonds are still seen as among the safest investments in the world."]
 ],[
  ["About how much did the U.S. owe when Hamilton took office?","About $75 million","About $75 billion","Nothing","About $750","Mostly Revolutionary War debts."],
  ["What did the 1790 dinner compromise trade?", "Support for Hamilton's debt plan for a capital on the Potomac", "Gold for silver", "A new federal tax in exchange for admitting a new state", "Votes for a central bank", "The capital's location was part of the deal."],
  ["What was the long-term benefit of paying debts reliably?", "The U.S. could borrow cheaply for generations", "It never had to borrow money again", "It eliminated taxes", "It created the dollar", "A strong credit reputation lowers borrowing costs."]
 ]]
},
{title:"Deficits, debt and the debt ceiling", desc:"How the national debt grows and what limits it",
 steps:[
  ["Deficit vs. debt", `<p>These two words get confused constantly. The <b>deficit</b> is the shortfall in a single year: spending minus revenue. The <b>debt</b> is the total of all past borrowing still owed. Every deficit adds to the debt. A <b>surplus</b>, which the U.S. last ran in 2001, reduces it.</p><p>Think of a bathtub. The deficit is the water flowing in each year. The debt is the water level. Even a shrinking deficit still raises the level, just more slowly.</p>`,
   "Bathtub math", ["Deficit = water flowing in this year", "Debt = total water in the tub", "Smaller deficit: level rises more slowly", "Only a surplus drains the tub"]],
  ["How big is the debt?", `<p>Total U.S. federal debt is over $36 trillion. About $29 trillion of that is <b>debt held by the public</b>: Treasury bonds owned by investors, banks, pension funds, foreign governments and the Federal Reserve. The rest is owed by the government to its own trust funds, like Social Security's.</p><p>Economists usually compare debt to the size of the economy. Debt held by the public is now roughly 100% of GDP, a level last reached just after World War II.</p>`,
   () => lineChart([{label:"Debt held by public, % of GDP", color:"var(--note)", vals:[44,106,61,33,25,26,40,33,35,73,79,98,100]}], ["1940","1946","1955","1965","1974","1980","1990","2000","2007","2012","2019","2021","2025"], v=>Math.round(v)+"%")],
  ["Who owns the debt?", `<p>The biggest holders of U.S. debt are Americans: individuals, mutual funds, banks, pension funds, state governments, and the Federal Reserve. Foreign investors and governments own roughly a quarter to a third of the publicly held debt. Japan and China are the largest foreign holders.</p><p>A popular myth says China "owns America." In fact China holds well under 5% of total U.S. debt, and its holdings have been shrinking for years.</p>`,
   "Holders of U.S. debt held by the public (rough)", ["Domestic investors and funds: the largest group", "The Federal Reserve: a large share after QE", "Foreign holders: roughly a quarter to a third", "Japan and China: largest foreign holders"]],
  ["The debt ceiling", `<p>Congress sets a legal limit on how much the Treasury can borrow: the <b>debt ceiling</b>. It doesn't control spending; Congress already approved the spending and taxes that create the deficit. The ceiling only decides whether the Treasury may borrow to pay bills already owed.</p><p>When the debt approaches the ceiling, Congress must raise or suspend it. If it doesn't, the Treasury could be forced to miss payments, possibly including interest on its bonds. That has never happened, but standoffs in 2011 and 2023 shook markets, and in 2011 S&P downgraded U.S. credit for the first time.</p>`,
   "Debt ceiling facts", ["A borrowing limit, not a spending limit", "Congress has raised or suspended it dozens of times", "2011 standoff: first-ever downgrade of U.S. credit", "A real default would shake markets worldwide"]],
  ["The interest problem", `<p>For years, rates were so low that the government paid little interest despite rising debt. After rates rose in 2022–2023, interest costs soared past $1 trillion a year.</p><p>Here's the danger economists watch: if the interest rate on the debt (r) stays above the economy's growth rate (g), debt tends to grow faster than the economy unless the government runs surpluses before interest. If growth stays above the rate, debt can shrink as a share of GDP even with modest deficits. This <b>r vs. g</b> comparison is at the center of today's debate.</p>`,
   "r vs. g", ["r = average interest rate on the debt", "g = growth rate of the economy", "r > g: debt tends to snowball", "r < g: growth can outrun the debt"]]
 ],
 dec:[
  ["The deficit falls from $2 trillion to $1.5 trillion. What happens to the national debt that year?", "It still rises, by $1.5 trillion", "It falls by $500 billion, the amount of the improvement", "It stays the same", "It is cut in half", "Any deficit adds to the debt; a smaller deficit just adds less."],
  ["Raising the debt ceiling does what?", "Lets the Treasury borrow to pay bills Congress already approved", "Approves new spending programs for the coming year", "Raises tax rates", "Cancels part of the debt", "The ceiling is a borrowing limit, not a spending decision."]
 ],
 kase:["The credit card and the ceiling",[
  ["The setup","Dovid's older brother set himself a rule: his credit card balance could never go over $3,000. He was careful about it, but every month he bought more than he paid off."],
  ["The day he hit it","When the balance hit $3,000, the card was declined at the pharmacy. His phone bill and car insurance were also due, for services he'd already used. He realized the limit didn't stop the spending; it just stopped him paying for things he'd already committed to."],
  ["The real fix","His father explained that to really solve the problem he had to change what came in or what went out: earn more, spend less, or both. Raising his self-imposed limit would buy time, but the balance would keep growing until he fixed the gap between income and spending."]
 ],[
  ["Why did the card get declined?","His balance reached his $3,000 limit","His bank closed","He had paid too much","The pharmacy didn't take cards","He hit the ceiling he'd set.","Reread 'The day he hit it.'"],
  ["What did he realize about the limit?", "It didn't stop spending; it blocked paying for things already used", "It made his balance go to zero", "It raised his credit score and limit automatically", "It cancelled his bills", "Like the debt ceiling, it's a borrowing limit.", "Reread 'The day he hit it.'"],
  ["According to his father, what would really solve the problem?", "Closing the gap between income and spending", "Raising his limit a little every single year", "Getting a second card", "Ignoring the bills", "The gap is what creates the borrowing.", "Reread 'The real fix.'"],
  ["The national debt is:","The total of all past borrowing still owed","The shortfall in a single year","The amount of tax collected each year","The Fed's interest rate","The deficit is one year; the debt is the total.","Flow vs. level."],
  ["If the interest rate on government debt stays above the economy's growth rate:", "Debt tends to grow faster than the economy", "Debt automatically shrinks as the economy grows", "Taxes must fall", "Inflation must be zero", "That's the r > g danger.", "r vs. g."]
 ]],
 dive:["Paying off the debt, once",[
  ["The only time","In January 1835, under President Andrew Jackson, the U.S. government paid off its entire national debt. It's the only time in history the country has owed essentially nothing."],
  ["Where the money came from","The government had been selling huge amounts of western land, and tariffs on imports brought in steady revenue. Jackson, who hated debt, used the surplus to retire every bond."],
  ["What came next","Within two years, the Panic of 1837 struck, followed by a severe depression. Land sales collapsed and the government had to borrow again. The debt has never returned to zero since."]
 ],[
  ["When did the U.S. pay off its entire national debt?","1835","1776","1913","2001","Under President Jackson."],
  ["Where did the money to pay it off largely come from?", "Western land sales and tariffs", "Income taxes", "Borrowing from banks in Britain and France", "Printing money", "There was no income tax then."],
  ["What happened soon after?", "The Panic of 1837 and renewed borrowing", "A century of steady budget surpluses", "The founding of the Fed", "The gold standard ended", "The debt has never been zero since."]
 ]]
},
{title:"Treasury bonds and the yield curve", desc:"The world's benchmark safe asset, and what its interest rates are telling you",
 steps:[
  ["Bills, notes and bonds", `<p>The Treasury borrows by selling securities at auctions. <b>Treasury bills</b> mature in a year or less and pay no coupon: you buy them below face value and get the full amount at maturity. <b>Treasury notes</b> mature in 2 to 10 years and <b>Treasury bonds</b> in 20 or 30 years; both pay interest every six months.</p><p>There are also <b>TIPS</b> (Treasury Inflation-Protected Securities), whose principal rises with inflation, and <b>I bonds</b> for individual savers.</p>`,
   "Treasury securities", ["Bills: 4 weeks to 1 year, sold at a discount", "Notes: 2–10 years, coupon every 6 months", "Bonds: 20–30 years", "TIPS: principal adjusts with CPI"]],
  ["The risk-free rate", `<p>Because the U.S. government has always paid its debts and borrows in its own currency, Treasuries are treated as having essentially no default risk. Their yield is called the <b>risk-free rate</b>, and it's the starting point for pricing almost every other investment on Earth.</p><p>A corporate bond yields the Treasury rate plus a <b>credit spread</b> for the extra risk. A stock's expected return is the risk-free rate plus a <b>risk premium</b>. When Treasury yields rise, everything else has to offer more to compete.</p>`,
   "Building a required return", ["Start: Treasury yield (risk-free rate)", "Add: credit spread for a corporate bond", "Add: equity risk premium for stocks", "Higher Treasury yields raise the bar for everything"]],
  ["The yield curve", `<p>Plot the yields on Treasuries of every maturity, from 1 month to 30 years, and connect the dots. That's the <b>yield curve</b>. Normally it slopes up: lenders want more for tying up money longer, partly because of inflation risk and partly because long bonds swing more in price.</p><p>The curve's shape reflects what investors expect. A steep curve suggests they expect growth and rising rates. An inverted curve suggests they expect the Fed to cut rates, usually because they see a slowdown coming.</p>`,
   () => lineChart([{label:"Normal", color:"var(--note)", vals:[2.0,2.4,2.8,3.3,3.7,4.0]},{label:"Inverted", color:"var(--bad)", vals:[5.4,5.1,4.7,4.4,4.2,4.3]}], ["3m","1y","2y","5y","10y","30y"], v=>v.toFixed(1)+"%")],
  ["Why long bonds swing more", `<p>Remember from week 12: when rates rise, existing bond prices fall. The longer the bond, the bigger the fall, because its low coupon is locked in for more years. This sensitivity is called <b>duration</b>.</p><p>Roughly, a bond's price changes by its duration times the change in rates. A 30-year Treasury can have a duration near 17: if rates rise 1 percentage point, its price falls about 17%. In 2022, long-term Treasuries lost more than 30%, a crash in the "safest" asset in the world.</p>`,
   "Duration in action (rates up 1 point)", ["2-year note, duration ≈ 1.9: price falls ≈ 1.9%", "10-year note, duration ≈ 8.5: price falls ≈ 8.5%", "30-year bond, duration ≈ 17: price falls ≈ 17%", "Safe from default is not safe from price swings"]],
  ["Why the world wants Treasuries", `<p>The Treasury market, with more than $28 trillion of securities, is the deepest and most liquid bond market in the world. Central banks hold Treasuries as reserves. Banks use them as collateral. In a global panic, investors rush to buy them, a pattern called a <b>flight to safety</b>.</p><p>This demand is part of why the U.S. can borrow so much at relatively low rates. Economists call it the dollar's "exorbitant privilege," a phrase first used by a French finance minister in the 1960s.</p>`,
   "Why Treasuries are special", ["Huge, liquid market: easy to buy and sell", "Held as reserves by central banks worldwide", "Used as collateral throughout finance", "The asset investors run to in a panic"]]
 ],
 dec:[
  ["Rates rise 1 percentage point. Which would lose the most value?", "A 30-year Treasury bond", "A 3-month Treasury bill", "A 2-year Treasury note", "They'd all lose exactly the same", "Longer duration means a bigger price drop when rates rise."],
  ["A company's bonds yield 7% when 10-year Treasuries yield 4%. The extra 3% is:", "A credit spread to compensate for default risk", "The inflation rate", "The Fed's target rate for overnight loans", "A tax the company pays", "The spread over the risk-free rate pays investors for the company's extra risk."]
 ],
 kase:["The safest loss",[
  ["The plan","In 2020, Moshe's uncle, nearing retirement, moved $200,000 into a fund of 20- to 30-year Treasury bonds. He wanted something safe: the U.S. government had never missed a payment."],
  ["2022","Then inflation surged and the Fed raised rates fast. Long-term Treasury yields jumped from under 2% to over 4%. His fund lost about a third of its value. The government missed no payments. He was shocked."],
  ["What he learned","A financial adviser explained that safe from default isn't the same as safe from price swings. Long bonds have high duration. If he had held individual bonds to maturity he would get face value back, but a fund that keeps buying long bonds never 'matures.' Shorter-term bonds would have barely moved."]
 ],[
  ["Why did the uncle think long-term Treasuries were safe?", "The U.S. government had never missed a payment", "They were insured by the FDIC like bank deposits", "They paid a fixed 10%", "Prices of Treasuries can't change", "He was thinking only about default risk.", "Reread 'The plan.'"],
  ["What caused his fund to lose about a third of its value?", "Interest rates rose sharply, and long bonds are very sensitive to rates", "The government missed several interest payments", "The fund's managers secretly sold the bonds and kept the cash", "Inflation fell to zero", "High duration magnified the rate increase.", "Reread '2022.'"],
  ["What would have barely moved in value?","Shorter-term bonds","Longer-term bonds","Stocks","Gold coins","Short duration means small price changes.","Reread 'What he learned.'"],
  ["The yield on Treasury securities is often called:","The risk-free rate","The credit spread","The discount rate","The prime rate","It's the starting point for pricing other investments.","Why are Treasuries special?"],
  ["A bond's duration measures:", "How much its price changes when interest rates change", "How long until the bond reaches its maturity date", "Its credit rating", "Its coupon rate", "Longer duration, bigger swings.", "Rate sensitivity."]
 ]],
 dive:["Liberty Bonds",[
  ["Paying for a war","When the U.S. entered World War I in 1917, the government needed billions of dollars quickly. The Treasury sold Liberty Bonds directly to ordinary Americans, not just banks."],
  ["A national campaign","Boy Scouts sold bonds door to door. Movie stars like Charlie Chaplin and Douglas Fairbanks held rallies. Posters urged everyone to 'buy a bond.' Around 20 million Americans bought them, in a country of about 100 million."],
  ["A lasting habit","The campaign taught millions of families to invest for the first time. Many historians believe it helped create the mass market for stocks and bonds that boomed in the 1920s, for better and worse."]
 ],[
  ["Why did the Treasury sell Liberty Bonds?","To pay for World War I","To build highways","To pay off the Civil War","To fund the Fed","The war needed money fast."],
  ["About how many Americans bought Liberty Bonds?","Around 20 million","About 20,000","About 200 million","Only banks bought them","In a country of about 100 million."],
  ["What lasting effect did the campaign have?", "It taught millions of families to invest", "It ended the need for any income tax", "It banned stock trading", "It created the dollar", "It helped create a mass investing public."]
 ]]
},
{title:"Fiscal policy", desc:"Using taxes and spending to fight recessions, and the arguments over whether it works",
 steps:[
  ["Fiscal vs. monetary", `<p><b>Monetary policy</b> is the Fed adjusting interest rates and the money supply. <b>Fiscal policy</b> is Congress and the President adjusting taxes and government spending. Both aim to smooth the business cycle.</p><p>In a recession, <b>expansionary</b> fiscal policy means cutting taxes, raising spending, or both, to boost demand. When the economy overheats, <b>contractionary</b> policy does the opposite. In practice, governments find expansion much easier to pass than contraction.</p>`,
   "Two sets of levers", ["Monetary: the Fed; interest rates; fast to change", "Fiscal: Congress; taxes and spending; slow to pass", "Monetary acts through borrowing costs", "Fiscal acts directly on spending and income"]],
  ["The multiplier", `<p>Government spending can have a ripple effect. If the government pays a contractor $1 million to fix a bridge, the contractor's workers spend much of their wages at stores, whose owners spend part of their income, and so on. The total boost to GDP can be larger than the first $1 million. That ratio is the <b>fiscal multiplier</b>.</p><p>How big is it? Estimates vary from below 0.5 to above 2, depending on the economy's condition. Multipliers tend to be larger in deep recessions with idle workers and near-zero interest rates, and smaller when the economy is already at full employment.</p>`,
   "When multipliers are bigger", ["Deep recession, lots of unemployment: bigger", "Interest rates stuck near zero: bigger", "Spending goes to people who spend it quickly: bigger", "Economy already at full capacity: smaller"]],
  ["Automatic stabilizers", `<p>Some fiscal policy happens without any vote. In a recession, incomes fall, so income tax collections drop automatically. Unemployment benefits and food assistance rise automatically as more people qualify. Both cushion the drop in spending.</p><p>These <b>automatic stabilizers</b> act fast and don't need Congress to agree on anything. That's a big advantage, because new stimulus laws often take months to pass and longer to reach the economy.</p>`,
   "Automatic stabilizers", ["Income taxes fall when incomes fall", "Unemployment insurance rises with layoffs", "Food assistance expands with need", "No vote required: they work right away"]],
  ["The arguments against", `<p>Critics raise several concerns. <b>Crowding out</b>: if the government borrows heavily, it may push interest rates up, reducing private investment. <b>Timing</b>: by the time stimulus passes, the recession may be over, and the money adds to inflation instead. <b>Ricardian equivalence</b>: if people expect higher taxes later to repay today's borrowing, they may save a tax cut instead of spending it.</p><p>Supporters reply that crowding out is weak when rates are near zero, and that the cost of a deep, long recession is far worse than imperfect timing.</p>`,
   "The debate", ["Against: crowding out private investment", "Against: bad timing can fuel inflation", "Against: people may save stimulus expecting future taxes", "For: in deep slumps the costs of inaction are larger"]],
  ["Two case studies", `<p>In 2009, the American Recovery and Reinvestment Act spent and cut taxes by about $800 billion over several years. Supporters credit it with saving millions of jobs; critics say it was too small or too poorly aimed to matter much, or that it added debt for little gain.</p><p>In 2020–2021, pandemic relief laws totaled about $5 trillion, including direct checks. The recession lasted only two months. But in 2021–2022 inflation reached 40-year highs, and many economists argue the last round of relief was larger than needed. The debate shows that size and timing both matter.</p>`,
   "Stimulus by the numbers", ["2009: about $800 billion", "2020–2021: about $5 trillion", "2020 recession: 2 months long", "2022: inflation peaked at 9.1%"]]
 ],
 dec:[
  ["In a deep recession with interest rates already near zero, economists generally expect the fiscal multiplier to be:", "Larger than usual", "Smaller than usual", "Exactly zero", "Negative", "With idle workers and no rate response, spending ripples further."],
  ["Which is an automatic stabilizer?", "Unemployment benefits rising as layoffs increase", "A new highway bill passed by Congress", "The Fed cutting interest rates", "A one-time tax rebate voted on in a recession", "It responds to the economy with no new law needed."]
 ],
 kase:["The bridge in the snow",[
  ["The plan","In a recession, Yehuda's state received federal money to build a new bridge. Supporters said it would put idle construction workers back to work, and their spending would help local restaurants and stores."],
  ["The delay","But the project needed environmental reviews, engineering plans and bidding. Construction didn't start for two and a half years. By then the recession was over, unemployment was low, and the bridge company struggled to find workers."],
  ["The lesson","Yehuda's economics teacher used the bridge to explain the timing problem. Projects that were 'shovel-ready' did help during the slump. Long-delayed projects added demand when the economy no longer needed it. Meanwhile, unemployment benefits had started helping the moment people lost their jobs."]
 ],[
  ["What was the bridge supposed to do during the recession?", "Put idle workers back to work and boost local spending", "Raise taxes to pay down the state's debt", "Lower interest rates", "Reduce the state's population", "It was meant as stimulus.", "Reread 'The plan.'"],
  ["Why didn't the bridge help much with the recession?", "It took two and a half years to start", "It was never built", "It cost too little to make any difference", "Workers refused to build it", "By the time it began, the recession was over.", "Reread 'The delay.'"],
  ["What helped right away?","Unemployment benefits","The bridge","Higher taxes","Environmental reviews","Automatic stabilizers act immediately.","Reread 'The lesson.'"],
  ["'Crowding out' means:", "Government borrowing pushes up rates and reduces private investment", "Too many workers crowding onto one government project", "Stores being too crowded", "The government hiring every worker", "Borrowing competes for savings.", "An argument against stimulus."],
  ["Fiscal policy is controlled by:", "Congress and the President", "The Federal Reserve's board of governors", "The stock exchange", "The FDIC", "Taxes and spending are set by law.", "Who writes budgets?"]
 ]],
 dive:["Keynes and the paradox of thrift",[
  ["A new idea","In 1936, the British economist John Maynard Keynes published 'The General Theory of Employment, Interest and Money.' He argued that economies could get stuck in long slumps because total spending was too low."],
  ["The paradox of thrift","Keynes pointed out that saving more is wise for one family, but if everyone saves more at once, total spending falls, businesses cut jobs, and incomes drop. The whole economy can end up saving no more than before, but poorer."],
  ["His prescription","Keynes argued that in a slump, government should spend to replace missing private demand. His ideas shaped economic policy for decades, and economists still argue about how far they apply."]
 ],[
  ["When did Keynes publish 'The General Theory'?","1936","1776","1913","1971","During the Great Depression."],
  ["What is the paradox of thrift?", "If everyone saves more at once, incomes can fall", "Saving more always makes everyone richer at once", "Spending is always wasteful", "Taxes cause saving", "Good for one, bad for all at once."],
  ["What did Keynes recommend in a slump?", "Government spending to replace missing demand", "Higher interest rates", "Balancing the budget immediately, even in a slump", "A return to the gold standard", "Fill the gap in spending."]
 ]]
},
{title:"Social Security and Medicare", desc:"How America's biggest programs are funded, and the math of an aging country",
 steps:[
  ["Pay-as-you-go", `<p>Social Security isn't a savings account with your name on it. It's mostly <b>pay-as-you-go</b>: today's workers' payroll taxes pay today's retirees' benefits. Workers and employers each pay 6.2% of wages up to a yearly cap for Social Security, plus 1.45% each for Medicare with no cap.</p><p>When the program collected more than it paid, as it did for decades, the surplus was lent to the Treasury and recorded in a <b>trust fund</b>. Since 2021, the program has been paying out more than it collects and drawing that fund down.</p>`,
   "Payroll taxes on a $60,000 salary", ["Social Security: 6.2% from worker = $3,720", "Employer pays a matching $3,720", "Medicare: 1.45% from worker = $870", "Employer pays a matching $870"]],
  ["The demographic squeeze", `<p>When Social Security began in 1935, life expectancy at birth was around 60, and the full benefit age was 65. Today Americans who reach 65 live, on average, about 20 more years. Meanwhile, families have fewer children, so there are fewer workers per retiree.</p><p>The baby boom generation, born 1946–1964, is now retiring in huge numbers. That shift, not fraud or waste, is the main reason the program's finances are strained.</p>`,
   "What changed since 1935", ["Longer lives: more years of benefits", "Fewer children: fewer future workers", "Baby boomers retiring: about 10,000 people turn 65 each day", "Result: fewer workers paying for more retirees"]],
  ["The trust fund date", `<p>The program's trustees project that the main Social Security trust fund will run out in the mid-2030s. That doesn't mean benefits stop. Payroll taxes would still come in, enough to pay roughly 80% of promised benefits. But without changes, benefits would be cut automatically by about a fifth.</p><p>Medicare's hospital insurance trust fund faces a similar, though separate, projection.</p>`,
   "If nothing changes", ["Trust fund projected to run out in the mid-2030s", "Payroll taxes still cover roughly 80% of benefits", "An automatic cut of about one-fifth", "Congress has acted before, in 1983"]],
  ["The menu of fixes", `<p>Every proposed fix adjusts some mix of the same dials. Raise revenue: increase the payroll tax rate, or raise or remove the cap on wages subject to the tax. Reduce cost: gradually raise the retirement age, slow the growth of benefits, or adjust benefits for wealthier retirees.</p><p>Each choice falls on different people. Higher taxes weigh on workers and employers; benefit changes fall on future retirees. That's why reform is so politically difficult, and why it's often delayed until a deadline forces action.</p>`,
   "Reform dials", ["Raise the 12.4% combined payroll tax rate", "Raise or remove the wage cap", "Raise the full retirement age", "Slow benefit growth, especially at higher incomes"]],
  ["What it means for you", `<p>For someone your age, the practical lesson is to treat Social Security as a <b>foundation</b>, not a full retirement plan. Even at full benefits, it replaces only about 40% of an average worker's pre-retirement income, and less for higher earners.</p><p>That's why the earlier units on 401(k)s, IRAs and compound growth matter so much. Your own savings, invested early, are the part of retirement you fully control.</p>`,
   "Planning around Social Security", ["Expect it to replace about 40% of average income", "Possibly less if benefits are trimmed", "Your 401(k) and IRA fill the gap", "Starting early is the most powerful lever"]]
 ],
 dec:[
  ["If nothing changes, what happens when the Social Security trust fund runs out?", "Benefits are cut to roughly what payroll taxes can cover, about 80%", "All benefits stop completely until Congress acts", "Benefits double", "Workers stop paying payroll taxes", "Payroll taxes keep flowing, so most benefits continue."],
  ["Which change would bring more money INTO Social Security?", "Raising the cap on wages subject to the payroll tax", "Lowering the full retirement age to 62 for everyone", "Increasing benefits for all retirees", "Cutting the payroll tax rate", "More wages taxed means more revenue."]
 ],
 kase:["Grandfather's check",[
  ["The question","Yehuda asked his grandfather whether his Social Security check came from the money he'd paid in over 45 years of work. His grandfather said he assumed so."],
  ["How it really works","Yehuda looked it up. His grandfather's taxes had mostly paid the benefits of retirees decades ago. His grandfather's check now came mostly from the payroll taxes on Yehuda's older brother's paycheck and millions of others working today."],
  ["Yehuda's plan","He realized that by the time he retired, the ratio of workers to retirees would be lower than ever. He decided to count on Social Security for part of his retirement, but to start a Roth IRA with his first job and invest steadily, so his future wouldn't depend on decisions Congress hasn't made yet."]
 ],[
  ["What did the grandfather assume about his check?", "It came from money he paid in over his career", "It came from investments in the stock market", "It came from his former employer", "It was a loan", "He thought it was his own saved money.", "Reread 'The question.'"],
  ["Where does most of the grandfather's check come from today?","Payroll taxes on today's workers","His own account at the Treasury","Interest from his savings","Corporate profits","Social Security is mostly pay-as-you-go.","Reread 'How it really works.'"],
  ["What did Yehuda decide to do?", "Start investing in a Roth IRA with his first job", "Never pay payroll taxes", "Rely only on Social Security for his retirement", "Retire at 50", "He planned his own savings on top of Social Security.", "Reread 'Yehuda's plan.'"],
  ["The main reason Social Security's finances are strained is:", "Fewer workers per retiree as people live longer and families shrink", "Widespread fraud by people claiming false benefits", "The program has no revenue", "Interest rates are too high", "Demographics drive the squeeze.", "What changed since 1935?"],
  ["Social Security typically replaces about what share of an average worker's income?","About 40%","About 100%","About 5%","About 75%","It's a foundation, not a full plan.","How much does it cover?"]
 ]],
 dive:["Seventeen cents, and the 1983 rescue",[
  ["The first payment","The first Social Security payment went to Ernest Ackerman, a retired Cleveland streetcar motorman, in 1937. He had worked just one day under the new system before retiring, paid 5 cents in tax, and received a one-time payment of 17 cents. Monthly checks began in January 1940."],
  ["Near-crisis in 1983","By the early 1980s, Social Security was months away from being unable to pay full benefits. President Ronald Reagan and House Speaker Tip O'Neill, from opposite parties, agreed to a commission led by Alan Greenspan."],
  ["The compromise","The 1983 reforms raised payroll taxes, taxed some benefits for higher-income retirees, and gradually raised the full retirement age from 65 to 67. The changes kept the program solvent for decades and are often cited as an example of compromise across parties."]
 ],[
  ["How much was the very first Social Security payment, in 1937?","17 cents","$17","$1,700","$170","Ernest Ackerman had paid just 5 cents in tax."],
  ["Who led the 1983 commission?","Alan Greenspan","Paul Volcker","Franklin Roosevelt","Ben Bernanke","Greenspan later became Fed chairman."],
  ["Which change was part of the 1983 reform?", "Raising the full retirement age gradually from 65 to 67", "Ending Social Security for workers under 40", "Cutting payroll taxes to zero", "Lowering the retirement age to 60", "A gradual increase over many years."]
 ]]
}
], [
 ["Budget deficit","The amount by which government spending exceeds revenue in a single year."],
 ["National debt","The total amount the government owes from all past borrowing."],
 ["Debt ceiling","A legal limit on how much the U.S. Treasury may borrow to pay obligations already approved."],
 ["Mandatory spending","Spending set by existing law, like Social Security and Medicare, that happens without yearly votes."],
 ["Duration","A measure of how much a bond's price changes when interest rates change."],
 ["Fiscal multiplier","The total change in GDP caused by each dollar of government spending or tax change."],
 ["Automatic stabilizers","Taxes and benefits that automatically cushion the economy in a downturn, with no new law needed."],
 ["Pay-as-you-go","A system where current workers' taxes pay current retirees' benefits."]
]);
