/* Week 33: Portfolio theory and the investor's mind */
advWeek(33, "Portfolio theory and the investor's mind", "Measuring risk, building efficient portfolios, and the mental traps that cost investors the most", [
{title:"Measuring risk", desc:"Volatility, standard deviation and drawdowns",
 steps:[
  ["Risk as uncertainty", `<p>In week 14 you learned that risk and return travel together. Now we measure risk. Finance usually defines risk as <b>uncertainty of returns</b>: how widely an investment's results swing around its average.</p><p>A savings account that pays 4% every year has almost no risk by this definition. A stock fund that averages 10% but swings from −37% to +32% has a lot. Both can be good investments; they just do different jobs.</p>`,
   "Same average, different rides", ["Investment A: 8%, 8%, 8%, 8%", "Investment B: 30%, −10%, 25%, −13%", "Both average about 8% a year", "B's ride is far bumpier"]],
  ["Standard deviation", `<p>The most common measure of risk is <b>standard deviation</b>, often called <b>volatility</b>. It measures how far returns typically land from their average. For U.S. stocks, yearly standard deviation has historically been around 15% to 20%; for high-quality bonds, around 5% to 7%.</p><p>A rough rule: about two-thirds of the time, a year's return falls within one standard deviation of the average. With a 10% average and 18% standard deviation, most years land between −8% and +28%. About one year in twenty falls outside two standard deviations.</p>`,
   "Stocks: average 10%, standard deviation 18%", ["About 2 in 3 years: between −8% and +28%", "About 19 in 20 years: between −26% and +46%", "About 1 in 20 years: outside that range", "Bonds: a much narrower band"]],
  ["Fat tails", `<p>Real markets have more extreme days than the standard bell curve predicts. On October 19, 1987, Black Monday, the Dow fell 22.6% in one day. Under a normal bell curve, a drop that big should essentially never happen in the life of the universe.</p><p>These <b>fat tails</b> mean that models built on smooth averages underestimate crashes. Many of the financial disasters you've studied, from 2008 to the collapse of a famous hedge fund in 1998, came from trusting models that assumed extreme events were nearly impossible.</p>`,
   "Fat tails", ["Bell curve: extreme days almost never happen", "Real markets: extreme days happen every decade or so", "1987: −22.6% in a single day", "Plan for crashes, not just averages"]],
  ["Drawdowns", `<p>Many investors find a simpler measure more meaningful: the <b>maximum drawdown</b>, the largest drop from a peak to a later low. U.S. stocks had drawdowns of about 89% (1929–32), 51% (2000–02), 57% (2007–09) and 34% (in just one month in 2020).</p><p>Drawdowns matter because of a cruel piece of arithmetic: a 50% loss requires a 100% gain just to get back to even. Losses hurt more than equal-sized gains help.</p>`,
   "The recovery problem", ["Lose 10%: need +11% to recover", "Lose 25%: need +33%", "Lose 50%: need +100%", "Lose 80%: need +400%"]],
  ["Risk you can live with", `<p>The best portfolio on paper is useless if you'll panic and sell at the bottom. Advisers ask clients: if your account fell 30% in a year, what would you do? Someone who would sell should hold fewer stocks than someone who would buy more.</p><p>Your <b>time horizon</b> matters too. Money you need in two years shouldn't be in stocks, because a drawdown might not recover in time. Money you won't touch for 40 years can ride out many crashes.</p>`,
   "Matching risk to the goal", ["Needed in 1–2 years: savings or short-term bonds", "Needed in 3–10 years: a mix", "Needed in 20+ years: mostly stocks", "Only take risk you can hold through a crash"]]
 ],
 dec:[
  ["After a big loss, why does an investment need an even bigger percentage gain just to get back to where it started?", "Because the gain is now growing a smaller amount of money", "Because the market punishes losers", "Because of taxes on the loss", "It doesn't; the same percentage gain always undoes the same loss", "This is why professional investors care so much about avoiding big losses."],
  ["A family needs its money for a down payment in 18 months. Which is the most sensible place for it?", "A high-yield savings account or short-term Treasuries", "A stock index fund, which is diversified", "A single growth stock", "A stock index fund, because it is spread over many companies", "A short time horizon can't wait out a drawdown."]
 ],
 kase:["The smooth fund",[
  ["Too good","Moshe's uncle found a fund that claimed 1% gains almost every month for 15 years, with almost no losing months. Its standard deviation was tiny, yet returns were high. Wealthy investors waited in line to get in."],
  ["The doubt","A financial analyst named Harry Markopolos had studied the fund's strategy and concluded the returns were mathematically impossible. He warned regulators several times starting in 2000. Few listened."],
  ["The truth","In December 2008, the fund's founder, Bernard Madoff, confessed that it was a Ponzi scheme: new investors' money had been used to pay earlier ones. Losses were estimated at about $65 billion on paper. Moshe's uncle had been about to invest. The returns had been too smooth to be real."]
 ],[
  ["What made the fund look so attractive?","High returns with almost no ups and downs","It was guaranteed by the government","It paid huge dividends","A promise that the government would repay any losses","Low volatility plus high return.","Reread 'Too good.'"],
  ["Who warned regulators that the returns were impossible?","Harry Markopolos","Warren Buffett","Ben Bernanke","John Bogle","He studied the strategy.","Reread 'The doubt.'"],
  ["How was the fund really paying investors?", "With new investors' money, a Ponzi scheme", "From profits on a secret stock-trading strategy", "From government bonds", "From real estate", "A classic fraud.", "Reread 'The truth.'"],
  ["Standard deviation measures:", "How widely returns swing around their average", "The average yearly return over the last ten years", "The fee a fund charges", "The number of stocks owned", "It's the usual measure of volatility.", "What's volatility?"],
  ["'Fat tails' means:", "Extreme events happen more often than a bell curve predicts", "Returns are almost always positive over a year", "Markets never crash", "Returns are nearly always positive when measured over a full year", "Crashes are more common than models assume.", "Black Monday."]
 ]],
 dive:["Black Monday, 1987",[
  ["The worst day","On October 19, 1987, the Dow Jones Industrial Average fell 508 points, or 22.6%, the largest one-day percentage drop in its history."],
  ["Computers and insurance","Many large funds used 'portfolio insurance,' computer programs that automatically sold stock futures as prices fell. When prices dropped, the programs sold, which pushed prices down further, which triggered more selling."],
  ["Recovery and reform","The Fed, under its new chairman Alan Greenspan, promised to supply cash to the financial system. Markets stabilized, and the Dow regained its pre-crash level within about two years. Exchanges later added 'circuit breakers' that pause trading during huge drops."]
 ],[
  ["How much did the Dow fall on October 19, 1987?","22.6%","2.6%","50%","10%","The largest one-day percentage drop."],
  ["How did 'portfolio insurance' make the crash worse?", "It automatically sold as prices fell, causing more selling", "It bought stocks at the bottom to calm markets", "It bought more stocks at every drop, until the money ran out", "It paid out to investors", "A feedback loop."],
  ["What did exchanges add afterward?", "Circuit breakers that pause trading in big drops", "Higher commissions on every trade", "Weekend trading", "A ban on futures trading in New York and Chicago", "Pauses let panic cool."]
 ]]
},
{title:"Correlation and the efficient frontier", desc:"Why combining risky things can make a safer portfolio",
 steps:[
  ["Correlation", `<p><b>Correlation</b> measures how two investments move together, on a scale from −1 to +1. A correlation of +1 means they move in lockstep. 0 means no relationship. −1 means they move in exactly opposite directions.</p><p>Two oil companies might have a correlation of +0.8. Stocks and high-quality government bonds have often had low or even negative correlation, because in a panic investors sell stocks and buy safe bonds.</p>`,
   "Correlation scale", ["+1: always move together", "+0.5: tend to move together", "0: unrelated", "−1: always move opposite"]],
  ["The free lunch", `<p>Here is the remarkable part. If you combine two risky investments that aren't perfectly correlated, the portfolio's risk is <i>less</i> than the average of their risks, while its return is the average of their returns. Their ups and downs partly cancel.</p><p>Economist Harry Markowitz showed this mathematically in 1952 and won the Nobel Prize for it. Diversification is often called the only free lunch in finance: lower risk without giving up expected return.</p>`,
   "Two investments, each 10% return and 20% risk", ["Correlation +1: portfolio risk 20%", "Correlation +0.5: risk about 17%", "Correlation 0: risk about 14%", "Return stays 10% in every case"]],
  ["The efficient frontier", `<p>Markowitz drew every possible mix of investments on a chart of risk versus return. The best mixes, those giving the highest return for each level of risk, form a curved line called the <b>efficient frontier</b>.</p><p>Any portfolio below the line is inefficient: you could get more return for the same risk, or the same return with less risk. A rational investor picks a point on the frontier that matches how much risk he can tolerate.</p>`,
   () => lineChart([{label:"Efficient frontier", color:"var(--note)", vals:[4.0,5.6,6.8,7.8,8.6,9.2,9.6,10.0]}], ["4%","6%","8%","10%","12%","14%","16%","18% risk"], v=>v.toFixed(0)+"%") + work("Reading the frontier", ["Left: safer mixes, lower return", "Right: riskier mixes, higher return", "Below the curve: wasted risk", "Each investor picks his own point"])],
  ["Mixing stocks and bonds", `<p>Adding some bonds to an all-stock portfolio typically reduces risk a lot while reducing return only a little, because the two have often moved differently. A 60% stock, 40% bond portfolio has historically had roughly two-thirds the volatility of all stocks, while keeping most of the return.</p><p>But correlations change. In 2022, inflation and rising rates hit stocks and bonds at the same time, and a typical 60/40 portfolio had one of its worst years on record. Diversification reduces risk; it doesn't eliminate it.</p>`,
   "60/40 portfolio, historically", ["About two-thirds the volatility of all stocks", "Most of the long-run return", "2008: bonds rose while stocks fell", "2022: both fell together"]],
  ["Diversify across what?", `<p>Owning 30 tech stocks isn't diversification; they share the same risks. Real diversification spreads money across things driven by different forces: different industries, company sizes, countries, and asset types like stocks, bonds and real estate.</p><p>The most dangerous concentration is often invisible: owning lots of stock in the company you work for. If it fails, you can lose your job and your savings at the same moment, as many Enron employees did.</p>`,
   "Ways to diversify", ["Across industries", "Across company sizes", "Across countries", "Across asset types", "Avoid piling into your own employer's stock"]]
 ],
 dec:[
  ["Two investments each have 20% risk. Which combination gives the biggest reduction in risk when mixed 50/50?", "Two with a correlation near zero", "Two with a correlation of +1", "Two in the same industry", "Two that are in the same industry", "The lower the correlation, the more their swings cancel."],
  ["A portfolio sits below the efficient frontier. What does that mean?", "Another mix offers more return for the same risk", "It is the safest possible portfolio", "It has the highest possible return", "It is the safest mix that anyone could possibly own", "Inefficient portfolios waste risk."]
 ],
 kase:["All eggs, one basket",[
  ["Loyal","Ari's uncle worked at a regional bank for 20 years. Proud of his company, he put almost all of his 401(k) into its stock. It had risen steadily for years."],
  ["2008","When the financial crisis hit, the bank's mortgage losses became huge. Its stock fell 90%. Then the bank was taken over, and Ari's uncle was laid off. In the same few months, he lost his income and most of his retirement savings."],
  ["Rebuilding","At a new job, he spread his savings across a total-market stock fund, an international fund and a bond fund. He told Ari: 'I didn't own one risky thing. I owned the same risk twice: my paycheck and my savings both depended on one company.'"]
 ],[
  ["Where had the uncle invested most of his 401(k)?","His own employer's stock","A total-market index fund","Government bonds","Real estate","Loyalty concentrated his risk.","Reread 'Loyal.'"],
  ["What happened to him in 2008?", "He lost his job and most of his savings at once", "He was promoted when the bank was taken over", "His stock doubled", "He was promoted when his bank was taken over by a rival", "Both depended on one company.", "Reread '2008.'"],
  ["How did he invest at his new job?", "Across U.S. stocks, international stocks and bonds", "All in his new employer's stock to show loyalty", "All in his new employer's stock, to show his loyalty", "All in one tech stock", "Real diversification.", "Reread 'Rebuilding.'"],
  ["Correlation of −1 means two investments:", "Always move in opposite directions", "Always move together in the same direction", "Are unrelated", "Have the same price", "The full scale runs from −1 to +1.", "What does −1 mean?"],
  ["Harry Markowitz showed that diversification can:", "Lower risk without lowering expected return", "Guarantee profits", "Eliminate all risk from a stock portfolio", "Raise fees", "The 'free lunch.'", "Modern portfolio theory."]
 ]],
 dive:["Markowitz's short paper",[
  ["A student's idea","In 1952, Harry Markowitz, a graduate student at the University of Chicago, published a 14-page paper called 'Portfolio Selection' in the Journal of Finance."],
  ["An awkward defense","At his dissertation defense, economist Milton Friedman reportedly said the work wasn't economics, and that they couldn't give him a doctorate in economics for it. Markowitz got his degree anyway."],
  ["The Nobel","In 1990, Markowitz shared the Nobel Prize in Economics with William Sharpe and Merton Miller. His short paper became the foundation of modern portfolio theory."]
 ],[
  ["How long was Markowitz's famous 1952 paper?","14 pages","400 pages","One page","90 pages","Short but revolutionary."],
  ["What did Milton Friedman reportedly say about it?","That it wasn't economics","That it was perfect","That it was too short","Nothing","An awkward moment at the defense."],
  ["When did Markowitz win the Nobel Prize?","1990","1952","2008","1929","Shared with Sharpe and Miller."]
 ]]
},
{title:"CAPM: beta and alpha", desc:"Which risks the market pays you for, and which it doesn't",
 steps:[
  ["Two kinds of risk", `<p>Some risk belongs to one company: a failed product, a lawsuit, a bad CEO. That's <b>specific risk</b>, and diversification can almost eliminate it, because one company's bad luck is offset by another's good luck.</p><p>Other risk hits nearly everything at once: recessions, interest-rate changes, wars, pandemics. That's <b>market risk</b> or <b>systematic risk</b>, and no amount of diversification within the stock market removes it.</p>`,
   "Two kinds of risk", ["Specific: one company's problems", "Diversification nearly erases it", "Systematic: affects the whole market", "Diversification can't remove it"]],
  ["Beta", `<p><b>Beta</b> measures how sensitive a stock is to market moves. The market itself has a beta of 1. A stock with beta 1.5 tends to move about 1.5% when the market moves 1%. A utility with beta 0.5 tends to move about half as much.</p><p>High-beta stocks (many tech and travel companies) soar in booms and sink in busts. Low-beta stocks (utilities, groceries, consumer staples) hold steadier, because people keep paying electric bills and buying food in recessions.</p>`,
   "If the market falls 20%", ["Beta 1.5 stock: tends to fall about 30%", "Beta 1.0 stock: tends to fall about 20%", "Beta 0.5 stock: tends to fall about 10%", "Beta measures market sensitivity, not total risk"]],
  ["The CAPM", `<p>In the 1960s, William Sharpe and others developed the <b>Capital Asset Pricing Model (CAPM)</b>. Its big idea: since specific risk can be diversified away for free, the market won't pay you for bearing it. You're paid only for systematic risk, measured by beta.</p><div class="idea"><span>The big idea</span>Investors expect a safe return plus extra pay for risk. A stock that swings more than the market should be expected to earn more, and one that swings less should earn less.</div><p>A stock with a beta of 1.5 tends to move about one and a half times as much as the market, so investors demand a noticeably higher return for owning it. A beta of 0.5 means a calmer stock, and a lower expected return.</p>`,
   "CAPM examples (risk-free 4%, market 9%)", ["Beta 0.5: 4% + 0.5 × 5% = 6.5%", "Beta 1.0: 4% + 1.0 × 5% = 9%", "Beta 1.5: 4% + 1.5 × 5% = 11.5%", "Specific risk earns no extra return"]],
  ["Alpha", `<p><b>Alpha</b> is the return above what CAPM predicts for a given beta. If a fund with beta 1.0 earned 12% when the market earned 9%, it had about 3% of alpha. Alpha is the true measure of skill: beating the market by taking more risk isn't skill.</p><p>A fund manager who simply owns high-beta stocks will look brilliant in bull markets and terrible in crashes. That's beta, not alpha. Genuine, lasting alpha is extremely rare, especially after fees.</p>`,
   "Skill or just risk?", ["Fund earned 15%; market earned 10%", "Fund's beta: 1.5", "CAPM expected: 4% + 1.5 × 6% = 13%", "Alpha: 15% − 13% = 2%"]],
  ["Limits of CAPM", `<p>CAPM is elegant, but real data don't fit it perfectly. Researchers found that small companies and cheap "value" stocks earned more than their betas predicted, and that low-beta stocks did better than expected.</p><p>Eugene Fama and Kenneth French added factors such as size and value to build better models. Still, CAPM's core lesson stands: you aren't rewarded for risks you could have diversified away for free.</p>`,
   "What CAPM gets right and wrong", ["Right: diversifiable risk isn't rewarded", "Right: beta captures market sensitivity", "Wrong: small and value stocks beat its predictions", "Better models add more factors"]]
 ],
 dec:[
  ["An investor owns one biotech stock whose drug trial might fail. According to CAPM, does the market pay him extra return for that risk?", "No, because it could be diversified away", "Yes, all risk earns extra return", "Yes, because all kinds of risk earn an extra return", "Only if he holds for 10 years", "Specific risk isn't rewarded because diversification removes it for free."],
  ["A fund beat the market by 4% last year, but its beta was 1.6 in a strong year. The most likely explanation is:", "Much of the gain came from taking more market risk, not skill", "The manager definitely has rare skill picking stocks", "The fund took no risk", "The manager has a rare skill for picking stocks that others missed", "High beta amplifies market gains; skill is measured by alpha."]
 ],
 kase:["The 'genius' fund",[
  ["The hot hand","In 1999, Natan's grandfather read about a fund that had gained over 100% in a year. Its manager was called a genius on business TV. His grandfather invested $20,000."],
  ["What was inside","The fund owned mostly small internet companies, with a beta of about 2. In the tech boom, a beta-2 fund would be expected to rise far more than the market. Much of the 'genius' was just leverage to a rising market."],
  ["2000–2002","When the dot-com bubble burst, the market fell about 50%. The fund fell about 80%. His $20,000 became about $4,000. He later learned to ask how much of any fund's return came from beta, which is cheap to get, and how much from alpha, which is rare."]
 ],[
  ["Why did the fund look like genius in 1999?","High-beta stocks soared in the boom","The manager had perfect information","It owned only bonds","It was guaranteed","Beta amplified the bull market.","Reread 'What was inside.'"],
  ["What was the fund's approximate beta?","About 2","About 0.5","About 1","About 0","Very market-sensitive.","Reread 'What was inside.'"],
  ["What did the grandfather learn to ask about funds?", "How much return came from beta and how much from alpha", "Which TV shows and magazines had praised them", "What their logo looked like", "Which television shows and magazines had praised the fund", "Separate risk from skill.", "Reread '2000–2002.'"],
  ["Beta measures:", "How sensitive a stock is to market moves", "A company's profit margin compared to its rivals", "The dividend yield", "Specific company risk", "Market sensitivity.", "What is beta?"],
  ["Alpha is:", "Return above what's expected for the risk taken", "The market's average return over many years", "The market's average return over a great many years", "The risk-free rate", "The measure of real skill.", "Skill vs. risk."]
 ]],
 dive:["William Sharpe and the Sharpe ratio",[
  ["Stanford's economist","William Sharpe, a Stanford professor, helped develop the CAPM in the 1960s. He shared the 1990 Nobel Prize with Harry Markowitz and Merton Miller."],
  ["A simple ratio","Sharpe also created a measure, now called the Sharpe ratio: a portfolio's return above the risk-free rate, divided by its standard deviation. It shows how much extra return an investor earns per unit of risk."],
  ["Used everywhere","Today the Sharpe ratio appears in fund reports, hedge fund pitches and finance exams worldwide. A higher number means more reward for the bumps along the way."]
 ],[
  ["Which model did Sharpe help develop?", "The Capital Asset Pricing Model", "The Black-Scholes model", "The DuPont formula", "The Rule of 72", "CAPM, in the 1960s."],
  ["What does the Sharpe ratio measure?","Extra return per unit of risk","The total of all the fees paid each year","The number of stocks owned","Trading volume","Return above risk-free ÷ volatility."],
  ["A higher Sharpe ratio means:","More reward for the risk taken","More risk with no reward","Lower returns","More risk without any extra reward","Better risk-adjusted performance."]
 ]]
},
{title:"Efficient markets and active vs. passive", desc:"Can anyone consistently beat the market?",
 steps:[
  ["The efficient market hypothesis", `<p>Economist Eugene Fama argued in the 1960s that stock prices quickly reflect all available information. If good news about a company is public, its price has already risen. This is the <b>efficient market hypothesis (EMH)</b>.</p><p>If markets are efficient, picking stocks by studying public information can't reliably beat the market, because everyone else already knows it too. Prices move mainly on <i>new</i> information, which by definition no one can predict.</p>`,
   "Three versions of EMH", ["Weak: past prices can't predict future prices", "Semi-strong: public information is already in prices", "Strong: even private information is in prices", "Most evidence fits weak and semi-strong best"]],
  ["The evidence", `<p>S&amp;P publishes the <b>SPIVA</b> report, comparing active fund managers with their index. Year after year, it shows that over 15 to 20 years, roughly 85% to 90% of actively managed U.S. stock funds trail their benchmark index after fees.</p><p>Even more telling, last period's winners rarely stay winners. Funds in the top quarter one five-year period are about as likely as anyone else to land in the bottom quarter the next. Past performance is a weak guide to future results.</p>`,
   "What SPIVA reports consistently find", ["Most active funds trail the index over 15–20 years", "Roughly 85–90% fall short after fees", "Winners rarely repeat", "Results hold across many countries"]],
  ["Anomalies and bubbles", `<p>Critics point out that markets have produced obvious bubbles, like dot-com stocks and housing, which seems hard to square with efficient prices. Researchers have also found persistent patterns, called <b>anomalies</b>, like momentum (recent winners keep winning for a while).</p><p>Robert Shiller, who warned about both the dot-com and housing bubbles, shared the 2013 Nobel Prize with Fama. The committee essentially honored both sides: prices are hard to predict in the short run, yet can drift far from value over years.</p>`,
   "The two-sided Nobel of 2013", ["Fama: prices hard to beat in the short run", "Shiller: prices can drift far from value", "Both can be true at once", "Hard to predict doesn't mean always right"]],
  ["Active vs. passive", `<p><b>Active</b> investing means trying to beat the market by picking stocks or timing trades. <b>Passive</b> investing means buying the whole market through low-cost index funds. Passive funds now hold more U.S. stock fund assets than active ones.</p><p>Costs are the biggest difference. An active fund charging 1% a year versus an index fund at 0.05% costs about 0.95% annually. Over 40 years, that gap can consume about a third of the final value.</p>`,
   "Cost over 40 years ($10,000 at 7% before fees)", ["Index fund at 0.05%: about $148,000", "Active fund at 1.00%: about $103,000", "Difference: about $45,000", "Same market, different fees"]],
  ["If everyone indexed?", `<p>If everyone bought index funds, who would set prices? Someone has to research companies, or mispricings would grow. Active investors provide that service, and the more people index, the more opportunity there may be for skilled stock pickers.</p><p>This is the <b>Grossman-Stiglitz paradox</b>: markets can't be perfectly efficient, because then no one would bother to do the research that makes them efficient. The likely answer: markets are efficient enough that most people shouldn't try to beat them.</p>`,
   "The paradox", ["Perfect efficiency: no reward for research", "No research: prices become inefficient", "So markets stay 'mostly' efficient", "Some skilled investors can earn a living, most can't"]]
 ],
 dec:[
  ["A company announces surprise great earnings at 4:05 p.m. You read it at 7 p.m. and plan to buy the next morning. Under the efficient market hypothesis:", "The price likely adjusted almost immediately, so the news is already priced in", "You'll get the stock at yesterday's closing price", "You are nearly certain to profit, because few people bother to read the news at night", "You're guaranteed a profit because few people read the news at night", "Prices react to public news within minutes."],
  ["A fund was in the top 25% over the last five years. Based on SPIVA research, what's most likely in the next five?", "It's about as likely as any fund to land anywhere, including the bottom", "It will almost certainly stay in the top group again", "It will certainly fall to the bottom", "It will almost certainly stay among the best, because skill doesn't fade in five years", "Top performance rarely persists."]
 ],
 kase:["The newsletter",[
  ["The ad","Dovid's father received an email from a stock newsletter. It claimed it had correctly predicted the market's direction six weeks in a row. Subscription: $499 a year."],
  ["The trick","Dovid recognized a scam he'd read about. Send 64,000 people predictions: half say 'up,' half say 'down.' Each week, keep emailing only those who got the right call. After six weeks, 1,000 people have seen six perfect predictions in a row, by pure chance."],
  ["The real record","Dovid searched for the newsletter's full history and found nothing. He told his father that a few correct predictions prove little, and that even professional managers with real research mostly fail to beat the index over long periods. His father bought an index fund instead."]
 ],[
  ["What did the newsletter claim?", "Six correct predictions of the market's direction in a row", "A guaranteed 50% return for new subscribers", "Government backing", "A guaranteed return of 50% a year for each new subscriber", "A seemingly perfect streak.", "Reread 'The ad.'"],
  ["How could a scammer create a 'perfect' record by chance?", "Send opposite predictions to different groups and keep only the winners", "Use inside information from company executives", "Predict nothing", "Ask the SEC to approve each prediction before sending", "Survivors of a coin-flip game.", "Reread 'The trick.'"],
  ["What did Dovid's father do?","Bought an index fund","Paid for the newsletter","Sold all his stocks","Started his own newsletter","Low-cost, no predictions needed.","Reread 'The real record.'"],
  ["The efficient market hypothesis says:", "Prices quickly reflect available information", "Stocks always rise when news is good", "Prices always rise when the news is good", "Prices never change", "Hard to beat with public information.", "What is EMH?"],
  ["Over 15–20 years, most active U.S. stock funds:","Trail their index after fees","Beat their index easily","Match their index exactly","Have no fees","SPIVA's consistent finding.","Active vs. passive."]
 ]],
 dive:["The monkey and the dartboard",[
  ["A famous claim","In his 1973 book 'A Random Walk Down Wall Street,' Princeton economist Burton Malkiel wrote that a blindfolded monkey throwing darts at the stock pages could pick a portfolio as well as the experts."],
  ["The contest","From 1988 to 2002, The Wall Street Journal ran a dartboard contest: professional analysts' picks against stocks chosen by staff throwing darts. The professionals won more often, but much of their edge came from the publicity boost their picks got when published."],
  ["The point","Malkiel's message wasn't that experts are worthless. It was that beating the market consistently is so hard that most investors are better off owning the whole market cheaply."]
 ],[
  ["Who wrote 'A Random Walk Down Wall Street'?","Burton Malkiel","Benjamin Graham","Peter Lynch","Eugene Fama","Published in 1973."],
  ["How did the professionals gain an edge in the dartboard contest?", "Partly from the publicity of having their picks published", "They threw darts too, but at better stocks", "They used inside information", "They were allowed to use secret information from inside the companies", "Being in the newspaper moved prices."],
  ["What was Malkiel's main message?", "Most investors are better off owning the whole market cheaply", "Experts are always right if you pay them enough", "Experts are always right, as long as you pay them enough for it", "Monkeys should manage money", "Consistently beating the market is hard."]
 ]]
},
{title:"Behavioral finance", desc:"The mental shortcuts that make smart people lose money",
 steps:[
  ["People aren't perfectly rational", `<p>Classic finance assumes investors are rational calculators. <b>Behavioral finance</b> studies how real people actually decide, with predictable mistakes. Psychologists Daniel Kahneman and Amos Tversky led this work; Kahneman won the 2002 Nobel Prize in Economics, and economist Richard Thaler won in 2017.</p><p>These biases aren't signs of low intelligence. They're built into how human minds work, which is why experts fall for them too. Knowing their names helps you catch yourself.</p>`,
   "Biases you'll meet today", ["Loss aversion", "Overconfidence", "Herding", "Anchoring", "Confirmation bias", "Recency bias"]],
  ["Loss aversion", `<p>Kahneman and Tversky found that losing $100 feels roughly twice as bad as gaining $100 feels good. This <b>loss aversion</b> leads to strange behavior. Investors hold losing stocks too long, hoping to get back to even, and sell winners too quickly to lock in the pleasant feeling of a gain. This is called the <b>disposition effect</b>.</p><p>It also explains panic selling: when a portfolio drops, the pain is so intense that people sell just to make it stop, often near the bottom.</p>`,
   "Loss aversion in action", ["Losing $100 hurts about twice as much as winning $100", "Hold losers, hoping to break even", "Sell winners too early", "Panic-sell in crashes to stop the pain"]],
  ["Overconfidence", `<p>Most drivers rate themselves above average, which is impossible. Investors do the same. <b>Overconfidence</b> leads to trading too much. In a famous study of tens of thousands of brokerage accounts, economists Brad Barber and Terrance Odean found that the most active traders earned about 6.5 percentage points a year less than the market, mostly because of trading costs and poor timing.</p><p>Their paper's title summed it up: "Trading Is Hazardous to Your Wealth."</p>`,
   "Barber and Odean's finding", ["Studied tens of thousands of accounts", "Heaviest traders: about 11.4% a year", "Market: about 17.9% a year in that period", "More trading, worse results"]],
  ["Herding, anchoring and confirmation", `<p><b>Herding</b> is doing what everyone else is doing: buying what's popular and selling in panics, which fuels bubbles and crashes. <b>Anchoring</b> is sticking to an irrelevant number, like the price you paid ("I'll sell when it gets back to $50"), even though the market doesn't care what you paid.</p><p><b>Confirmation bias</b> is seeking out information that supports what you already believe and ignoring what doesn't. An investor who loves a stock reads only bullish articles. <b>Recency bias</b> is expecting the recent past to continue: after three great years, people assume a fourth.</p>`,
   "Four more traps", ["Herding: following the crowd", "Anchoring: fixating on the price you paid", "Confirmation: seeking only agreeing evidence", "Recency: assuming recent trends continue"]],
  ["Beating your own brain", `<p>Since biases are built in, the best defense is a system. Write down your plan and reasons before you invest. Automate saving and investing so you don't decide each month. Rebalance on a schedule, not on feelings. Check your portfolio less often: studies show people who look daily feel more losses and trade worse.</p><p>As Warren Buffett put it, investing is simple but not easy. The math of a good plan fits on one page. Sticking to it when your mind screams otherwise is the real test.</p>`,
   "A system against bias", ["Write your plan and reasons down", "Automate contributions", "Rebalance on a calendar", "Look at your account less often", "Before acting, look for evidence you're wrong"]]
 ],
 dec:[
  ["An investor bought a stock at $80. It's now $50, and he says, 'I'll sell once it gets back to $80.' Which bias is this?", "Anchoring on the price he paid", "Diversification across many holdings", "Positive alpha", "Rebalancing", "The market doesn't know or care what he paid."],
  ["Based on Barber and Odean's research, which investor probably earns more over time?", "The one who trades rarely and holds a diversified fund", "The one who trades many times a week to catch moves", "The one who trades many times a week to catch each move", "The one who checks prices hourly", "Heavy trading was hazardous to returns."]
 ],
 kase:["The two brothers",[
  ["2020","In March 2020, the stock market fell about 34% in a month. Two brothers, Sam and Ben, each had $10,000 in the same index fund."],
  ["Two reactions","Sam watched the news all day. Each new low felt worse. He sold everything near the bottom, telling himself he'd buy back 'when things calm down.' Ben had set up automatic monthly investing, deleted the app from his phone and didn't look."],
  ["One year later","The market recovered to new highs within about five months. Sam waited for 'calm' and bought back much higher. A year later, Ben's account was worth about $17,000. Sam's was about $11,000. Same fund, same information; the difference was behavior."]
 ],[
  ["Why did Sam sell near the bottom?", "The pain of watching losses became unbearable", "He needed the cash for a house down payment", "He needed the cash for a down payment on a house", "He was told to by the bank", "Loss aversion drove panic.", "Reread 'Two reactions.'"],
  ["What did Ben do differently?", "Kept automatic investing and stopped checking", "Sold first, then bought back after the drop", "Bought one hot stock", "Sold everything first, and then bought it back after the drop", "A system beat his emotions.", "Reread 'Two reactions.'"],
  ["What explained the gap between them?", "Behavior, not information or fund choice", "They owned two very different funds", "They had owned two completely different funds", "Luck in choosing dates only", "Same fund, different actions.", "Reread 'One year later.'"],
  ["Loss aversion means:", "Losses feel about twice as painful as equal gains feel good", "People get used to losing after a while", "Gains and losses feel the same", "Investors never sell stocks once they have bought them", "Kahneman and Tversky's finding.", "Why do losses sting?"],
  ["Herding means:","Following what everyone else is doing","Diversifying widely","Reading financial statements","Holding cash","Crowds fuel bubbles and panics.","What do herds do?"]
 ]],
 dive:["Kahneman and Tversky",[
  ["Two Israeli psychologists","Daniel Kahneman and Amos Tversky met at the Hebrew University of Jerusalem in the late 1960s and began a partnership studying how people make judgments under uncertainty."],
  ["Prospect theory","In 1979 they published 'Prospect Theory,' showing that people judge outcomes as gains or losses from a reference point, and feel losses more strongly than gains. It became one of the most cited papers in economics."],
  ["A Nobel for a psychologist","Tversky died in 1996. In 2002, Kahneman received the Nobel Prize in Economics, though he had never taken an economics course. In his acceptance, he credited the work as joint with Tversky."]
 ],[
  ["What did Kahneman and Tversky study?", "How people make judgments under uncertainty", "How to build safer bridges and roads", "How banks set rates", "How to trade futures", "Human decision-making."],
  ["What does prospect theory show?", "Losses are felt more strongly than equal gains", "People are perfectly rational with their money", "Gains always feel stronger", "Money doesn't matter", "Loss aversion is at its core."],
  ["What was unusual about Kahneman's Nobel?", "He had never taken an economics course", "He won the prize twice in a row", "It was for physics", "He refused it", "A psychologist won the economics prize."]
 ]]
}
], [
 ["Standard deviation (volatility)","A measure of how widely returns swing around their average."],
 ["Maximum drawdown","The largest drop from a peak to a later low."],
 ["Correlation","How closely two investments move together, from −1 to +1."],
 ["Efficient frontier","The set of portfolios offering the highest expected return for each level of risk."],
 ["Beta","A measure of how sensitive an investment is to movements of the whole market."],
 ["Alpha","Return above what is expected for the amount of market risk taken."],
 ["Efficient market hypothesis","The idea that prices quickly reflect all available information."],
 ["Loss aversion","The tendency to feel losses roughly twice as strongly as equal gains."],
 ["Anchoring","Fixating on an irrelevant reference number, like the price originally paid."]
]);
