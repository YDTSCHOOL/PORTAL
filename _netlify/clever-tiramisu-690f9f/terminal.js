// Investor Academy - Company Terminal profiles (Analyst Level)
// Batch 1 of 12: 25 companies. Add later batches to the same TERMINAL object.
// Volatile numbers (exact prices, revenue) are left out on purpose; live prices come from stock_prices.
// Fields: ticker, name, tagline, founded, founders, hq, listed, timeline[], thenVsNow{}, moneyMap[],
//         rivals[], turningPoint{title, story, lesson}, analystQuestions[], verdictPrompt

window.TERMINAL = window.TERMINAL || {};
Object.assign(window.TERMINAL, {

HSY: {
  ticker: "HSY", name: "The Hershey Company",
  tagline: "A candy maker who failed three times, then built a whole town.",
  founded: 1894, founders: "Milton S. Hershey", hq: "Hershey, Pennsylvania", listed: "NYSE, 1927",
  timeline: [
    { year: 1876, event: "Milton Hershey opens a candy shop in Philadelphia. It fails after six years." },
    { year: 1886, event: "After more failures in Chicago and New York, he succeeds with the Lancaster Caramel Company." },
    { year: 1893, event: "He sees German chocolate-making machines at the Chicago World's Fair and buys them." },
    { year: 1900, event: "Sells the caramel business for $1 million to focus only on milk chocolate. The Hershey bar launches." },
    { year: 1907, event: "Hershey's Kisses are introduced." },
    { year: 1909, event: "Founds a school for orphan boys, now the Milton Hershey School." },
    { year: 1918, event: "Gives most of his fortune to a trust that supports the school. The trust still controls the company's votes." },
    { year: 1963, event: "Buys the H.B. Reese Candy Company, maker of Reese's Peanut Butter Cups." },
    { year: 2002, event: "The trust tries to sell Hershey. Public outcry and Pennsylvania officials stop the sale." },
    { year: 2020, event: "Moves deeper into salty snacks by buying popcorn and pretzel brands." }
  ],
  thenVsNow: {
    then: "One man's caramel business that bet everything on a new product: affordable milk chocolate.",
    now: "A giant snack company with famous brands, controlled by a charitable trust, facing swings in cocoa prices."
  },
  moneyMap: ["Chocolate bars and candy sold in North America", "Salty snacks (pretzels, popcorn)", "International candy sales"],
  rivals: ["MDLZ", "Mars (private)", "Ferrero (private)"],
  turningPoint: {
    title: "The sale that never happened",
    story: "In 2002 the Hershey Trust wanted to sell the company to reduce risk. The stock jumped when the news came out. When the sale was blocked, the price fell back.",
    lesson: "When one shareholder controls the votes, outside investors cannot decide the company's future. That is called control risk."
  },
  analystQuestions: [
    "Cocoa prices rose sharply in 2024. If Hershey raises candy prices, what could happen to how much candy people buy?",
    "Why might a company controlled by a charity make different decisions than one controlled by regular shareholders?",
    "Is buying snack brands a smart way for a candy company to grow? What could go wrong?"
  ],
  verdictPrompt: "Would you rather own Hershey or a younger, faster-growing snack company? Defend your answer with two reasons."
},

CL: {
  ticker: "CL", name: "Colgate-Palmolive",
  tagline: "A soap shop from 1806 that now sells toothpaste in over 200 countries.",
  founded: 1806, founders: "William Colgate", hq: "New York, New York", listed: "NYSE",
  timeline: [
    { year: 1806, event: "William Colgate opens a starch, soap and candle business in New York City." },
    { year: 1873, event: "Colgate begins selling toothpaste in jars." },
    { year: 1896, event: "Toothpaste is sold in a squeezable tube for the first time by Colgate." },
    { year: 1928, event: "Merges with the Palmolive-Peet soap company." },
    { year: 1960, event: "Expands quickly in Latin America, Asia and Africa." },
    { year: 1963, event: "Begins raising its dividend every year, a streak that has lasted more than 60 years." },
    { year: 1976, event: "Buys Hill's Pet Nutrition, which later grows into a major profit source." },
    { year: 2006, event: "Buys Tom's of Maine, a natural toothpaste brand." }
  ],
  thenVsNow: {
    then: "A small New York shop making soap and candles by hand.",
    now: "A global brand where most sales come from outside the United States, including pet food through Hill's."
  },
  moneyMap: ["Oral care (toothpaste, toothbrushes)", "Personal care (soap, body wash)", "Home care (dish soap, cleaners)", "Pet nutrition (Hill's)"],
  rivals: ["PG", "CHD", "Unilever"],
  turningPoint: {
    title: "Going global early",
    story: "Colgate moved into developing countries decades before many rivals. Today it is the toothpaste brand many families around the world grew up with.",
    lesson: "Selling in many countries spreads risk, but it adds currency risk: when foreign money weakens against the dollar, those sales are worth fewer dollars."
  },
  analystQuestions: [
    "Why do toothpaste sales stay steady even during a recession?",
    "If the U.S. dollar gets stronger, why could Colgate's reported sales go down even if it sells the same amount?",
    "Store brands are cheaper. What keeps people paying more for Colgate?"
  ],
  verdictPrompt: "Colgate grows slowly but steadily. Explain who would want a stock like this in a portfolio and why."
},

BK: {
  ticker: "BK", name: "BNY (The Bank of New York)",
  tagline: "Founded by Alexander Hamilton, it now guards trillions of dollars for other investors.",
  founded: 1784, founders: "Alexander Hamilton and New York merchants", hq: "New York, New York", listed: "NYSE (one of the first stocks ever traded there)",
  timeline: [
    { year: 1784, event: "Alexander Hamilton helps found the Bank of New York." },
    { year: 1789, event: "The bank makes the first loan to the new United States government." },
    { year: 1792, event: "Its shares are among the first traded by the brokers who later formed the New York Stock Exchange." },
    { year: 1922, event: "Begins acting as a custodian, safely holding securities for clients." },
    { year: 2001, event: "Its offices near the World Trade Center are disrupted on 9/11, testing the whole financial system's backup plans." },
    { year: 2007, event: "Merges with Mellon Financial to become BNY Mellon." },
    { year: 2024, event: "Shortens its name to BNY." }
  ],
  thenVsNow: {
    then: "A bank that lent money and helped finance a brand-new country.",
    now: "The world's largest custodian bank. It earns fees for safekeeping, record-keeping and moving investments for funds and governments."
  },
  moneyMap: ["Custody and safekeeping fees", "Payment and clearing services", "Investment management", "Interest earned on client cash"],
  rivals: ["STT", "JPM", "C"],
  turningPoint: {
    title: "From lender to guardian",
    story: "Over time BNY earned more from fees for holding other people's investments than from making loans.",
    lesson: "Fee businesses are steadier than lending businesses because they do not depend on borrowers paying back."
  },
  analystQuestions: [
    "Why would a pension fund pay another company to hold its stocks?",
    "When the stock market rises, why do BNY's fees often rise too?",
    "What would happen to BNY's reputation if its systems went down for a day?"
  ],
  verdictPrompt: "Is a company that holds money safer to own than a company that lends money? Explain."
},

SPGI: {
  ticker: "SPGI", name: "S&P Global",
  tagline: "It started with a book about railroads and now runs the most famous stock index in the world.",
  founded: 1860, founders: "Henry Varnum Poor", hq: "New York, New York", listed: "NYSE",
  timeline: [
    { year: 1860, event: "Henry Varnum Poor publishes a guide to the finances of American railroads for investors." },
    { year: 1906, event: "Standard Statistics Bureau is founded to share company information." },
    { year: 1941, event: "Poor's company and Standard Statistics merge into Standard & Poor's." },
    { year: 1957, event: "The S&P 500 index launches, tracking 500 large U.S. companies." },
    { year: 1966, event: "Publisher McGraw-Hill buys Standard & Poor's." },
    { year: 2008, event: "Ratings agencies are criticized for giving safe ratings to risky mortgage bonds before the financial crisis." },
    { year: 2011, event: "S&P lowers the U.S. government's credit rating below AAA for the first time." },
    { year: 2015, event: "Pays a large settlement to the U.S. government over its mortgage-bond ratings." },
    { year: 2016, event: "The company renames itself S&P Global." },
    { year: 2022, event: "Merges with IHS Markit, a large data company." }
  ],
  thenVsNow: {
    then: "A railroad investor's handbook written by one man.",
    now: "A data company that rates bonds, licenses the S&P 500 to index funds, and sells research to investors."
  },
  moneyMap: ["Credit ratings fees paid by bond issuers", "Index licensing (S&P 500 and others)", "Market data and research", "Energy and commodity price data"],
  rivals: ["MCO", "MSCI", "FDS"],
  turningPoint: {
    title: "Who pays the referee?",
    story: "Companies that sell bonds pay S&P to rate them. Before 2008 some risky mortgage bonds got top ratings, and investors lost huge sums.",
    lesson: "Always ask who is paying for an opinion. A conflict of interest can make a trusted source wrong."
  },
  analystQuestions: [
    "Only a few companies rate most bonds. Why is it so hard for a new company to compete?",
    "Every time someone buys an S&P 500 index fund, S&P can earn a small fee. Why is this a powerful business?",
    "How would you fix the problem of companies paying for their own ratings?"
  ],
  verdictPrompt: "S&P Global survived a major scandal and kept growing. What does that tell you about its competitive position?"
},

CME: {
  ticker: "CME", name: "CME Group",
  tagline: "From butter and eggs to the world's largest futures exchange.",
  founded: 1898, founders: "Chicago dairy and egg traders", hq: "Chicago, Illinois", listed: "NYSE 2002, later Nasdaq",
  timeline: [
    { year: 1898, event: "The Chicago Butter and Egg Board forms so farmers and buyers can agree on prices ahead of time." },
    { year: 1919, event: "Renamed the Chicago Mercantile Exchange." },
    { year: 1972, event: "Under chairman Leo Melamed, who escaped Europe as a boy during World War II, CME launches currency futures." },
    { year: 1982, event: "Launches futures on the S&P 500 stock index." },
    { year: 1992, event: "Starts Globex, an electronic trading system that runs nearly around the clock." },
    { year: 2002, event: "Becomes one of the first U.S. exchanges to sell shares to the public." },
    { year: 2007, event: "Merges with its old rival, the Chicago Board of Trade." },
    { year: 2008, event: "Buys NYMEX, the main exchange for oil futures." },
    { year: 2015, event: "Closes most of its famous shouting trading pits as trading goes electronic." }
  ],
  thenVsNow: {
    then: "A trading floor where farmers locked in prices for butter and eggs.",
    now: "A mostly electronic marketplace for futures on interest rates, stock indexes, oil, gold, crops and currencies."
  },
  moneyMap: ["Fees on every futures contract traded", "Clearing fees (guaranteeing trades)", "Selling market data"],
  rivals: ["ICE", "CBOE", "NDAQ"],
  turningPoint: {
    title: "Leo Melamed's big idea",
    story: "Experts laughed at the idea of futures on money itself. Melamed asked economist Milton Friedman for support, and currency futures became one of the biggest markets in the world.",
    lesson: "New products can transform an old business. CME grew far beyond farm goods."
  },
  analystQuestions: [
    "Why might CME earn more money when markets are scary and volatile?",
    "What is a futures contract, and how does it help a farmer or an airline reduce risk?",
    "Why is it hard for a new exchange to pull traders away from CME?"
  ],
  verdictPrompt: "Is an exchange more like a toll road or a casino? Explain why investors see it as a toll road."
},

GLW: {
  ticker: "GLW", name: "Corning",
  tagline: "It made the glass for Edison's light bulb, the fiber for the internet and the screen on your phone.",
  founded: 1851, founders: "Amory Houghton Sr.", hq: "Corning, New York", listed: "NYSE",
  timeline: [
    { year: 1851, event: "Amory Houghton Sr. starts a glass company in Massachusetts. It moves to Corning, New York in 1868." },
    { year: 1879, event: "Makes glass bulbs for Thomas Edison's electric light." },
    { year: 1915, event: "Introduces Pyrex heat-resistant glass." },
    { year: 1970, event: "Corning scientists invent low-loss optical fiber, which can carry data over long distances." },
    { year: 2000, event: "The dot-com and fiber boom pushes the stock to record highs." },
    { year: 2002, event: "The fiber bubble bursts. The stock falls about 99 percent from its peak." },
    { year: 2007, event: "Apple asks for a tough, thin glass for the first iPhone. Corning revives an old 1960s formula: Gorilla Glass." },
    { year: 2020, event: "Glass for vaccine vials becomes important during the pandemic." }
  ],
  thenVsNow: {
    then: "A family glassworks making bottles and lamps.",
    now: "A materials science company making phone screen glass, optical fiber for data centers and special glass for cars and labs."
  },
  moneyMap: ["Optical communications (fiber and cable)", "Display glass for TVs and monitors", "Specialty glass (Gorilla Glass)", "Environmental and life sciences products"],
  rivals: ["Samsung Display parts makers", "AGC (Japan)", "Schott (Germany, private)"],
  turningPoint: {
    title: "The fiber crash",
    story: "Around 2000 everyone believed the internet would need endless fiber. Companies laid far more than they needed. Orders stopped and Corning nearly collapsed.",
    lesson: "Even a real trend can create a bubble if everyone builds too much at once. Investors can lose almost everything even when the technology is real."
  },
  analystQuestions: [
    "How is today's AI data-center boom similar to the 2000 fiber boom? How is it different?",
    "Corning spends heavily on research. Why might that pay off over decades and not just years?",
    "Why did an old formula from the 1960s turn into a huge business in 2007?"
  ],
  verdictPrompt: "If you owned Corning in 2000, what would you have needed to believe to keep holding? Was that reasonable?"
},

OTIS: {
  ticker: "OTIS", name: "Otis Worldwide",
  tagline: "The company that made skyscrapers possible earns most of its profit fixing elevators.",
  founded: 1853, founders: "Elisha Otis", hq: "Farmington, Connecticut", listed: "NYSE, 2020 (spin-off)",
  timeline: [
    { year: 1853, event: "Elisha Otis invents a safety brake that stops an elevator if the rope breaks." },
    { year: 1854, event: "At a New York exhibition, he stands on a raised platform, has the rope cut, and the brake holds." },
    { year: 1857, event: "Installs the first public passenger elevator in a New York store." },
    { year: 1889, event: "Otis elevators carry visitors up the new Eiffel Tower." },
    { year: 1931, event: "Otis elevators serve the new Empire State Building." },
    { year: 1976, event: "United Technologies buys Otis." },
    { year: 2020, event: "Otis is spun off as its own public company again." }
  ],
  thenVsNow: {
    then: "An inventor solving a safety problem so people would trust elevators.",
    now: "The world's largest elevator company, with millions of elevators under service contracts."
  },
  moneyMap: ["Service and maintenance contracts (most of the profit)", "New elevator and escalator installations", "Modernizing old elevators"],
  rivals: ["Schindler (Switzerland)", "KONE (Finland)", "TK Elevator (private)"],
  turningPoint: {
    title: "Sell once, earn forever",
    story: "Otis often sells a new elevator at a low profit. Then the building signs a service contract that can last for decades.",
    lesson: "This is the 'install base' model: a product creates years of steady service revenue."
  },
  analystQuestions: [
    "Why does a slowdown in building construction hurt Otis less than you might expect?",
    "What other companies sell a product once and then earn money for years from service?",
    "Why would a building owner rarely switch elevator service companies?"
  ],
  verdictPrompt: "Explain to a younger student why fixing elevators can be a better business than building them."
},

KODK: {
  ticker: "KODK", name: "Eastman Kodak",
  tagline: "Kodak invented the digital camera, and the digital camera nearly destroyed Kodak.",
  founded: 1888, founders: "George Eastman", hq: "Rochester, New York", listed: "NYSE",
  timeline: [
    { year: 1888, event: "George Eastman sells the first Kodak camera with the slogan 'You press the button, we do the rest.'" },
    { year: 1900, event: "The Brownie camera sells for one dollar, bringing photography to everyday families." },
    { year: 1975, event: "Kodak engineer Steven Sasson builds the first digital camera." },
    { year: 1976, event: "Kodak sells most of the film and cameras bought in America." },
    { year: 2000, event: "Digital cameras begin replacing film quickly." },
    { year: 2004, event: "Kodak is removed from the Dow Jones Industrial Average." },
    { year: 2012, event: "Kodak files for bankruptcy. Shareholders of the old company lose their investment." },
    { year: 2013, event: "A much smaller Kodak comes out of bankruptcy, focused on commercial printing." }
  ],
  thenVsNow: {
    then: "One of America's most powerful brands, earning huge profits from film.",
    now: "A small printing and chemicals company. A new stock replaced the old one after bankruptcy."
  },
  moneyMap: ["Commercial printing equipment and plates", "Specialty chemicals and film", "Licensing its brand"],
  rivals: ["Fujifilm (Japan)", "XRX", "HPQ"],
  turningPoint: {
    title: "Protecting the old business",
    story: "Kodak earned so much from film that leaders feared digital cameras would hurt film sales. Its Japanese rival Fujifilm moved into new areas like medical imaging and survived.",
    lesson: "This is the innovator's dilemma: a company can fail by protecting its best product instead of replacing it."
  },
  analystQuestions: [
    "Kodak had the invention first. Why didn't that save it?",
    "What company today might be protecting an old product the way Kodak protected film?",
    "When a company goes bankrupt, why do bondholders usually get paid before stockholders?"
  ],
  verdictPrompt: "Write one warning sign from Kodak's story that you will check for in every company you research."
},

XRX: {
  ticker: "XRX", name: "Xerox Holdings",
  tagline: "It invented the copier and much of the modern computer, but others made the money.",
  founded: 1906, founders: "Haloid Company founders in Rochester; xerography invented by Chester Carlson", hq: "Norwalk, Connecticut", listed: "NYSE",
  timeline: [
    { year: 1906, event: "The Haloid Company starts making photographic paper in Rochester, New York." },
    { year: 1938, event: "Inventor Chester Carlson makes the first dry photocopy. More than 20 companies turn him down." },
    { year: 1947, event: "Haloid takes a chance and licenses Carlson's invention." },
    { year: 1959, event: "The Xerox 914 copier launches and becomes one of the best-selling products in business history." },
    { year: 1970, event: "Xerox opens PARC, a research lab that develops the laser printer, Ethernet networking and the point-and-click computer screen." },
    { year: 1979, event: "Steve Jobs visits PARC and sees ideas that later shape the Apple Macintosh." },
    { year: 1980, event: "Japanese companies like Canon start selling cheaper copiers and take market share." },
    { year: 2018, event: "A planned combination with Fujifilm collapses after a fight with activist investors." }
  ],
  thenVsNow: {
    then: "A small paper company that bet on one rejected inventor.",
    now: "A struggling printing and office services company in a world that prints less."
  },
  moneyMap: ["Leasing and servicing office printers", "Supplies like toner", "IT and document services"],
  rivals: ["HPQ", "Canon (Japan)", "Ricoh (Japan)"],
  turningPoint: {
    title: "Inventing is not the same as profiting",
    story: "Xerox scientists built many ideas behind today's computers. Leaders focused on copiers and did not turn those ideas into products.",
    lesson: "A company's value comes from what it sells, not only from what it invents."
  },
  analystQuestions: [
    "Why do you think Xerox leaders ignored PARC's computer ideas?",
    "Compare Xerox and Kodak. What pattern do you see?",
    "If fewer people print each year, what must Xerox do to survive?"
  ],
  verdictPrompt: "Would you invest in a company with brilliant inventions but weak sales? What would you need to see first?"
},

TPL: {
  ticker: "TPL", name: "Texas Pacific Land",
  tagline: "Created to pay a bankrupt railroad's debts, it became one of the best stocks of its era.",
  founded: 1888, founders: "Trustees for the Texas and Pacific Railway's bondholders", hq: "Dallas, Texas", listed: "NYSE",
  timeline: [
    { year: 1888, event: "After the Texas and Pacific Railway goes bankrupt, a trust is formed to hold its West Texas land for bondholders." },
    { year: 1900, event: "For decades the trust slowly sells land and buys back its own shares." },
    { year: 1920, event: "Oil is discovered in the Permian Basin. The trust begins earning royalties." },
    { year: 2010, event: "New drilling methods cause a Permian oil boom." },
    { year: 2017, event: "Starts a water business, selling and recycling water used in drilling." },
    { year: 2021, event: "Converts from a trust into a regular corporation." },
    { year: 2024, event: "Joins the S&P 500 index." }
  ],
  thenVsNow: {
    then: "Unwanted desert land used to repay angry bondholders.",
    now: "A landowner that collects oil royalties, water fees and fees for pipelines crossing its land, with very few employees."
  },
  moneyMap: ["Oil and gas royalties", "Water sales and recycling", "Easements (fees for pipelines and power lines)"],
  rivals: ["Other mineral royalty companies", "Permian landowners"],
  turningPoint: {
    title: "Worthless land becomes valuable",
    story: "For decades the land seemed nearly useless. New drilling technology suddenly made it one of the most valuable pieces of land in America.",
    lesson: "An asset's value depends on what can be done with it. Technology can change that."
  },
  analystQuestions: [
    "TPL does not drill wells. Why is collecting royalties less risky than drilling?",
    "What would happen to TPL if the world used much less oil?",
    "Why is TPL's profit margin so high compared to an oil company?"
  ],
  verdictPrompt: "Is TPL more like a landlord or an oil company? Explain how that changes its risks."
},

GE: {
  ticker: "GE", name: "GE Aerospace",
  tagline: "Once the most valuable company on Earth, it broke itself apart to survive.",
  founded: 1892, founders: "Thomas Edison's company merged with Thomson-Houston, arranged by J.P. Morgan", hq: "Evendale, Ohio", listed: "NYSE",
  timeline: [
    { year: 1892, event: "Edison General Electric merges with Thomson-Houston to form General Electric." },
    { year: 1896, event: "GE is one of the original companies in the Dow Jones Industrial Average." },
    { year: 1942, event: "Builds America's first jet engine." },
    { year: 1981, event: "Jack Welch becomes CEO and turns GE into a giant conglomerate, including a huge finance arm, GE Capital." },
    { year: 2000, event: "GE becomes the most valuable company in the world." },
    { year: 2008, event: "GE Capital is hit hard by the financial crisis. Warren Buffett invests to help." },
    { year: 2018, event: "Removed from the Dow. Cuts its dividend to one cent per quarter. Larry Culp becomes CEO." },
    { year: 2023, event: "Spins off GE HealthCare." },
    { year: 2024, event: "Spins off GE Vernova. What remains becomes GE Aerospace, a jet engine company." }
  ],
  thenVsNow: {
    then: "A sprawling conglomerate making light bulbs, TVs, power plants, jet engines and loans.",
    now: "A focused jet engine company that earns much of its profit servicing engines for decades."
  },
  moneyMap: ["Selling jet engines to plane makers", "Spare parts and engine service (most of the profit)", "Military engines"],
  rivals: ["RTX (Pratt & Whitney)", "Rolls-Royce (UK)", "Safran (France)"],
  turningPoint: {
    title: "Too big to understand",
    story: "GE's finance arm grew so large that investors could not see the risks. When the crisis hit, the whole company was in danger.",
    lesson: "If you cannot understand how a company makes money, you cannot judge its risks."
  },
  analystQuestions: [
    "Why might a company be worth more split into pieces than as one giant?",
    "GE Aerospace earns more from servicing engines than selling them. Which other company in this batch works the same way?",
    "What mistakes did GE make with debt and its finance business?"
  ],
  verdictPrompt: "Was breaking up GE the right decision? Use the timeline as evidence."
},

TXN: {
  ticker: "TXN", name: "Texas Instruments",
  tagline: "An oil-exploration company that helped invent the computer chip.",
  founded: 1930, founders: "Founded as Geophysical Service Inc.; later led by Erik Jonsson, Cecil Green and Eugene McDermott", hq: "Dallas, Texas", listed: "NYSE, later Nasdaq",
  timeline: [
    { year: 1930, event: "Geophysical Service Inc. starts using sound waves to find oil underground." },
    { year: 1951, event: "Renamed Texas Instruments as electronics becomes its main business." },
    { year: 1954, event: "Makes the first commercial silicon transistor and helps launch the first transistor radio." },
    { year: 1958, event: "Engineer Jack Kilby builds the first integrated circuit. He later wins the Nobel Prize." },
    { year: 1967, event: "TI engineers build an early handheld calculator." },
    { year: 1990, event: "TI graphing calculators begin to dominate math classrooms." },
    { year: 2010, event: "Focuses on analog chips and builds its own large chip factories in the United States." }
  ],
  thenVsNow: {
    then: "An oil-services company using electronics to search for oil.",
    now: "A leader in analog and embedded chips used in cars, factories and devices. It returns much of its cash through dividends."
  },
  moneyMap: ["Analog chips (power, signals)", "Embedded processors", "Calculators (small part of sales)"],
  rivals: ["ADI", "MCHP", "NXPI"],
  turningPoint: {
    title: "Choosing boring chips",
    story: "TI left the race for flashy phone processors and focused on thousands of simple analog chips that last for years in many products.",
    lesson: "Choosing where not to compete can be as important as choosing where to compete."
  },
  analystQuestions: [
    "Why might owning your own chip factories be both a strength and a risk?",
    "Analog chips stay in products for 10+ years. Why is that good for TI?",
    "TI spent heavily on new factories. How could that hurt profits in the short run?"
  ],
  verdictPrompt: "Compare TI to a fast-growing AI chip company. Which would you hold for 20 years? Why?"
},

SONY: {
  ticker: "SONY", name: "Sony Group",
  tagline: "Two engineers started in a bombed-out building and built the Walkman and PlayStation.",
  founded: 1946, founders: "Masaru Ibuka and Akio Morita", hq: "Tokyo, Japan", listed: "NYSE, 1970 (first Japanese company listed there)",
  timeline: [
    { year: 1946, event: "Masaru Ibuka and Akio Morita start Tokyo Tsushin Kogyo in a damaged Tokyo department store." },
    { year: 1955, event: "Releases its first transistor radio." },
    { year: 1958, event: "Changes its name to Sony, easy to say in any language." },
    { year: 1968, event: "Launches the Trinitron color TV." },
    { year: 1975, event: "Launches Betamax videotape. It later loses the format war to VHS." },
    { year: 1979, event: "The Walkman makes music portable." },
    { year: 1994, event: "PlayStation launches in Japan." },
    { year: 2012, event: "After years of losses in TVs and electronics, a turnaround begins." },
    { year: 2025, event: "Spins off its financial services business to focus on games, music and image sensors." }
  ],
  thenVsNow: {
    then: "A tiny radio repair and electronics shop in postwar Japan.",
    now: "An entertainment and technology company: PlayStation, music, camera sensors inside many smartphones, and electronics."
  },
  moneyMap: ["Game consoles, games and online subscriptions", "Music publishing and recordings", "Image sensors for phones and cars", "Electronics"],
  rivals: ["Microsoft (Xbox)", "Nintendo", "Samsung (sensors)"],
  turningPoint: {
    title: "The Betamax lesson",
    story: "Betamax had better picture quality, but VHS tapes recorded longer and more companies supported them. VHS won.",
    lesson: "The best product does not always win. Partners, price and convenience matter."
  },
  analystQuestions: [
    "Sony sells PlayStation consoles at a low profit. Where does it make the real money?",
    "Why is selling camera sensors to rival phone makers a smart business?",
    "What does Sony's 2012 turnaround teach about cutting weak businesses?"
  ],
  verdictPrompt: "Which Sony business would you bet on most for the next 10 years? Defend it."
},

TEVA: {
  ticker: "TEVA", name: "Teva Pharmaceutical Industries",
  tagline: "From a small Jerusalem medicine distributor to a giant, then nearly crushed by debt.",
  founded: 1901, founders: "Salomon, Levin and Elstein", hq: "Tel Aviv, Israel (U.S. hub in New Jersey)", listed: "NYSE",
  timeline: [
    { year: 1901, event: "A small wholesale medicine business opens in Jerusalem." },
    { year: 1976, event: "Several Israeli drug companies merge to form Teva. Eli Hurvitz leads its growth." },
    { year: 1984, event: "A new U.S. law makes it easier to sell generic drugs. Teva expands in America." },
    { year: 1996, event: "Copaxone, a Teva-developed multiple sclerosis drug, wins U.S. approval and becomes a major profit source." },
    { year: 2016, event: "Teva buys Allergan's generic business for about 40 billion dollars, mostly with borrowed money." },
    { year: 2017, event: "Generic drug prices fall, Copaxone faces competition and the stock collapses. Teva suspends its dividend and cuts jobs." },
    { year: 2023, event: "New CEO Richard Francis launches a 'Pivot to Growth' plan focused on new medicines and lower debt." }
  ],
  thenVsNow: {
    then: "A small importer of medicines in Jerusalem.",
    now: "One of the world's largest generic drug makers, slowly paying down debt and adding new branded medicines."
  },
  moneyMap: ["Generic medicines (copies of drugs after patents expire)", "Branded specialty medicines", "Active ingredients sold to other drug makers"],
  rivals: ["Viatris", "Sandoz (Switzerland)", "Sun Pharma (India)"],
  turningPoint: {
    title: "Buying at the top",
    story: "Teva made its biggest purchase just before generic drug prices dropped. The debt stayed while profits shrank.",
    lesson: "A big acquisition paid for with debt can turn a small problem into a crisis."
  },
  analystQuestions: [
    "Why do generic drugs usually have lower profit margins than brand-name drugs?",
    "How does heavy debt make a company less flexible when trouble hits?",
    "What signs would show you that Teva's turnaround is working?"
  ],
  verdictPrompt: "Would you invest in a company recovering from a debt crisis? What evidence would you need first?"
},

CHKP: {
  ticker: "CHKP", name: "Check Point Software Technologies",
  tagline: "A 25-year-old in Israel invented the modern firewall.",
  founded: 1993, founders: "Gil Shwed, Marius Nacht and Shlomo Kramer", hq: "Tel Aviv, Israel", listed: "Nasdaq, 1996",
  timeline: [
    { year: 1993, event: "Gil Shwed, Marius Nacht and Shlomo Kramer found Check Point in Ramat Gan." },
    { year: 1994, event: "Releases FireWall-1, one of the first easy-to-use firewalls." },
    { year: 1996, event: "Goes public on the Nasdaq." },
    { year: 2000, event: "Becomes one of the most valuable Israeli companies as the internet grows." },
    { year: 2010, event: "Rivals like Palo Alto Networks start growing faster." },
    { year: 2024, event: "Gil Shwed hands the CEO role to Nadav Zafrir and becomes executive chairman." }
  ],
  thenVsNow: {
    then: "A startup selling one product to protect company networks.",
    now: "A large, very profitable security company that grows slowly and buys back lots of its own shares."
  },
  moneyMap: ["Firewall hardware and software", "Security subscriptions and updates", "Cloud and email security"],
  rivals: ["PANW", "FTNT", "CRWD"],
  turningPoint: {
    title: "Profitable but slower",
    story: "Check Point has very high profit margins. Investors still often value faster-growing rivals more highly.",
    lesson: "The market pays for growth, not only profit. Fast growers often trade at much higher prices compared to their earnings."
  },
  analystQuestions: [
    "Why might investors pay more for a fast-growing company that earns less?",
    "Check Point buys back shares instead of paying a dividend. How does that reward owners?",
    "What could a new CEO change to speed up growth?"
  ],
  verdictPrompt: "Would you rather own a slow, very profitable company or a fast, barely profitable one? Explain."
},

MBLY: {
  ticker: "MBLY", name: "Mobileye Global",
  tagline: "The Jerusalem company teaching cars to see.",
  founded: 1999, founders: "Professor Amnon Shashua and Ziv Aviram", hq: "Jerusalem, Israel", listed: "NYSE 2014, Nasdaq 2022",
  timeline: [
    { year: 1999, event: "Professor Amnon Shashua and Ziv Aviram found Mobileye to help cars understand what a single camera sees." },
    { year: 2007, event: "Its chips appear in production cars for driver-assist safety features." },
    { year: 2014, event: "Goes public on the NYSE in a large Israeli IPO." },
    { year: 2016, event: "Ends its partnership with Tesla after a disagreement over safety." },
    { year: 2017, event: "Intel buys Mobileye for about 15 billion dollars." },
    { year: 2022, event: "Intel sells part of Mobileye back to the public on the Nasdaq while keeping control." },
    { year: 2024, event: "The stock falls as carmakers slow their orders." }
  ],
  thenVsNow: {
    then: "A research idea from Hebrew University.",
    now: "A leading supplier of driver-assist chips used in many millions of cars, working toward self-driving systems."
  },
  moneyMap: ["EyeQ chips for driver-assist features", "Advanced driving systems sold to automakers", "Self-driving technology development"],
  rivals: ["Nvidia (auto chips)", "Qualcomm", "Carmakers building their own systems"],
  turningPoint: {
    title: "Same company, two IPOs",
    story: "Mobileye went public, was bought by Intel, then went public again. Its value has changed greatly each time.",
    lesson: "A company's price depends on what investors expect, and expectations can rise and fall fast."
  },
  analystQuestions: [
    "What is the risk if a large carmaker decides to build its own vision system?",
    "Why does having a controlling owner like Intel matter to small shareholders?",
    "Self-driving cars have been 'a few years away' for a long time. How should an investor handle that?"
  ],
  verdictPrompt: "Would you invest based on today's driver-assist business or the self-driving dream? Explain your choice."
},

ARM: {
  ticker: "ARM", name: "Arm Holdings",
  tagline: "12 engineers in a barn designed the chips inside almost every phone.",
  founded: 1990, founders: "A joint venture of Acorn Computers, Apple and VLSI Technology", hq: "Cambridge, England", listed: "Nasdaq, 2023",
  timeline: [
    { year: 1990, event: "Arm starts with 12 engineers working in a converted barn near Cambridge." },
    { year: 1993, event: "Its chip design powers Apple's Newton handheld computer." },
    { year: 1998, event: "Goes public in London and New York." },
    { year: 2007, event: "The iPhone uses an Arm-based chip. Smartphones make Arm designs everywhere." },
    { year: 2016, event: "Japan's SoftBank buys Arm for about 32 billion dollars." },
    { year: 2022, event: "Nvidia's plan to buy Arm is canceled after regulators object." },
    { year: 2023, event: "Arm goes public again on the Nasdaq." }
  ],
  thenVsNow: {
    then: "A tiny team designing a power-saving chip for a struggling computer maker.",
    now: "The designer of the chip architecture in nearly all smartphones, moving into laptops, cars and data centers."
  },
  moneyMap: ["License fees to use Arm designs", "Royalties on every chip shipped", "Higher-priced newest designs"],
  rivals: ["Intel and AMD (x86 chips)", "RISC-V (free, open design)"],
  turningPoint: {
    title: "Selling ideas, not chips",
    story: "Arm never manufactures chips. It designs them and collects a small royalty on billions of chips other companies make.",
    lesson: "A royalty business can grow without building factories, but each sale earns only a small amount."
  },
  analystQuestions: [
    "Why might a free open design like RISC-V threaten Arm?",
    "How could Arm earn more per chip without selling more chips?",
    "SoftBank owns most of Arm. How could that affect regular shareholders?"
  ],
  verdictPrompt: "Arm's stock is priced for big growth. List what must go right for owners to do well."
},

NOK: {
  ticker: "NOK", name: "Nokia",
  tagline: "Paper, rubber boots, phones, and now networks: a company that keeps reinventing itself.",
  founded: 1865, founders: "Fredrik Idestam", hq: "Espoo, Finland", listed: "NYSE (as a U.S. listing)",
  timeline: [
    { year: 1865, event: "Fredrik Idestam opens a paper mill on the Nokianvirta river in Finland." },
    { year: 1967, event: "Merges with rubber and cable companies. It makes tires, boots, cables and electronics." },
    { year: 1992, event: "New CEO Jorma Ollila decides to focus on mobile phones and networks." },
    { year: 1998, event: "Becomes the world's largest maker of mobile phones." },
    { year: 2007, event: "Apple's iPhone arrives. Nokia is slow to respond to touchscreens and apps." },
    { year: 2011, event: "CEO Stephen Elop warns staff the company is on a 'burning platform' and partners with Microsoft." },
    { year: 2014, event: "Sells its phone business to Microsoft." },
    { year: 2016, event: "Buys Alcatel-Lucent and becomes a major network equipment maker." }
  ],
  thenVsNow: {
    then: "The world's phone king, found in nearly every pocket.",
    now: "A builder of the networks that phones connect to, plus a valuable patent library."
  },
  moneyMap: ["Mobile network equipment", "Fiber and internet networks", "Patent licensing to phone makers"],
  rivals: ["ERIC", "Huawei (China, private)", "Samsung networks"],
  turningPoint: {
    title: "When the king falls",
    story: "In 2007 Nokia sold more phones than anyone. Within a few years its phone business was nearly gone.",
    lesson: "Being number one today does not protect a company from a better product tomorrow."
  },
  analystQuestions: [
    "Why did Nokia's huge size not help it against the iPhone?",
    "How can a company earn money from patents without selling products?",
    "Nokia has reinvented itself several times. Is that a strength or a sign of trouble?"
  ],
  verdictPrompt: "Name a market leader today that could face its own 'iPhone moment.' Explain the threat."
},

BKNG: {
  ticker: "BKNG", name: "Booking Holdings",
  tagline: "It fell 99 percent in the dot-com crash, then a small purchase made it a giant.",
  founded: 1997, founders: "Jay Walker", hq: "Norwalk, Connecticut", listed: "Nasdaq, 1999",
  timeline: [
    { year: 1997, event: "Jay Walker starts Priceline, where travelers 'name their own price' for flights and hotels." },
    { year: 1999, event: "Priceline's IPO soars during the dot-com boom." },
    { year: 2000, event: "The dot-com bubble bursts. The stock loses about 99 percent of its value." },
    { year: 2005, event: "Buys Booking.com, a small Dutch hotel website, for about 133 million dollars." },
    { year: 2007, event: "Buys Agoda, a hotel booking site in Asia." },
    { year: 2014, event: "Buys OpenTable, a restaurant reservation service." },
    { year: 2018, event: "Renames itself Booking Holdings because Booking.com had become its biggest business." },
    { year: 2020, event: "Travel stops during the pandemic. The company survives and recovers." }
  ],
  thenVsNow: {
    then: "A flashy dot-com idea selling cheap plane tickets.",
    now: "The largest online travel company in the world, mostly from hotel bookings in Europe and Asia."
  },
  moneyMap: ["Commissions from hotels for each booking", "Payments and fees on travel bookings", "Advertising (KAYAK)", "Restaurant reservations (OpenTable)"],
  rivals: ["Expedia", "Airbnb", "Google travel search"],
  turningPoint: {
    title: "The 133-million-dollar purchase",
    story: "Booking.com was tiny when Priceline bought it. It grew into one of the best acquisitions in internet history.",
    lesson: "Sometimes a company's future comes from a small bet, not its original idea."
  },
  analystQuestions: [
    "Why do hotels pay Booking a commission instead of only selling rooms on their own websites?",
    "What could happen if Google or AI assistants started booking hotels directly?",
    "What would you have needed to believe to buy Priceline after its 99 percent crash?"
  ],
  verdictPrompt: "Most dot-com stocks never recovered. What made Priceline different?"
},

DPZ: {
  ticker: "DPZ", name: "Domino's Pizza",
  tagline: "A Michigan pizza shop that admitted its pizza was bad and became a tech company.",
  founded: 1960, founders: "Tom Monaghan and his brother James", hq: "Ann Arbor, Michigan", listed: "NYSE, 2004",
  timeline: [
    { year: 1960, event: "Tom and James Monaghan buy a small pizza shop in Ypsilanti, Michigan." },
    { year: 1961, event: "James trades his half of the business to Tom for a used Volkswagen Beetle." },
    { year: 1965, event: "The shop is renamed Domino's Pizza." },
    { year: 1993, event: "Ends its '30 minutes or it's free' guarantee after accidents and lawsuits involving drivers." },
    { year: 1998, event: "Tom Monaghan sells most of the company to Bain Capital." },
    { year: 2004, event: "Goes public on the NYSE." },
    { year: 2008, event: "Launches the online Pizza Tracker." },
    { year: 2009, event: "Admits in national ads that customers thought its pizza tasted bad, then remakes the recipe." },
    { year: 2017, event: "Its stock has risen more than many famous tech stocks since 2008." }
  ],
  thenVsNow: {
    then: "One shop near Eastern Michigan University delivering to students.",
    now: "The world's largest pizza company, with most orders placed digitally and nearly all stores owned by franchisees."
  },
  moneyMap: ["Royalties and fees from franchise stores", "Selling dough and supplies to franchisees", "A small number of company-owned stores"],
  rivals: ["Pizza Hut (YUM)", "Papa John's", "Food delivery apps"],
  turningPoint: {
    title: "Honesty as a strategy",
    story: "In 2009 CEO Patrick Doyle aired ads admitting the pizza was bad. Domino's fixed the recipe and invested in ordering technology. Sales grew for years.",
    lesson: "Admitting a problem openly can rebuild trust. Fixing the product matters more than advertising."
  },
  analystQuestions: [
    "Why does Domino's like having franchisees own the stores?",
    "How do delivery apps both help and threaten Domino's?",
    "Domino's took on a lot of debt. Why can a steady franchise business handle more debt than a risky one?"
  ],
  verdictPrompt: "Is Domino's a restaurant company or a technology company? Make your case."
},

MNST: {
  ticker: "MNST", name: "Monster Beverage",
  tagline: "A small juice company turned into one of the best-performing stocks in history.",
  founded: 1935, founders: "Hubert Hansen; transformed by Rodney Sacks and Hilton Schlosberg", hq: "Corona, California", listed: "Nasdaq",
  timeline: [
    { year: 1935, event: "Hubert Hansen and his sons sell fresh juice in Los Angeles." },
    { year: 1990, event: "Rodney Sacks and Hilton Schlosberg, businessmen from South Africa, buy Hansen's for about 14.6 million dollars." },
    { year: 2002, event: "Launches Monster Energy." },
    { year: 2012, event: "Changes its name to Monster Beverage." },
    { year: 2015, event: "Coca-Cola buys a large stake. Coke's bottlers start distributing Monster worldwide." },
    { year: 2023, event: "Expands into new drinks to keep growing." }
  ],
  thenVsNow: {
    then: "A small, slow-growing juice and soda brand.",
    now: "One of the largest energy drink companies in the world, sold through Coca-Cola's distribution network."
  },
  moneyMap: ["Monster Energy drinks", "Other energy brands", "International sales growing fastest"],
  rivals: ["Red Bull (private)", "CELH", "PepsiCo energy brands"],
  turningPoint: {
    title: "The Coca-Cola partnership",
    story: "Monster traded some brands to Coca-Cola for Coke's other energy drinks and access to Coke's bottlers in many countries.",
    lesson: "The right distribution partner can take a product to the whole world faster than building it alone."
  },
  analystQuestions: [
    "Energy drinks are criticized for their caffeine. How could health rules or tastes become a risk?",
    "Why would Coca-Cola want to own part of Monster instead of beating it?",
    "Monster carries almost no debt. How does that help in hard times?"
  ],
  verdictPrompt: "Monster had one hit product. Is relying on one product a risk worth taking? Explain."
},

NUE: {
  ticker: "NUE", name: "Nucor",
  tagline: "A failing company that beat the steel giants by thinking small.",
  founded: 1905, founders: "Roots in Ransom Olds's REO Motor Car Company; built by Ken Iverson", hq: "Charlotte, North Carolina", listed: "NYSE",
  timeline: [
    { year: 1905, event: "Ransom Olds founds REO Motor Car Company, the distant ancestor of Nucor." },
    { year: 1955, event: "After many mergers the company becomes Nuclear Corporation of America, a struggling collection of businesses." },
    { year: 1965, event: "Ken Iverson becomes president and focuses on its small steel joist business." },
    { year: 1969, event: "Opens its first mini-mill, melting scrap steel in an electric furnace." },
    { year: 1972, event: "Renames itself Nucor." },
    { year: 1989, event: "Opens the first thin-slab mill to make flat steel, entering the big companies' most profitable market." },
    { year: 2010, event: "Becomes the largest U.S. steel producer." }
  ],
  thenVsNow: {
    then: "A struggling mix of unrelated companies close to failure.",
    now: "America's largest steelmaker, using recycled scrap and electric furnaces."
  },
  moneyMap: ["Steel for buildings, cars and machines", "Steel products like joists and decking", "Raw materials including scrap recycling"],
  rivals: ["STLD", "CLF", "Imported steel"],
  turningPoint: {
    title: "Starting at the bottom",
    story: "Nucor's mini-mills began with cheap, low-value steel that big companies were happy to give up. Then Nucor moved up into better products.",
    lesson: "Disruptors often start where leaders are not looking. This story is a famous example in business schools."
  },
  analystQuestions: [
    "Steel prices go up and down with the economy. How does that affect Nucor's profits?",
    "Nucor pays workers bonuses based on production. How could this help and how could it hurt?",
    "How do tariffs on imported steel help Nucor? Who pays for them?"
  ],
  verdictPrompt: "When is the best time to buy a cyclical company like Nucor: when profits are high or low? Explain."
},

FAST: {
  ticker: "FAST", name: "Fastenal",
  tagline: "A dream of selling nuts and bolts from vending machines that came true 40 years later.",
  founded: 1967, founders: "Bob Kierlin and friends", hq: "Winona, Minnesota", listed: "Nasdaq, 1987",
  timeline: [
    { year: 1967, event: "Bob Kierlin and four friends start Fastenal in Winona, Minnesota with about 31,000 dollars." },
    { year: 1968, event: "The vending machine idea does not work with the technology of the time, so they open a store." },
    { year: 1987, event: "Goes public. It keeps opening stores in small towns across America." },
    { year: 2008, event: "Industrial vending machines finally become practical. Fastenal places them inside customer factories." },
    { year: 2015, event: "Builds 'Onsite' locations inside large customers' buildings." },
    { year: 2020, event: "Delivers safety supplies during the pandemic." }
  ],
  thenVsNow: {
    then: "One store in a small town selling screws and bolts.",
    now: "A huge industrial supplier with machines and staff inside thousands of customer factories."
  },
  moneyMap: ["Fasteners (nuts, bolts, screws)", "Safety supplies", "Tools and factory supplies through vending machines and onsite stores"],
  rivals: ["GWW", "MSC Industrial", "Amazon Business"],
  turningPoint: {
    title: "An idea too early",
    story: "The vending idea failed in 1967 because the technology was not ready. Fastenal kept the dream and used it four decades later.",
    lesson: "A good idea at the wrong time can fail. Timing and technology matter."
  },
  analystQuestions: [
    "Why would a factory let a supplier put vending machines inside its building?",
    "How can Amazon threaten a company like Fastenal? Why might it not?",
    "Why does Fastenal's stock follow the health of American factories?"
  ],
  verdictPrompt: "Explain why a 'boring' business like Fastenal produced better returns than many exciting companies."
},

SCHW: {
  ticker: "SCHW", name: "Charles Schwab",
  tagline: "It made investing cheap for regular people. So how does free trading make money?",
  founded: 1971, founders: "Charles R. Schwab", hq: "Westlake, Texas", listed: "NYSE, 1987",
  timeline: [
    { year: 1971, event: "Charles Schwab starts an investment newsletter and brokerage in San Francisco." },
    { year: 1975, event: "The government ends fixed trading commissions. Schwab becomes a discount broker charging far less." },
    { year: 1983, event: "Bank of America buys Schwab." },
    { year: 1987, event: "Charles Schwab buys his company back and takes it public, months before the October stock market crash." },
    { year: 1996, event: "Launches online trading." },
    { year: 2019, event: "Cuts stock trading commissions to zero." },
    { year: 2020, event: "Buys rival TD Ameritrade." },
    { year: 2023, event: "Rising interest rates cause losses on its bond holdings. Customers move cash and the stock drops sharply." }
  ],
  thenVsNow: {
    then: "A small newsletter and broker fighting high Wall Street fees.",
    now: "One of America's largest investment firms with tens of millions of accounts."
  },
  moneyMap: ["Interest earned on customers' cash (the biggest source)", "Fees from funds and advice", "Trading-related revenue"],
  rivals: ["IBKR", "HOOD", "Fidelity (private)", "Vanguard (private)"],
  turningPoint: {
    title: "Nothing is free",
    story: "When trades became free, Schwab still made money by earning interest on the cash sitting in customer accounts.",
    lesson: "When a service is free, ask how the company really makes money. You may be part of the product."
  },
  analystQuestions: [
    "Why does Schwab often earn more when interest rates are higher?",
    "What went wrong in 2023 when Schwab held long-term bonds while rates rose?",
    "Compare Schwab and Robinhood. Which customers does each want?"
  ],
  verdictPrompt: "If you ran Schwab, how would you keep customers' trust after 2023?"
},

CVNA: {
  ticker: "CVNA", name: "Carvana",
  tagline: "It fell about 99 percent, then rose dramatically. Was it a great company or a lucky survivor?",
  founded: 2012, founders: "Ernie Garcia III", hq: "Tempe, Arizona", listed: "NYSE, 2017",
  timeline: [
    { year: 2012, event: "Ernie Garcia III starts Carvana as part of his father's used-car company, DriveTime." },
    { year: 2015, event: "Opens its first multistory car 'vending machine' tower." },
    { year: 2017, event: "Goes public." },
    { year: 2021, event: "Used-car prices soar during the pandemic. The stock hits record highs." },
    { year: 2022, event: "Buys ADESA's car auction business with borrowed money. Rates rise, sales fall, and the stock drops about 99 percent." },
    { year: 2023, event: "Makes a deal with lenders to reduce its debt burden and cuts costs." },
    { year: 2024, event: "Becomes profitable and the stock rises sharply. Critics still question its accounting and related-party deals." }
  ],
  thenVsNow: {
    then: "A startup selling used cars online with home delivery.",
    now: "A major online used-car seller that survived a near-collapse, still debated by investors."
  },
  moneyMap: ["Selling used cars", "Car loans to buyers (often sold to investors)", "Extended warranties and add-ons", "Car auction services"],
  rivals: ["KMX", "Car dealers", "Online sellers"],
  turningPoint: {
    title: "Survivorship bias",
    story: "Carvana's comeback made headlines. But many companies that fall 99 percent never come back, and nobody writes about them.",
    lesson: "Survivorship bias means we only see the winners. One comeback does not prove that buying crashed stocks is smart."
  },
  analystQuestions: [
    "How did borrowed money make Carvana's 2022 problems much worse?",
    "Why should investors care when a company does business with its founder's family?",
    "Carvana's loans are sold to investors. What happens if many buyers stop paying their car loans?"
  ],
  verdictPrompt: "Was buying Carvana in late 2022 wise or lucky? Explain the difference."
}

});
