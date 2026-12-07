// Investor Academy - Explore tracks (Time Machine, Hall of Fame, Money Skills, Case Files)
// Load with a <script> tag after content.js. Sets window.IA_EXPLORE.
window.IA_EXPLORE=[
 {
  "id": "time_machine",
  "title": "Market Time Machine",
  "icon": "🕰️",
  "blurb": "Travel back to famous market moments, make your choice, and see what really happened.",
  "unlock": "always",
  "items": [
   {
    "id": "tm1929",
    "title": "1929: The Great Crash",
    "icon": "🕰️",
    "cards": [
     {
      "title": "The setting",
      "body": "It is September 1929. Stocks have soared for years. Many people bought shares with borrowed money, putting down as little as 10% of the price and borrowing the rest. Everyone seems to be getting rich."
     },
     {
      "title": "Your situation",
      "body": "You have $10,000 in stocks, and a broker offers to lend you $40,000 more so you can own $50,000 of stock. 'Prices only go up,' he says."
     }
    ],
    "choice": {
     "question": "What do you do?",
     "options": [
      {
       "text": "Borrow the $40,000 and buy more",
       "result": "The Dow fell about 89% from 1929 to 1932. Your $50,000 of stock fell to about $5,500, but you still owed $40,000. You were wiped out and deeply in debt."
      },
      {
       "text": "Keep my $10,000 invested without borrowing",
       "result": "Your stocks fell about 89% to roughly $1,100. Painful, but you owed nothing. The Dow did not regain its 1929 high until 1954, about 25 years later."
      },
      {
       "text": "Move half to cash",
       "result": "You kept $5,000 safe and your stock half fell to about $550. You survived and had cash to invest when prices were very low."
      }
     ]
    },
    "quiz": [
     {
      "id": "tm1q1",
      "kind": "choice",
      "prompt": "Why were so many investors wiped out in 1929?",
      "choices": [
       {
        "id": "a",
        "text": "They used borrowed money"
       },
       {
        "id": "b",
        "text": "They owned index funds"
       },
       {
        "id": "c",
        "text": "They held cash"
       },
       {
        "id": "d",
        "text": "They diversified"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Borrowing magnified their losses beyond what they had."
      }
     },
     {
      "id": "tm1q2",
      "kind": "choice",
      "prompt": "How long did the Dow take to regain its 1929 high?",
      "choices": [
       {
        "id": "a",
        "text": "About 2 years"
       },
       {
        "id": "b",
        "text": "About 10 years"
       },
       {
        "id": "c",
        "text": "About 25 years"
       },
       {
        "id": "d",
        "text": "It never did"
       }
      ],
      "key": {
       "correct": "c",
       "explanation": "It regained its high in 1954."
      }
     }
    ],
    "task": {
     "prompt": "Investor Academy bans margin (borrowed money). After this trip to 1929, explain why that rule exists and whether you agree with it.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "tm1973",
    "title": "1973: Oil Shock and Inflation",
    "icon": "⛽",
    "cards": [
     {
      "title": "The setting",
      "body": "It is 1973. A group of oil-producing countries cuts off oil shipments to the U.S. Gasoline prices jump, lines form at gas stations, and prices of almost everything rise quickly. This is inflation."
     },
     {
      "title": "Your situation",
      "body": "The popular 'Nifty Fifty' stocks, famous companies investors said you could buy at any price, have very high P/E ratios."
     }
    ],
    "choice": {
     "question": "What do you do?",
     "options": [
      {
       "text": "Keep buying the Nifty Fifty at any price",
       "result": "From 1973 to 1974 the S and P 500 fell about 48%, and many Nifty Fifty stocks fell far more. Great companies bought at crazy prices can still be bad investments."
      },
      {
       "text": "Look for solid companies at low P/E ratios",
       "result": "Patient value investors who bought in 1974 were rewarded over the next decade."
      },
      {
       "text": "Hold cash",
       "result": "Cash was safe from the crash, but high inflation shrank what that cash could buy every year."
      }
     ]
    },
    "quiz": [
     {
      "id": "tm6q1",
      "kind": "choice",
      "prompt": "What is inflation?",
      "choices": [
       {
        "id": "a",
        "text": "Prices of goods rising over time"
       },
       {
        "id": "b",
        "text": "Stock prices falling"
       },
       {
        "id": "c",
        "text": "A company's profit"
       },
       {
        "id": "d",
        "text": "A bank failure"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Inflation means each dollar buys less."
      }
     },
     {
      "id": "tm6q2",
      "kind": "choice",
      "prompt": "What was the Nifty Fifty lesson?",
      "choices": [
       {
        "id": "a",
        "text": "Even great companies can be bad investments at too high a price"
       },
       {
        "id": "b",
        "text": "Always buy famous companies"
       },
       {
        "id": "c",
        "text": "P/E doesn't matter"
       },
       {
        "id": "d",
        "text": "Never invest during inflation"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Price matters."
      }
     }
    ],
    "task": {
     "prompt": "Connect the Nifty Fifty to your P/E lesson. Explain why buying a wonderful company at a terrible price can still lose money.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "tm1987",
    "title": "1987: Black Monday",
    "icon": "📉",
    "cards": [
     {
      "title": "The setting",
      "body": "It is October 1987. Stocks have risen strongly all year. On Monday, October 19, something shocking happens: the Dow falls 22.6% in a single day, still the largest one-day percentage drop in its history."
     },
     {
      "title": "Your situation",
      "body": "Your $10,000 portfolio is suddenly worth about $7,700. The news is full of comparisons to 1929."
     }
    ],
    "choice": {
     "question": "What do you do on Tuesday morning?",
     "options": [
      {
       "text": "Sell everything before it gets worse",
       "result": "You locked in a 23% loss. The market did not repeat 1929. It regained its pre-crash level in about two years, and you were not there for it."
      },
      {
       "text": "Hold and wait",
       "result": "Within about two years the market was back above its pre-crash level, and the 1990s brought one of the strongest stretches in history."
      },
      {
       "text": "Use my cash to buy good companies at lower prices",
       "result": "Investors who bought calmly after the crash did very well over the following decade."
      }
     ]
    },
    "quiz": [
     {
      "id": "tm2q1",
      "kind": "choice",
      "prompt": "How much did the Dow fall on Black Monday?",
      "choices": [
       {
        "id": "a",
        "text": "About 5%"
       },
       {
        "id": "b",
        "text": "About 22.6%"
       },
       {
        "id": "c",
        "text": "About 50%"
       },
       {
        "id": "d",
        "text": "About 89%"
       }
      ],
      "key": {
       "correct": "b",
       "explanation": "22.6% in one day."
      }
     },
     {
      "id": "tm2q2",
      "kind": "choice",
      "prompt": "What was the lesson of 1987 for patient investors?",
      "choices": [
       {
        "id": "a",
        "text": "A huge one-day crash doesn't always mean a long depression"
       },
       {
        "id": "b",
        "text": "Always sell after a big drop"
       },
       {
        "id": "c",
        "text": "Stocks never recover"
       },
       {
        "id": "d",
        "text": "Never invest in October"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "The market recovered in about two years."
      }
     }
    ],
    "task": {
     "prompt": "Why do you think so many people compared 1987 to 1929? What was different about the two crashes, and what does that teach you about judging a crash by its first day?",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "tm2000",
    "title": "2000: The Dot-Com Bubble",
    "icon": "💻",
    "cards": [
     {
      "title": "The setting",
      "body": "It is early 2000. The internet is changing everything. Companies with '.com' in their name are soaring, even ones that have never made a profit. A pet-supply website called Pets.com is famous for its ads."
     },
     {
      "title": "Your situation",
      "body": "A friend tells you, 'Old companies are dead. Put everything in internet stocks.' The tech-heavy Nasdaq has roughly quintupled in five years."
     }
    ],
    "choice": {
     "question": "What do you do?",
     "options": [
      {
       "text": "Go all in on internet stocks",
       "result": "The Nasdaq fell about 78% from 2000 to 2002. Pets.com shut down in 2000, less than a year after its IPO. The Nasdaq did not regain its 2000 high until 2015."
      },
      {
       "text": "Buy only internet companies that actually make a profit",
       "result": "Even profitable tech fell hard, but many survived and some, like Amazon later and Microsoft, eventually grew far larger. Companies with no profits mostly vanished."
      },
      {
       "text": "Stay diversified across many sectors",
       "result": "Boring companies like food makers and banks held up far better. Diversified investors were hurt much less."
      }
     ]
    },
    "quiz": [
     {
      "id": "tm3q1",
      "kind": "choice",
      "prompt": "How far did the Nasdaq fall in the dot-com crash?",
      "choices": [
       {
        "id": "a",
        "text": "About 20%"
       },
       {
        "id": "b",
        "text": "About 50%"
       },
       {
        "id": "c",
        "text": "About 78%"
       },
       {
        "id": "d",
        "text": "About 99%"
       }
      ],
      "key": {
       "correct": "c",
       "explanation": "About 78%."
      }
     },
     {
      "id": "tm3q2",
      "kind": "choice",
      "prompt": "What was the main mistake of the bubble?",
      "choices": [
       {
        "id": "a",
        "text": "Paying any price for exciting stories with no profits"
       },
       {
        "id": "b",
        "text": "Owning food companies"
       },
       {
        "id": "c",
        "text": "Diversifying"
       },
       {
        "id": "d",
        "text": "Reading annual reports"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Excitement replaced analysis."
      }
     }
    ],
    "task": {
     "prompt": "The internet really did change the world, yet most internet investors of 2000 lost money. Explain how both can be true. What does this teach you about investing in exciting new technology today?",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "tm2008",
    "title": "2008: The Financial Crisis",
    "icon": "🏦",
    "cards": [
     {
      "title": "The setting",
      "body": "It is 2007. Home prices have risen for years, and banks have made many risky home loans to people who cannot afford them. Banks have also borrowed heavily to buy investments tied to those loans."
     },
     {
      "title": "Your situation",
      "body": "In September 2008, Lehman Brothers, a 158-year-old investment bank, goes bankrupt. Stocks are falling fast. You own a diversified portfolio worth $10,000."
     }
    ],
    "choice": {
     "question": "What do you do?",
     "options": [
      {
       "text": "Sell everything and wait for things to calm down",
       "result": "The S and P 500 kept falling until March 2009, about 57% below its 2007 peak, then began a long climb. Many who sold waited years to return and missed much of the recovery."
      },
      {
       "text": "Hold my diversified portfolio",
       "result": "It was painful: you fell with the market. But the S and P 500 regained its 2007 high in 2013 and then went much higher."
      },
      {
       "text": "Keep adding a little money each month",
       "result": "Buying steadily through the crisis meant buying at some of the lowest prices of the century. This is called dollar-cost averaging."
      }
     ]
    },
    "quiz": [
     {
      "id": "tm4q1",
      "kind": "choice",
      "prompt": "What major bank failed in September 2008?",
      "choices": [
       {
        "id": "a",
        "text": "Lehman Brothers"
       },
       {
        "id": "b",
        "text": "JPMorgan"
       },
       {
        "id": "c",
        "text": "Wells Fargo"
       },
       {
        "id": "d",
        "text": "Goldman Sachs"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Lehman Brothers went bankrupt."
      }
     },
     {
      "id": "tm4q2",
      "kind": "choice",
      "prompt": "What helped cause the crisis?",
      "choices": [
       {
        "id": "a",
        "text": "Too much borrowing and risky loans"
       },
       {
        "id": "b",
        "text": "Too many index funds"
       },
       {
        "id": "c",
        "text": "Low home prices"
       },
       {
        "id": "d",
        "text": "Too much saving"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Debt magnified the damage."
      }
     }
    ],
    "task": {
     "prompt": "Connect 2008 to your Week 7 lesson on debt. How did borrowing turn a housing problem into a worldwide crisis? What does that tell you about companies with heavy debt?",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "tm2020",
    "title": "2020: The Fastest Crash",
    "icon": "📆",
    "cards": [
     {
      "title": "The setting",
      "body": "It is February 2020. The economy is strong and stocks are at record highs. A new virus is spreading around the world."
     },
     {
      "title": "Your situation",
      "body": "Within about one month, the S and P 500 falls about 34%. Schools, stores and offices close. Your $10,000 portfolio is worth about $6,600."
     }
    ],
    "choice": {
     "question": "What do you do?",
     "options": [
      {
       "text": "Sell to protect what's left",
       "result": "You sold near the bottom. By August 2020 the market reached a new high, only about five months after the low."
      },
      {
       "text": "Hold and wait",
       "result": "Five months later you were back to even, and the following year was very strong."
      },
      {
       "text": "Research which businesses benefit from people staying home",
       "result": "Some companies, like online shopping and home-improvement stores, grew quickly. Others, like airlines and cruise lines, suffered for years."
      }
     ]
    },
    "quiz": [
     {
      "id": "tm5q1",
      "kind": "choice",
      "prompt": "How much did the S and P 500 fall in early 2020?",
      "choices": [
       {
        "id": "a",
        "text": "About 10%"
       },
       {
        "id": "b",
        "text": "About 34%"
       },
       {
        "id": "c",
        "text": "About 57%"
       },
       {
        "id": "d",
        "text": "About 89%"
       }
      ],
      "key": {
       "correct": "b",
       "explanation": "About 34% in about a month."
      }
     },
     {
      "id": "tm5q2",
      "kind": "choice",
      "prompt": "How long until it reached a new high?",
      "choices": [
       {
        "id": "a",
        "text": "About 5 months"
       },
       {
        "id": "b",
        "text": "About 5 years"
       },
       {
        "id": "c",
        "text": "About 25 years"
       },
       {
        "id": "d",
        "text": "It never did"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "It reached a new high in August 2020."
      }
     }
    ],
    "task": {
     "prompt": "Compare 2020 with 1929. Both were terrifying. Why did one recovery take 25 years and the other only months? Give at least two reasons.",
     "min_words": 40
    },
    "xp": 25
   }
  ]
 },
 {
  "id": "hall_of_fame",
  "title": "Investor Hall of Fame",
  "icon": "🏆",
  "blurb": "Learn from the greatest investors in history and apply their ideas to your own portfolio.",
  "unlock": "always",
  "items": [
   {
    "id": "hof_graham",
    "title": "Benjamin Graham",
    "icon": "📘",
    "cards": [
     {
      "title": "Who he was",
      "body": "Benjamin Graham (1894 to 1976) is called the father of value investing. He taught at Columbia University, where one of his students was a young Warren Buffett. His book The Intelligent Investor (1949) is still read today."
     },
     {
      "title": "Mr. Market",
      "body": "Graham imagined a business partner named Mr. Market who offers every day to buy your share or sell you his. Some days he is wildly excited, some days terribly gloomy. You don't have to listen to his moods. You can use them: buy when he is gloomy and prices are low."
     },
     {
      "title": "Margin of safety",
      "body": "Graham's most famous idea: only buy when the price is well below what the business is really worth. That gap protects you if your analysis is a little wrong."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "h1q1",
      "kind": "choice",
      "prompt": "Who was Graham's most famous student?",
      "choices": [
       {
        "id": "a",
        "text": "Warren Buffett"
       },
       {
        "id": "b",
        "text": "John Bogle"
       },
       {
        "id": "c",
        "text": "Peter Lynch"
       },
       {
        "id": "d",
        "text": "Philip Fisher"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Buffett studied under Graham at Columbia."
      }
     },
     {
      "id": "h1q2",
      "kind": "choice",
      "prompt": "Margin of safety means…",
      "choices": [
       {
        "id": "a",
        "text": "Buying well below a company's true value"
       },
       {
        "id": "b",
        "text": "Using borrowed money"
       },
       {
        "id": "c",
        "text": "Owning one stock"
       },
       {
        "id": "d",
        "text": "Selling quickly"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "The gap protects you from mistakes."
      }
     }
    ],
    "task": {
     "prompt": "Describe a time Mr. Market was 'gloomy' or 'excited' about one of your holdings. How could you use his mood instead of following it?",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "hof_buffett",
    "title": "Warren Buffett",
    "icon": "🏛️",
    "cards": [
     {
      "title": "Who he is",
      "body": "Warren Buffett, born in 1930 in Omaha, Nebraska, bought his first stock at age 11. He turned a struggling textile company called Berkshire Hathaway into one of the largest companies in the world and led it for about 60 years."
     },
     {
      "title": "Wonderful companies",
      "body": "Buffett began as a pure bargain hunter like Graham. His partner Charlie Munger convinced him that a wonderful company at a fair price beats a fair company at a wonderful price. He looks for durable moats."
     },
     {
      "title": "Patience",
      "body": "Buffett is famous for holding companies for decades. Berkshire has owned Coca-Cola shares since 1988. He has said his favorite holding period is forever."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "h2q1",
      "kind": "choice",
      "prompt": "How old was Buffett when he bought his first stock?",
      "choices": [
       {
        "id": "a",
        "text": "11"
       },
       {
        "id": "b",
        "text": "21"
       },
       {
        "id": "c",
        "text": "31"
       },
       {
        "id": "d",
        "text": "5"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "He was 11."
      }
     },
     {
      "id": "h2q2",
      "kind": "choice",
      "prompt": "Buffett's famous metaphor for a competitive advantage is…",
      "choices": [
       {
        "id": "a",
        "text": "A moat"
       },
       {
        "id": "b",
        "text": "A ladder"
       },
       {
        "id": "c",
        "text": "A rocket"
       },
       {
        "id": "d",
        "text": "A bridge"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "The castle and its moat."
      }
     }
    ],
    "task": {
     "prompt": "Buffett holds great companies for decades. Which company in your portfolio or the Library would you be comfortable owning for 20 years? Defend your choice.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "hof_munger",
    "title": "Charlie Munger",
    "icon": "🧠",
    "cards": [
     {
      "title": "Who he was",
      "body": "Charlie Munger (1924 to 2023) was Warren Buffett's partner at Berkshire Hathaway for decades. He was known for blunt wisdom and very wide reading."
     },
     {
      "title": "Mental models",
      "body": "Munger said a good thinker carries ideas from many subjects: math, history, psychology, biology and economics. He called these mental models and used them to understand businesses and avoid mistakes."
     },
     {
      "title": "Invert",
      "body": "One of his favorite tools: invert. Instead of asking 'How do I succeed?', ask 'What would make me fail?' and then avoid those things."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "h3q1",
      "kind": "choice",
      "prompt": "What does 'invert' mean in Munger's thinking?",
      "choices": [
       {
        "id": "a",
        "text": "Ask what would make you fail, then avoid it"
       },
       {
        "id": "b",
        "text": "Buy upside-down charts"
       },
       {
        "id": "c",
        "text": "Sell everything"
       },
       {
        "id": "d",
        "text": "Copy others"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Think backward to avoid errors."
      }
     },
     {
      "id": "h3q2",
      "kind": "choice",
      "prompt": "Munger's 'mental models' come from…",
      "choices": [
       {
        "id": "a",
        "text": "Many different subjects"
       },
       {
        "id": "b",
        "text": "Only finance"
       },
       {
        "id": "c",
        "text": "Only math"
       },
       {
        "id": "d",
        "text": "Rumors"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Wide learning gives better judgment."
      }
     }
    ],
    "task": {
     "prompt": "Invert your own investing: list five things that would guarantee you lose money. Then write one rule to avoid each.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "hof_lynch",
    "title": "Peter Lynch",
    "icon": "🛒",
    "cards": [
     {
      "title": "Who he is",
      "body": "Peter Lynch ran the Fidelity Magellan Fund from 1977 to 1990 and averaged about 29% a year, one of the best records in history."
     },
     {
      "title": "Invest in what you know",
      "body": "Lynch said ordinary people can spot great companies early by noticing products and stores they love, before Wall Street catches on."
     },
     {
      "title": "But know what you own",
      "body": "Lynch also insisted that noticing a product is only the start. You must then study the company's numbers and be able to explain why you own it in a few sentences."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "h4q1",
      "kind": "choice",
      "prompt": "Which fund did Lynch run?",
      "choices": [
       {
        "id": "a",
        "text": "Fidelity Magellan"
       },
       {
        "id": "b",
        "text": "Vanguard 500"
       },
       {
        "id": "c",
        "text": "Berkshire Hathaway"
       },
       {
        "id": "d",
        "text": "Templeton Growth"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Magellan, 1977 to 1990."
      }
     },
     {
      "id": "h4q2",
      "kind": "choice",
      "prompt": "Lynch's full advice is…",
      "choices": [
       {
        "id": "a",
        "text": "Notice what you know, then research it"
       },
       {
        "id": "b",
        "text": "Buy anything you like"
       },
       {
        "id": "c",
        "text": "Never research"
       },
       {
        "id": "d",
        "text": "Only buy tech"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Noticing is step one; research is step two."
      }
     }
    ],
    "task": {
     "prompt": "Use Lynch's method: name a product or store you love, find its company in the Library, and give your 'two-minute pitch' for or against owning it.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "hof_bogle",
    "title": "John Bogle",
    "icon": "📊",
    "cards": [
     {
      "title": "Who he was",
      "body": "John Bogle (1929 to 2019) founded Vanguard in 1975 and launched the first index fund for ordinary investors in 1976. Critics mocked it at first."
     },
     {
      "title": "Why index funds?",
      "body": "Bogle argued that most professionals fail to beat the market after their fees. So why not just own the whole market at a very low cost? Index funds became one of the biggest changes in investing history."
     },
     {
      "title": "Costs matter",
      "body": "A fee of 1% a year sounds tiny, but over 40 years it can eat a large part of your final savings because of compounding. Bogle fought for low costs his whole life."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "h5q1",
      "kind": "choice",
      "prompt": "What did Bogle create for ordinary investors?",
      "choices": [
       {
        "id": "a",
        "text": "The index fund"
       },
       {
        "id": "b",
        "text": "The stock exchange"
       },
       {
        "id": "c",
        "text": "The P/E ratio"
       },
       {
        "id": "d",
        "text": "Margin trading"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "The first index fund for individuals, 1976."
      }
     },
     {
      "id": "h5q2",
      "kind": "choice",
      "prompt": "Bogle's key argument was…",
      "choices": [
       {
        "id": "a",
        "text": "Most professionals don't beat the market after fees"
       },
       {
        "id": "b",
        "text": "Trade more often"
       },
       {
        "id": "c",
        "text": "Pick hot stocks"
       },
       {
        "id": "d",
        "text": "Fees don't matter"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Low-cost indexing wins for most people."
      }
     }
    ],
    "task": {
     "prompt": "Compare your Investor Academy results with the S and P 500. Do your results support or challenge Bogle's argument? Explain.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "hof_templeton",
    "title": "John Templeton",
    "icon": "🌍",
    "cards": [
     {
      "title": "Who he was",
      "body": "Sir John Templeton (1912 to 2008) was a pioneer of global investing, searching the whole world for bargains when most Americans only bought U.S. stocks."
     },
     {
      "title": "Maximum pessimism",
      "body": "In 1939, as World War II began, he bought 100 shares of every company on the New York exchanges selling for under $1, about 104 companies. Most rose sharply over the next few years. (He used borrowed money, which you should not copy.)"
     },
     {
      "title": "His principle",
      "body": "Templeton taught that the best time to buy is when everyone else is most fearful, and the time to be careful is when everyone is excited."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "h6q1",
      "kind": "choice",
      "prompt": "Templeton is known as a pioneer of…",
      "choices": [
       {
        "id": "a",
        "text": "Global investing"
       },
       {
        "id": "b",
        "text": "Day trading"
       },
       {
        "id": "c",
        "text": "Index funds"
       },
       {
        "id": "d",
        "text": "Cryptocurrency"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "He searched the whole world for bargains."
      }
     },
     {
      "id": "h6q2",
      "kind": "choice",
      "prompt": "Maximum pessimism means buying when…",
      "choices": [
       {
        "id": "a",
        "text": "Others are most fearful"
       },
       {
        "id": "b",
        "text": "Prices are highest"
       },
       {
        "id": "c",
        "text": "Everyone is excited"
       },
       {
        "id": "d",
        "text": "The news is great"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Fear creates bargains."
      }
     }
    ],
    "task": {
     "prompt": "Templeton bought when the world was frightened. Why is that so hard to do? What would help you do it calmly?",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "hof_fisher",
    "title": "Philip Fisher",
    "icon": "🔍",
    "cards": [
     {
      "title": "Who he was",
      "body": "Philip Fisher (1907 to 2004) wrote Common Stocks and Uncommon Profits in 1958 and was one of the first great growth investors."
     },
     {
      "title": "Scuttlebutt",
      "body": "Fisher's research method was called scuttlebutt: talk to customers, suppliers, competitors and former employees to learn what a company is really like, beyond the numbers."
     },
     {
      "title": "Hold the great ones",
      "body": "Fisher believed that if you find a truly outstanding company, you should hold it for a very long time. He owned some companies for decades."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "h7q1",
      "kind": "choice",
      "prompt": "Scuttlebutt means…",
      "choices": [
       {
        "id": "a",
        "text": "Learning about a company by talking to people around it"
       },
       {
        "id": "b",
        "text": "Reading only the price"
       },
       {
        "id": "c",
        "text": "Copying friends"
       },
       {
        "id": "d",
        "text": "A type of bond"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Gathering real-world information."
      }
     },
     {
      "id": "h7q2",
      "kind": "choice",
      "prompt": "Fisher is known as a…",
      "choices": [
       {
        "id": "a",
        "text": "Growth investor"
       },
       {
        "id": "b",
        "text": "Day trader"
       },
       {
        "id": "c",
        "text": "Bond trader"
       },
       {
        "id": "d",
        "text": "Banker"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "He looked for outstanding growing companies."
      }
     }
    ],
    "task": {
     "prompt": "Do a scuttlebutt exercise: who in your life (parents, relatives, teachers) uses a product from a company in the Library? Write three questions you would ask them, and what you learned if you asked.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "hof_price",
    "title": "T. Rowe Price Jr.",
    "icon": "🌱",
    "cards": [
     {
      "title": "Who he was",
      "body": "Thomas Rowe Price Jr. (1898 to 1983) founded his investment firm in 1937 and is called the father of growth investing."
     },
     {
      "title": "Growth stocks",
      "body": "He looked for companies in fertile fields: industries growing faster than the economy, with rising profits and good management. He bought early and held as they grew."
     },
     {
      "title": "Knowing when to change",
      "body": "Price also warned that industries mature. When a company's growth slows for good, it may no longer be a growth stock, and investors should rethink."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "h8q1",
      "kind": "choice",
      "prompt": "T. Rowe Price is called the father of…",
      "choices": [
       {
        "id": "a",
        "text": "Growth investing"
       },
       {
        "id": "b",
        "text": "Value investing"
       },
       {
        "id": "c",
        "text": "Index funds"
       },
       {
        "id": "d",
        "text": "Stock exchanges"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Growth investing."
      }
     },
     {
      "id": "h8q2",
      "kind": "choice",
      "prompt": "A 'fertile field' is…",
      "choices": [
       {
        "id": "a",
        "text": "An industry growing faster than the economy"
       },
       {
        "id": "b",
        "text": "A farm stock"
       },
       {
        "id": "c",
        "text": "A falling market"
       },
       {
        "id": "d",
        "text": "A bond"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Growth industries help companies grow."
      }
     }
    ],
    "task": {
     "prompt": "Which industry today do you think is a 'fertile field'? Name a company in the Library in it, and explain what could make that field stop growing.",
     "min_words": 40
    },
    "xp": 25
   }
  ]
 },
 {
  "id": "money_skills",
  "title": "Money Skills for Life",
  "icon": "🧾",
  "blurb": "Budgeting with ma'aser, banks, paychecks, debt, inflation and emergency funds.",
  "unlock": "always",
  "items": [
   {
    "id": "ms_budget",
    "title": "Budgeting the Smart Way",
    "icon": "🧾",
    "cards": [
     {
      "title": "What is a budget?",
      "body": "A budget is a plan for your money before you spend it. Income comes in; you decide in advance where each dollar goes."
     },
     {
      "title": "Ma'aser first",
      "body": "Many Jewish families set aside ma'aser, a tenth of income, for tzedakah before anything else. Putting giving first is a strong habit: it shows the money was planned, not leftover."
     },
     {
      "title": "A simple plan",
      "body": "After ma'aser, a common guide is: needs first (food, housing, transportation), then saving, then wants. Saving before spending on wants is how wealth is built."
     },
     {
      "title": "Track it",
      "body": "Writing down every expense for one month surprises almost everyone. Small daily purchases add up quickly."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "ms1q1",
      "kind": "choice",
      "prompt": "Ma'aser is usually…",
      "choices": [
       {
        "id": "a",
        "text": "One tenth of income set aside for tzedakah"
       },
       {
        "id": "b",
        "text": "A tax"
       },
       {
        "id": "c",
        "text": "A type of stock"
       },
       {
        "id": "d",
        "text": "A loan"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "A tenth for tzedakah."
      }
     },
     {
      "id": "ms1q2",
      "kind": "choice",
      "prompt": "$200 earned. Ma'aser is…",
      "choices": [
       {
        "id": "a",
        "text": "$20"
       },
       {
        "id": "b",
        "text": "$2"
       },
       {
        "id": "c",
        "text": "$10"
       },
       {
        "id": "d",
        "text": "$40"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "10% of $200 = $20."
      }
     }
    ],
    "task": {
     "prompt": "Imagine you earn $300 a month from a summer job. Write a full budget: ma'aser, savings, needs and wants. Explain your choices.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "ms_bank",
    "title": "How Banks Work",
    "icon": "🏦",
    "cards": [
     {
      "title": "Deposits",
      "body": "When you put money in a bank, the bank keeps some and lends much of the rest to people buying homes, cars or starting businesses."
     },
     {
      "title": "Insured accounts",
      "body": "In the U.S., deposits at insured banks are protected by the FDIC up to $250,000 per depositor, per bank, per account type. That is why savings accounts are very low risk."
     },
     {
      "title": "Checking vs. savings",
      "body": "Checking accounts are for everyday spending. Savings accounts are for money you are keeping, and usually pay a little more."
     },
     {
      "title": "A note on halacha",
      "body": "Interest between Jews raises questions of ribbis. Many Jewish-owned banks and businesses use a heter iska. Ask your Rebbi how this applies."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "ms2q1",
      "kind": "choice",
      "prompt": "What does a bank do with much of its deposits?",
      "choices": [
       {
        "id": "a",
        "text": "Lends them out"
       },
       {
        "id": "b",
        "text": "Burns them"
       },
       {
        "id": "c",
        "text": "Buys only gold"
       },
       {
        "id": "d",
        "text": "Nothing"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Lending is how banks earn money."
      }
     },
     {
      "id": "ms2q2",
      "kind": "choice",
      "prompt": "FDIC insurance protects deposits up to…",
      "choices": [
       {
        "id": "a",
        "text": "$250,000 per depositor, per bank, per account type"
       },
       {
        "id": "b",
        "text": "$1,000"
       },
       {
        "id": "c",
        "text": "Unlimited amounts"
       },
       {
        "id": "d",
        "text": "Nothing"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "$250,000 within those limits."
      }
     }
    ],
    "task": {
     "prompt": "Explain to a younger child how a bank can pay you and still make money. Use your own example.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "ms_credit",
    "title": "Credit Cards and Debt",
    "icon": "💳",
    "cards": [
     {
      "title": "Borrowing to spend",
      "body": "A credit card lets you buy now and pay later. If you pay the full bill each month, you usually pay no interest."
     },
     {
      "title": "The trap",
      "body": "If you pay only part of the bill, high interest is charged on the rest, often 20% a year or more. Debt can compound against you just as investments compound for you."
     },
     {
      "title": "The example",
      "body": "A $1,000 balance at about 24% a year, with only small minimum payments, can take years to pay off and cost hundreds of dollars in interest."
     },
     {
      "title": "Good vs. bad debt",
      "body": "Borrowing for something that grows in value or earns income can sometimes make sense. Borrowing for things you'll use up quickly is usually how people fall behind."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "ms3q1",
      "kind": "choice",
      "prompt": "How do you avoid credit card interest?",
      "choices": [
       {
        "id": "a",
        "text": "Pay the full bill every month"
       },
       {
        "id": "b",
        "text": "Pay the minimum"
       },
       {
        "id": "c",
        "text": "Use two cards"
       },
       {
        "id": "d",
        "text": "Never check the bill"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Paying in full avoids interest."
      }
     },
     {
      "id": "ms3q2",
      "kind": "choice",
      "prompt": "$1,000 at 24% a year costs about how much interest in one year if unpaid?",
      "choices": [
       {
        "id": "a",
        "text": "$24"
       },
       {
        "id": "b",
        "text": "$240"
       },
       {
        "id": "c",
        "text": "$2,400"
       },
       {
        "id": "d",
        "text": "$10"
       }
      ],
      "key": {
       "correct": "b",
       "explanation": "24% of $1,000 = $240."
      }
     }
    ],
    "task": {
     "prompt": "Compounding can work for you or against you. Explain both sides using one example of investing and one example of credit card debt.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "ms_paycheck",
    "title": "Your First Paycheck",
    "icon": "💵",
    "cards": [
     {
      "title": "Gross vs. net",
      "body": "Gross pay is what you earn. Net pay, or take-home pay, is what's left after taxes and other deductions."
     },
     {
      "title": "Where it goes",
      "body": "Common deductions include federal income tax, state income tax (Michigan has one), and Social Security and Medicare taxes. Together they can take a noticeable part of a paycheck."
     },
     {
      "title": "Why taxes exist",
      "body": "Taxes pay for roads, schools, the military, courts and many other public services."
     },
     {
      "title": "Plan with net pay",
      "body": "Always build your budget on take-home pay, not gross pay, or you will plan to spend money you never receive."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "ms4q1",
      "kind": "choice",
      "prompt": "Take-home pay is…",
      "choices": [
       {
        "id": "a",
        "text": "Net pay"
       },
       {
        "id": "b",
        "text": "Gross pay"
       },
       {
        "id": "c",
        "text": "Your boss's pay"
       },
       {
        "id": "d",
        "text": "A bonus"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "Net pay is what you actually receive."
      }
     },
     {
      "id": "ms4q2",
      "kind": "choice",
      "prompt": "Gross $500, deductions $75. Net?",
      "choices": [
       {
        "id": "a",
        "text": "$425"
       },
       {
        "id": "b",
        "text": "$575"
       },
       {
        "id": "c",
        "text": "$75"
       },
       {
        "id": "d",
        "text": "$500"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "500 − 75 = $425."
      }
     }
    ],
    "task": {
     "prompt": "Pretend you earn $15 an hour for 20 hours a week. Calculate your gross weekly pay. If about 12% goes to deductions, what is your take-home pay? Make a weekly budget from it.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "ms_inflation",
    "title": "Inflation: The Silent Thief",
    "icon": "🎈",
    "cards": [
     {
      "title": "What it is",
      "body": "Inflation means prices rise over time, so each dollar buys a little less each year."
     },
     {
      "title": "Rule of 72 again",
      "body": "At 3% inflation, prices double in about 72 ÷ 3 = 24 years. Something that costs $10 today may cost about $20 when you are 37."
     },
     {
      "title": "Why cash loses",
      "body": "Money in a drawer earns nothing, so inflation shrinks it every year. That is a big reason people invest for the long term."
     },
     {
      "title": "Real return",
      "body": "Your real return is your gain after inflation. If your investment earns 7% and inflation is 3%, your real return is about 4%."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "ms5q1",
      "kind": "choice",
      "prompt": "At 4% inflation, prices double in about…",
      "choices": [
       {
        "id": "a",
        "text": "18 years"
       },
       {
        "id": "b",
        "text": "4 years"
       },
       {
        "id": "c",
        "text": "72 years"
       },
       {
        "id": "d",
        "text": "9 years"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "72 ÷ 4 = 18."
      }
     },
     {
      "id": "ms5q2",
      "kind": "choice",
      "prompt": "Earn 8%, inflation 3%. Real return is about…",
      "choices": [
       {
        "id": "a",
        "text": "5%"
       },
       {
        "id": "b",
        "text": "11%"
       },
       {
        "id": "c",
        "text": "3%"
       },
       {
        "id": "d",
        "text": "8%"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "8 − 3 = 5%."
      }
     }
    ],
    "task": {
     "prompt": "Ask a parent or grandparent what something cost when they were your age. Compare it to today and explain what inflation did.",
     "min_words": 40
    },
    "xp": 25
   },
   {
    "id": "ms_emergency",
    "title": "The Emergency Fund",
    "icon": "🛟",
    "cards": [
     {
      "title": "Why it matters",
      "body": "An emergency fund is cash saved for surprises: a car repair, a lost job, a medical bill. It keeps you from borrowing or selling investments at a bad time."
     },
     {
      "title": "How much",
      "body": "A common guide is 3 to 6 months of necessary expenses, kept in a safe, easy-to-reach savings account."
     },
     {
      "title": "Protects your investments",
      "body": "Investors without emergency savings are often forced to sell stocks during a crash, exactly when prices are lowest."
     },
     {
      "title": "Build it slowly",
      "body": "Set aside a fixed amount every paycheck until you reach your goal. Automating it makes it easier."
     }
    ],
    "choice": null,
    "quiz": [
     {
      "id": "ms6q1",
      "kind": "choice",
      "prompt": "An emergency fund should be kept in…",
      "choices": [
       {
        "id": "a",
        "text": "A safe, easy-to-reach account"
       },
       {
        "id": "b",
        "text": "A single volatile stock"
       },
       {
        "id": "c",
        "text": "Borrowed money"
       },
       {
        "id": "d",
        "text": "A locked investment for 10 years"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "It must be safe and available."
      }
     },
     {
      "id": "ms6q2",
      "kind": "choice",
      "prompt": "Monthly needs $2,000. A 3-month fund is…",
      "choices": [
       {
        "id": "a",
        "text": "$6,000"
       },
       {
        "id": "b",
        "text": "$2,000"
       },
       {
        "id": "c",
        "text": "$3,000"
       },
       {
        "id": "d",
        "text": "$600"
       }
      ],
      "key": {
       "correct": "a",
       "explanation": "3 × $2,000 = $6,000."
      }
     }
    ],
    "task": {
     "prompt": "How does an emergency fund connect to the 'math of losses' and panic selling you learned in Unit 3? Explain in your own words.",
     "min_words": 40
    },
    "xp": 25
   }
  ]
 },
 {
  "id": "case_files",
  "title": "Mystery Company Case Files",
  "icon": "🗂️",
  "blurb": "Read the clues. Name the company. Explain what gave it away.",
  "unlock": "always",
  "items": [
   {
    "id": "cf1",
    "title": "Case #1: The Membership Warehouse",
    "icon": "🗂️",
    "cards": [
     {
      "title": "Clue 1",
      "body": "Customers must pay a yearly fee just to shop here."
     },
     {
      "title": "Clue 2",
      "body": "Most of its profit comes from those fees, not from the goods it sells."
     },
     {
      "title": "Clue 3",
      "body": "It sells products in bulk with very low markups."
     },
     {
      "title": "Clue 4",
      "body": "Its store brand is called Kirkland Signature."
     }
    ],
    "choice": {
     "question": "Which company is it?",
     "options": [
      {
       "text": "Walmart",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Costco",
       "result": "✅ Correct! Costco earns much of its profit from membership fees."
      },
      {
       "text": "Target",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Kroger",
       "result": "❌ Not this one. Reread the clues and try again."
      }
     ]
    },
    "quiz": [],
    "task": {
     "prompt": "Which clue gave it away? Then explain why the membership model lets this company keep prices so low.",
     "min_words": 30
    },
    "xp": 20
   },
   {
    "id": "cf2",
    "title": "Case #2: The Toll Booth",
    "icon": "🗂️",
    "cards": [
     {
      "title": "Clue 1",
      "body": "It does not lend money to anyone."
     },
     {
      "title": "Clue 2",
      "body": "It earns a small fee when people pay with a card carrying its name."
     },
     {
      "title": "Clue 3",
      "body": "Its network connects millions of stores and billions of cards worldwide."
     },
     {
      "title": "Clue 4",
      "body": "More shoppers carrying it attracts more stores, and more stores attract more shoppers."
     }
    ],
    "choice": {
     "question": "Which company is it?",
     "options": [
      {
       "text": "JPMorgan Chase",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Visa",
       "result": "✅ Correct! Visa runs a payment network and leaves the lending to banks."
      },
      {
       "text": "Bank of America",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Wells Fargo",
       "result": "❌ Not this one. Reread the clues and try again."
      }
     ]
    },
    "quiz": [],
    "task": {
     "prompt": "Which moat from Week 9 protects this company? Explain how it works.",
     "min_words": 30
    },
    "xp": 20
   },
   {
    "id": "cf3",
    "title": "Case #3: The Yellow Giants",
    "icon": "🗂️",
    "cards": [
     {
      "title": "Clue 1",
      "body": "It makes huge machines for mining and construction."
     },
     {
      "title": "Clue 2",
      "body": "Its machines are famous for their yellow color."
     },
     {
      "title": "Clue 3",
      "body": "It earns steady money selling parts and service for machines already in use."
     },
     {
      "title": "Clue 4",
      "body": "Its sales rise and fall with construction and mining activity."
     }
    ],
    "choice": {
     "question": "Which company is it?",
     "options": [
      {
       "text": "Deere",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Caterpillar",
       "result": "✅ Correct! Caterpillar's yellow machines are known worldwide."
      },
      {
       "text": "Boeing",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "General Electric",
       "result": "❌ Not this one. Reread the clues and try again."
      }
     ]
    },
    "quiz": [],
    "task": {
     "prompt": "Is this company cyclical or defensive? Explain using the clues.",
     "min_words": 30
    },
    "xp": 20
   },
   {
    "id": "cf4",
    "title": "Case #4: The Secret Formula",
    "icon": "🗂️",
    "cards": [
     {
      "title": "Clue 1",
      "body": "It sells drinks in over 200 countries."
     },
     {
      "title": "Clue 2",
      "body": "It mostly sells concentrate to bottling partners rather than bottling everything itself."
     },
     {
      "title": "Clue 3",
      "body": "It does not make snack foods."
     },
     {
      "title": "Clue 4",
      "body": "It has raised its dividend every year for more than 60 years."
     }
    ],
    "choice": {
     "question": "Which company is it?",
     "options": [
      {
       "text": "PepsiCo",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Coca-Cola",
       "result": "✅ Correct! Coca-Cola sells concentrate and has a very long dividend streak."
      },
      {
       "text": "Keurig Dr Pepper",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Monster Beverage",
       "result": "❌ Not this one. Reread the clues and try again."
      }
     ]
    },
    "quiz": [],
    "task": {
     "prompt": "Why is selling concentrate a smarter model than doing all the bottling itself? Think about margins and capex.",
     "min_words": 30
    },
    "xp": 20
   },
   {
    "id": "cf5",
    "title": "Case #5: The Chip Designer",
    "icon": "🗂️",
    "cards": [
     {
      "title": "Clue 1",
      "body": "It designs computer chips but does not own the factories that make them."
     },
     {
      "title": "Clue 2",
      "body": "It started by making graphics chips for computer games in the 1990s."
     },
     {
      "title": "Clue 3",
      "body": "Its chips became the most sought-after for training artificial intelligence."
     },
     {
      "title": "Clue 4",
      "body": "Taiwan Semiconductor manufactures many of its chips."
     }
    ],
    "choice": {
     "question": "Which company is it?",
     "options": [
      {
       "text": "Intel",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "NVIDIA",
       "result": "✅ Correct! NVIDIA designs the chips; partners manufacture them."
      },
      {
       "text": "Taiwan Semiconductor",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Qualcomm",
       "result": "❌ Not this one. Reread the clues and try again."
      }
     ]
    },
    "quiz": [],
    "task": {
     "prompt": "What is the biggest risk of depending on another company to manufacture your products?",
     "min_words": 30
    },
    "xp": 20
   },
   {
    "id": "cf6",
    "title": "Case #6: The Iron Road",
    "icon": "🗂️",
    "cards": [
     {
      "title": "Clue 1",
      "body": "It owns thousands of miles of track in the western United States."
     },
     {
      "title": "Clue 2",
      "body": "It moves coal, grain, chemicals and shipping containers."
     },
     {
      "title": "Clue 3",
      "body": "Building a competing network would be nearly impossible today."
     },
     {
      "title": "Clue 4",
      "body": "It has been running in some form since the 1860s."
     }
    ],
    "choice": {
     "question": "Which company is it?",
     "options": [
      {
       "text": "CSX",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Union Pacific",
       "result": "✅ Correct! Union Pacific runs the major railroad network across the western U.S."
      },
      {
       "text": "FedEx",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "UPS",
       "result": "❌ Not this one. Reread the clues and try again."
      }
     ]
    },
    "quiz": [],
    "task": {
     "prompt": "What kind of moat does this company have? Why can't a new competitor just build another railroad?",
     "min_words": 30
    },
    "xp": 20
   },
   {
    "id": "cf7",
    "title": "Case #7: The Brand Collector",
    "icon": "🗂️",
    "cards": [
     {
      "title": "Clue 1",
      "body": "It owns many of America's best-known household brands."
     },
     {
      "title": "Clue 2",
      "body": "Its products include laundry detergent, diapers and paper towels."
     },
     {
      "title": "Clue 3",
      "body": "It owns Gillette, the company that made razor-and-blades famous."
     },
     {
      "title": "Clue 4",
      "body": "Customers rebuy its products every few weeks."
     }
    ],
    "choice": {
     "question": "Which company is it?",
     "options": [
      {
       "text": "Colgate-Palmolive",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Procter and Gamble",
       "result": "✅ Correct! Procter and Gamble owns Tide, Pampers, Bounty and Gillette."
      },
      {
       "text": "Kimberly-Clark",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Clorox",
       "result": "❌ Not this one. Reread the clues and try again."
      }
     ]
    },
    "quiz": [],
    "task": {
     "prompt": "Is this company's revenue concentrated or diversified? Is that good for an investor?",
     "min_words": 30
    },
    "xp": 20
   },
   {
    "id": "cf8",
    "title": "Case #8: The Michigan Original",
    "icon": "🗂️",
    "cards": [
     {
      "title": "Clue 1",
      "body": "It was founded in Ypsilanti, Michigan, in 1960 by two brothers."
     },
     {
      "title": "Clue 2",
      "body": "Its headquarters are in Ann Arbor, Michigan."
     },
     {
      "title": "Clue 3",
      "body": "Most of its stores are owned by franchisees, not the company."
     },
     {
      "title": "Clue 4",
      "body": "It invested early in online and app ordering."
     }
    ],
    "choice": {
     "question": "Which company is it?",
     "options": [
      {
       "text": "Papa John's",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Domino's",
       "result": "✅ Correct! Domino's started in Ypsilanti and is based in Ann Arbor."
      },
      {
       "text": "McDonald's",
       "result": "❌ Not this one. Reread the clues and try again."
      },
      {
       "text": "Yum! Brands",
       "result": "❌ Not this one. Reread the clues and try again."
      }
     ]
    },
    "quiz": [],
    "task": {
     "prompt": "Explain the franchise model: who pays for the stores, and how does the company earn money from them?",
     "min_words": 30
    },
    "xp": 20
   }
  ]
 }
];
// Investor Academy - "What's New" tour + feature tutorials.
// Load with a <script> tag after explore.js. Sets window.IA_WHATS_NEW and window.IA_TUTORIALS.
window.IA_WHATS_NEW = {
  version: "3.0",
  title: "Investor Academy 3.0: a big shake-up!",
  intro: "You told us it was getting repetitive, so we changed a lot. Here's what's new. You can reopen this tour anytime from the ❓ Help button or the Explore page.",
  steps: [
    { icon: "🎮", title: "The new Challenges tab", where: "Top menu → 🎮 Challenges",
      body: "Four new things to do that are NOT trading: Market Detective, Company Showdown, Money Math Sprint and CEO Challenge. Go there any time you finish early." },
    { icon: "🕵️", title: "Market Detective", where: "Challenges → Market Detective",
      body: "12 real cases from the past 12 months: why did Nvidia jump 31% in one day? Why did Moderna almost triple? Why did oil companies rise while everything else fell? Pick the cause, then explain your thinking." },
    { icon: "⚔️", title: "Company Showdown", where: "Challenges → Company Showdown",
      body: "Two real companies, one question: which has the higher profit margin, faster growth, or better past year? Your answer is checked against live numbers. Build your streak." },
    { icon: "⏱️", title: "Money Math Sprint and CEO Challenge", where: "Challenges",
      body: "Beat your personal best in 90 seconds of finance math. Or run Summit Bikes for two years: set prices, advertise, borrow and build, and try not to run out of cash." },
    { icon: "🎯", title: "Sessions are different now", where: "Today's Session",
      body: "Every other session swaps the journal for a Daily Challenge. Journals are shorter (30 words), but they must answer the question." },
    { icon: "✍️", title: "Real answers only", where: "Everywhere you write",
      body: "Only real words count now. Random letters, numbers, word lists or the same word over and over count as zero and won't let you continue. Your teacher can see blocked answers." },
    { icon: "📈", title: "Charts show the last 12 months", where: "Any company → 📟 Terminal",
      body: "Price history now shows the past year (1M, 3M, 6M, 1Y), with dots explaining this year's real events: the oil shock, the Fed's rate hike, the SpaceX IPO and Nvidia's wild November." },
    { icon: "🧠", title: "Analyst Module 2: Valuation", where: "🧠 Analyst tab",
      body: "8 harder lessons on what a company is really worth: P/E, PEG, enterprise value, free cash flow, dividends, moats and margin of safety. Then crack the Valuation Mystery." }
  ]
};

window.IA_TUTORIALS = [
  { id: "tut_explore", title: "How to use Explore", steps: [
    "Click 🧭 Explore in the top menu.",
    "Pick a track card. Your progress for each track shows as a bar.",
    "Open any item. Read each card, then press Next.",
    "If there is a choice, pick one BEFORE you see the result. You can't change it after, so think first.",
    "Answer the quiz questions, then write the task (it shows how many words you need).",
    "Your answers save automatically. A ✅ appears when the item is complete." ] },
  { id: "tut_timemachine", title: "How to use the Time Machine", steps: [
    "Open Explore → Market Time Machine and pick a year.",
    "Read 'The setting' and 'Your situation' carefully. Pretend you don't know the future.",
    "Choose what you would do. Then read what really happened.",
    "Read the other choices' results too. Ask: which choice was wise, and which was only lucky?",
    "Finish the quiz and the task. Connect it to something from your sessions." ] },
  { id: "tut_casefiles", title: "How to solve a Case File", steps: [
    "Open Explore → Case Files and pick a case.",
    "Clues appear one at a time. Press Show next clue for more, and guess as early as you can.",
    "If you're wrong, reread the clues. You can try again.",
    "Once solved, look the company up in the Library or Terminal to check your thinking.",
    "Write which clue gave it away and answer the case question." ] },
  { id: "tut_new_sessions", title: "What's different in Sessions 17–48", steps: [
    "Sessions still have the same steps: Review, Lesson, Activity, Decide, Quiz, Journal, Reflect.",
    "Activities now include more calculators. Use the formula in the instructions and round the way it says.",
    "Many journals ask you to use your OWN portfolio. Open your portfolio in another tab if it helps.",
    "Sessions 20 and 40 are Unit Challenges. Take your time; they check everything from the unit.",
    "Session 48 has you write your Investment Policy Statement. Keep it: you'll use it for the rest of the course." ] }
];

/* ===================== Explore pages (loads before the main script) ===================== */
document.head.insertAdjacentHTML("beforeend",`<style>
.x-hero{background:linear-gradient(135deg,#1f4f6e,#16302b);color:#f3eedf;border-radius:16px;padding:18px 20px}
.x-hero h1{margin:0 0 .2em;color:#fff}.x-hero p{margin:0;opacity:.9}
.x-track{cursor:default}.x-bar{height:8px;border-radius:9px;background:var(--line);overflow:hidden;margin:6px 0}.x-bar i{display:block;height:100%;background:var(--gold)}
.x-clue{border-left:4px solid var(--gold);padding:.4em .8em;margin:.5em 0;background:#fffaf0;border-radius:0 9px 9px 0}
.x-opt{display:block;width:100%;text-align:left;margin:6px 0}
.x-res{border:1.5px solid var(--line);border-radius:10px;padding:.6em .8em;margin:6px 0;background:#fff}.x-res.mine{border-color:var(--accent);background:#eef7f1}
</style>`);
function X(){if(!S.explore)S.explore={};return S.explore;}
function xFind(id){for(const T of (window.IA_EXPLORE||[]))for(const it of T.items)if(it.id===id)return{T,it};return null;}
function xDone(T){const x=X();return T.items.filter(i=>(x[i.id]||{}).done).length;}
function pExplore(m){const x=X();const tracks=window.IA_EXPLORE||[];const all=tracks.reduce((a,T)=>a+T.items.length,0),done=tracks.reduce((a,T)=>a+xDone(T),0);
 m.innerHTML=`<div class="wrap"><div class="x-hero"><h1>🧭 Explore</h1><p>Always open. Finished today's session? Pick anything here. Every item you complete earns XP for your learning.</p>
 <div class="x-bar" style="background:rgba(255,255,255,.2)"><i style="width:${all?Math.round(done/all*100):0}%"></i></div><small>${done} of ${all} completed</small></div>
 <div class="row" style="margin-top:10px"><button class="ghost small" onclick="showWhatsNew()">🆕 What's New tour</button><button class="ghost small" onclick="showTutorials()">📚 How-to tutorials</button><button class="ghost small" onclick="go('restore')">♻️ Restore my progress</button><button class="ghost small" onclick="showRestoreIntro()">❓ What happened to my progress?</button></div>
 <div class="grid g2" style="margin-top:12px">${tracks.map(T=>{const d=xDone(T);return`<div class="card x-track"><div class="row"><h2 class="sp" style="margin:0">${T.icon} ${esc(T.title)}</h2><span class="pill">${d} / ${T.items.length}</span></div>
  <p class="muted" style="margin:.3em 0">${esc(T.blurb)}</p><div class="x-bar"><i style="width:${Math.round(d/T.items.length*100)}%"></i></div>
  ${T.items.map(it=>{const st=x[it.id]||{};return`<div class="an-ls" onclick="go('xitem','${it.id}')"><span>${st.done?"✅":st.step?"⏳":it.icon}</span><b>${esc(it.title)}</b><span class="muted">${st.done?"Done":"+"+it.xp+" XP"}</span></div>`;}).join("")}</div>`;}).join("")}</div></div>`;}

function pXItem(m){const f=xFind(pageArg);if(!f)return go("explore");const {T,it}=f;const x=X();const st=x[it.id]=x[it.id]||{step:0,qa:{},tries:[],shown:1};
 st.qa=st.qa||{};st.tries=st.tries||[];const isCase=T.id==="case_files";
 const stepsList=["Read",...(it.choice?[isCase?"Solve":"Decide"]:[]),...(it.quiz.length?["Quiz"]:[]),"Write"];
 const cur=Math.min(st.step,stepsList.length-1),name=stepsList[cur];
 let body="";
 if(name==="Read"&&!isCase){body=it.cards.map(c=>`<h3>${esc(c.title)}</h3><p style="font-size:1.08em">${esc(c.body)}</p>`).join("")+`<button id="xn">Next ▶</button>`;}
 else if(isCase&&(name==="Read"||name==="Solve")){const solved=st.choice!=null;const n=solved?it.cards.length:Math.min(st.shown||1,it.cards.length);
  body=`<p class="muted">Read the clues one at a time. Guess as early as you can: solving with fewer clues is more impressive!</p>${it.cards.slice(0,n).map(c=>`<div class="x-clue"><b>${esc(c.title)}:</b> ${esc(c.body)}</div>`).join("")}
  ${!solved&&n<it.cards.length?`<button class="ghost small" id="xclue">Show next clue (${n} of ${it.cards.length})</button>`:""}
  <h3>${esc(it.choice.question)}</h3>${it.choice.options.map((o,k)=>{const tried=st.tries.includes(k);const right=o.result.startsWith("✅");return`<button class="choice x-opt ${solved&&right?"right":tried&&!right?"wrong":""}" data-k="${k}" ${solved||tried?"disabled":""}>${esc(o.text)}</button>`;}).join("")}
  ${st.tries.length&&!solved?`<p class="fb no">Not this one. Reread the clues and try again.</p>`:""}
  ${solved?`<p class="fb ok">${esc(it.choice.options[st.choice].result)}<br><b>Solved with ${st.cluesUsed} clue${st.cluesUsed===1?"":"s"} and ${st.tries.length} wrong guess${st.tries.length===1?"":"es"}.</b></p><button id="xn">Next ▶</button>`:""}`;}
 else if(name==="Decide"){const ch=st.choice!=null;
  body=`<p class="muted">Choose what YOU would do, before you know what happened. Your choice is locked once you pick.</p><h3>${esc(it.choice.question)}</h3>
  ${ch?it.choice.options.map((o,k)=>`<div class="x-res ${k===st.choice?"mine":""}"><b>${k===st.choice?"👉 Your choice: ":""}${esc(o.text)}</b><br>${esc(o.result)}</div>`).join("")+`<button id="xn" style="margin-top:8px">Next ▶</button>`
   :it.choice.options.map((o,k)=>`<button class="choice x-opt" data-k="${k}">${esc(o.text)}</button>`).join("")}`;}
 else if(name==="Quiz"){const done=!!st.quizDone;
  body=`<h2>📝 Quick quiz</h2>${it.quiz.map((q,k)=>`<p><b>${k+1}. ${esc(q.prompt)}</b></p>${q.choices.map(c=>{let cl="";if(done)cl=c.id===q.key.correct?"right":st.qa[k]===c.id?"wrong":"";else if(st.qa[k]===c.id)cl="sel";return`<button class="choice ${cl}" data-q="${k}" data-o="${c.id}" ${done?"disabled":""}>${esc(c.text)}</button>`}).join("")}${done?`<p class="fb ${st.qa[k]===q.key.correct?"ok":"no"}">${esc(q.key.explanation)}</p>`:""}`).join("")}
  ${done?`<p class="fb ok"><b>Score: ${st.score} / ${it.quiz.length}</b></p><button id="xn">Next ▶</button>`:`<button id="xchk">Check my answers</button>`}`;}
 else{const need=it.task.min_words;body=`<h2>✍️ Your turn</h2><p style="font-size:1.08em">${esc(it.task.prompt)}</p><textarea id="xt" style="min-height:9em">${esc(st.task||"")}</textarea>
  <div class="row"><span class="muted sp" id="xw">${words(st.task)} / ${need} words</span><button id="xfin">${st.done?"Update ✓":"Finish ✅"}</button></div>${st.done?`<p class="fb ok">Completed ${st.done}. You can still improve your answer.</p>`:""}`;}
 m.innerHTML=`<div class="wrap" style="max-width:820px"><button class="ghost small" onclick="go('explore')">◀ Explore</button><div class="card" style="margin-top:10px">
  <div class="row"><span class="pill">${T.icon} ${esc(T.title)}</span><span class="muted sp">${stepsList.map((s,k)=>k===cur?`<b>${s}</b>`:s).join(" → ")}</span></div><h1 style="margin:.3em 0">${it.icon} ${esc(it.title)}</h1>${body}</div></div>`;
 const nx=$("#xn");if(nx)nx.onclick=()=>{st.step=cur+1;save();render();$("#main").scrollTop=0;};
 const cl=$("#xclue");if(cl)cl.onclick=()=>{st.shown=(st.shown||1)+1;save();render();};
 m.querySelectorAll(".x-opt").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;
  if(isCase){if(it.choice.options[k].result.startsWith("✅")){st.choice=k;st.cluesUsed=Math.min(st.shown||1,it.cards.length);if(st.step<1)st.step=1;}else st.tries.push(k);}
  else{st.choice=k;}save();render();});
 m.querySelectorAll(".choice[data-q]").forEach(b=>b.onclick=()=>{st.qa[+b.dataset.q]=b.dataset.o;save();render();});
 const ck=$("#xchk");if(ck)ck.onclick=()=>{if(Object.keys(st.qa).length<it.quiz.length)return toast("Answer every question first.");st.score=it.quiz.filter((q,k)=>st.qa[k]===q.key.correct).length;st.quizDone=true;award("xq-"+it.id,st.score*5);save();render();};
 const t=$("#xt");if(t)t.oninput=()=>{st.task=t.value;$("#xw").textContent=`${words(t.value)} / ${it.task.min_words} words`;save();};
 const fin=$("#xfin");if(fin)fin.onclick=()=>{if(words(st.task)<it.task.min_words)return toast(`Write at least ${it.task.min_words} words.`);if(!st.done){st.done=today();award("x-"+it.id,it.xp);toast("Completed! 🎉");}save();render();};}

function teacherExplore(d){const x=d.explore||{};const rows=[];(window.IA_EXPLORE||[]).forEach(T=>T.items.forEach(it=>{const st=x[it.id];if(!st||(!st.done&&!st.task&&st.choice==null))return;
 rows.push(`<div style="border-bottom:1px solid var(--line);padding:.5em 0"><b>${T.icon} ${esc(it.title)}</b> — ${st.done?"finished "+st.done:"in progress"}${st.quizDone?` · quiz ${st.score}/${it.quiz.length}`:""}
 ${st.choice!=null&&it.choice?`<p style="margin:.3em 0"><i>${T.id==="case_files"?`Solved with ${st.cluesUsed} clue(s), ${(st.tries||[]).length} wrong guess(es)`:"His choice: "+esc(it.choice.options[st.choice].text)}</i></p>`:""}${st.task?`<p style="margin:.3em 0"><i>Written answer:</i> ${esc(st.task)}</p>`:""}</div>`);}));
 return`<div class="card" style="margin-top:12px"><h3>🧭 Explore</h3>${rows.join("")||'<p class="muted">Nothing yet.</p>'}</div>`;}

function showWhatsNew(){const W=window.IA_WHATS_NEW;if(!W)return;let i=-1;const d=document.createElement("div");d.className="modal";document.body.appendChild(d);
 const draw=()=>{const last=i===W.steps.length-1;const s=i<0?{icon:"🎉",title:W.title,body:W.intro}:W.steps[i];
  d.innerHTML=`<div style="max-width:580px"><div class="steps">${[-1,...W.steps.map((_,j)=>j)].map(j=>`<i class="${j<i?"done":j===i?"cur":""}"></i>`).join("")}</div>
  <div style="font-size:2.6rem">${s.icon}</div><h2>${esc(s.title)}</h2>${s.where?`<p class="pill">📍 ${esc(s.where)}</p>`:""}<p style="font-size:1.08rem">${esc(s.body)}</p>
  <div class="row" style="margin-top:16px"><span class="muted sp">${i+2} of ${W.steps.length+1}</span>${i>=0?`<button class="ghost" id="wb">Back</button>`:""}<button id="wn">${last?"Let's go! 🚀":"Next"}</button></div></div>`;
  if(i>=0)d.querySelector("#wb").onclick=()=>{i--;draw();};
  d.querySelector("#wn").onclick=()=>{if(last){d.remove();if(S.seenNew!==W.version){S.seenNew=W.version;award("tour-new-"+W.version,10);save();}render();}else{i++;draw();}};};
 draw();}
function showTutorials(){const L=window.IA_TUTORIALS||[];const d=document.createElement("div");d.className="modal";d.onclick=e=>{if(e.target===d)d.remove();};
 d.innerHTML=`<div style="max-width:620px"><div class="row"><h2 class="sp">📚 How-to tutorials</h2><button class="ghost small" id="tx">Close</button></div>
 ${L.map(t=>`<details style="margin:8px 0"><summary style="cursor:pointer;font-weight:700">${esc(t.title)}</summary><ol>${t.steps.map(s=>`<li style="margin:.3em 0">${esc(s)}</li>`).join("")}</ol></details>`).join("")}</div>`;
 document.body.appendChild(d);d.querySelector("#tx").onclick=()=>d.remove();}
