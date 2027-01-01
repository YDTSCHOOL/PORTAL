/* "How do I...?" - the search box at the top of the teacher page. He types a question and the answer comes up.
   It works by itself: no internet service and no AI. Every answer is written here.
   To add or fix an answer, change HELP below:
     q = the question, k = other words he might type, a = the answer (a list means steps),
     t = what the teacher sees when only the principal can do it, at = the id of the button for "Show me where". */
(function(){
"use strict";
const HELP=[
 // ---- running the class
 {id:"start",g:"Running the class",q:"What should I do when class starts?",k:"what do I do in class begin beginning first steps today routine job supposed during lesson",a:["Pick <b>7th grade</b> or <b>8th grade</b> at the top. The class opens by itself at its regular time.","Check that every boy is signed in. A faded box means he isn't.","Walk around the room. Red on a box means go check on him.","Look at <b>Flags</b> for boys who need you.","The program teaches, grades and moves the boys on by itself."]},
 {id:"open",g:"Running the class",q:"How do I open the class?",k:"unlock start history is closed right now closed won't open boys cannot get in early another day extra time",at:"ctO",a:["Pick the grade at the top.","Find <b>Class time</b> on the right side (on a small screen, below the boys).","Press <b>Open the class now</b>. It opens right away, for 45 minutes.","The class opens by itself at its regular time, so you only need this for a different time."]},
 {id:"close",g:"Running the class",q:"How do I end or lock the class?",k:"close finish stop class over early shut dismiss end of class",at:"ctO",a:["Find <b>Class time</b> on the right side.","Press <b>Lock the class now</b>. The boys' work is saved.","The class locks by itself at the end of the period. If you locked it by mistake, press <b>Open the class now</b>."]},
 {id:"extend",g:"Running the class",q:"How do I add more time to the class?",k:"extend longer ten 10 minutes extra time running out late keep going",at:"ctX",a:["Find <b>Class time</b> on the right side.","Press <b>Add 10 minutes</b>. Press it again for 10 more."]},
 {id:"freeze",g:"Running the class",q:"How do I freeze all the screens?",k:"pause stop make them listen look at me talking eyes up everyone everybody attention quiet unfreeze whole class all boys talk to the class lock all screens",at:"frz",a:["Press the red <b>Freeze all screens</b> button at the top.","Every boy in that grade sees \u201cEyes up front.\u201d","Press <b>Unfreeze all screens</b> when you're ready for them to work."]},
 {id:"study",g:"Running the class",q:"How do I run a study session?",k:"review go over study time finished lessons practice before test end study",at:"ssOpen",a:["Press <b>Study session</b> at the top.","Pick the lessons and how many minutes, then press <b>Start now</b>.","Every boy's screen switches to lessons he has finished. Nothing counts for a grade.","It ends by itself, or press <b>End it now</b>. Each boy goes back to where he was."]},
 {id:"hold",g:"Running the class",q:"How do I keep the class from going past a lesson?",k:"hold back stop at lesson too far ahead set today's lesson choose lesson pick which lesson automatic pace",at:"lsn",a:["Find the <b>Lessons</b> menu at the top.","Pick <b>Stop at</b> and the lesson. No boy goes past it.","To let them move on again, pick <b>Automatic</b>."]},
 {id:"switch",g:"Running the class",q:"How do I switch between 7th and 8th grade?",k:"change grade other class seventh eighth see wrong class",a:["Press <b>7th grade</b> or <b>8th grade</b> at the top. Everything on the page changes to that class."]},
 {id:"schedule",g:"Running the class",p:1,q:"How do I change the class days or times?",k:"schedule regular period day hour move",at:"ctSave",a:["Pick the grade, then find <b>Class time</b>.","Type the days as numbers (1 is Monday, 3 is Wednesday) and set the start and end times.","Press <b>Save schedule</b>."],t:"Only the principal can change the regular schedule. You can open today's class, lock it or add 10 minutes under <b>Class time</b>."},
 {id:"extra",g:"Running the class",p:1,q:"How do I plan an extra class ahead of time?",k:"schedule future date planned another day makeup special class one time",at:"xfAdd",a:["Pick the grade, then find <b>Planned extra classes</b> under Class time.","Put in the date and the times, then press the green <b>Add</b> button.","It opens and locks by itself on that date. <b>Take off</b> cancels it."],t:"Only the principal can plan a class ahead. If you need the boys in right now, press <b>Open the class now</b> under Class time."},
 // ---- one boy
 {id:"pick",g:"One boy",q:"How do I see what a boy is doing?",k:"know if a boy is working watch live screen view look at his screen student monitor open boy page working on box tile",a:["Press his box. His live screen opens on the right side (on a small screen, below the boys).","You see his lesson, the part he is on and how he did today."]},
 {id:"idle",g:"One boy",q:"What do I do if a boy isn't working?",k:"get back to work idle lazy sitting doing nothing wasting time won't listen to me playing around goofing off nudge daydreaming off task not paying attention",at:"nud",a:["Press his box, then press <b>Get back to work</b>. The message shows on his screen.","For all of them at once, press <b>Tell every idle boy: \u201cGet back to work\u201d</b> at the top.","If he still isn't working, go to his desk."]},
 {id:"lock",g:"One boy",q:"How do I lock one boy's screen?",k:"stop him block turn off punish misbehaving behavior freeze one boy unlock his screen locked open his screen",at:"lck",a:["Press his box, then press <b>Lock his screen</b>.","To let him work again, press <b>Unlock his screen</b>."]},
 {id:"locked",g:"One boy",q:"Why is a boy's screen locked?",k:"locked by itself guessing unlock says your screen is locked rushing",at:"lck",a:["If it says <b>You left history</b>, he left his lesson. It opens by itself after 2 minutes.","Otherwise, you or the principal locked it, or the program locked it because he kept guessing.","Go to his desk and have him show you where he is in the reading.","Press his box, then <b>Unlock his screen</b>. If the program locked it for guessing, it also opens by itself after 3 minutes."]},
 {id:"message",g:"One boy",q:"How do I send a message to a boy?",k:"write note tell him talk to a boy text type words on his screen contact",at:"msg",a:["Press his box.","Type in the <b>Message</b> box and press <b>Send</b>. It shows on his screen."]},
 {id:"good",g:"One boy",q:"How do I tell a boy he did good work?",k:"praise thumbs up compliment great job reward encourage nice",at:"thu",a:["Press his box, then press the green <b>Good work</b> button. It shows on his screen."]},
 {id:"stuck",g:"One boy",q:"What do I do if a boy is stuck on a page?",k:"cannot go on next button won't move skip screen frozen program broken not letting him continue advance pass grade this screen dead end doesn't work bug glitch",at:"poB",a:["Have him press <b>Show me what's left</b> at the bottom of his page. It takes him to the part he missed.","If he is still stuck, press his box, then <b>Grade this screen and move him on</b>.","If the program isn't working, pick <b>The program is stuck</b>. What's left won't count against him.","If he just didn't do it, pick <b>He didn't do them</b>. What's left counts as missed."]},
 {id:"understand",g:"One boy",q:"What do I say if a boy doesn't understand?",k:"help explain confused hard question asks me answer don't know hint material",at:"teHere",a:["Press his box, then <b>Open his page in the Teacher's Edition</b>. You see his page with the answers and what to say.","Don't give him the answer. Ask him to show you the line in the reading that helps.","He also has a <b>Help</b> button on his screen that gives hints."]},
 {id:"guess",g:"One boy",q:"What do I do if a boy is guessing or rushing?",k:"clicking fast quick wrong answers too fast slow down warning not reading cheating random",a:["The program catches this. It warns him, then makes him go back and read, then locks his screen.","If you see <b>quick wrong answers</b> on his box, go to his desk. Ask him to show you the sentence that has the answer."]},
 {id:"left",g:"One boy",q:"What does \u201cleft the program\u201d mean?",k:"left the program leaving leaves keeps going out of other tab website internet switched away leaves cheating looking something else",a:["He went to another window or program for 3 seconds or more.","It is recorded every time. If the principal has turned the lock on, his lesson also locks for 2 minutes when he comes back, and then opens by itself.","You don't have to do anything."]},
 {id:"early",g:"One boy",q:"What does a boy do when he finishes early?",k:"done finished nothing to do bored extra work fast deep dive next lesson project ahead",a:"The program gives him more work by itself, such as the Deep Dive. He can start only one new lesson in each class. You don't have to do anything."},
 {id:"different",g:"One boy",q:"Why does one boy's screen look different?",k:"another not the same easier harder group level support advanced average his friend asks",a:"Tell him: \u201cEveryone's lesson changes based on how you answer.\u201d The program sets this by itself. Please don't discuss a boy's group or level in front of other boys."},
 {id:"group",g:"One boy",p:1,q:"How do I change a boy's group or reading level?",k:"easier harder level support advanced average move grade 5-6 reading version too hard too easy",at:"grp",a:["Press his box and find the <b>Group</b> menu.","<b>Automatic</b> lets the program decide. Any other choice keeps him there.","For easier reading, pick <b>Grade 5-6 reading</b>. It starts the next time he signs in."],t:"The program sets each boy's group by itself. If the work looks too hard or too easy for a boy, press his box and send a <b>Memo to the principal</b>."},
 {id:"move",g:"One boy",p:1,q:"How do I put a boy on a different lesson?",k:"move ahead back wrong lesson skip lesson next lesson change his lesson redo again repeat",at:"mvL",a:["Press his box and find the <b>Put him on</b> menu.","Pick the lesson, press <b>Move him</b>, then press it again.","He keeps his points. If he is signed in, he is signed out and starts there next time."],t:"Only the principal can put a boy on a different lesson. Press his box and send a <b>Memo to the principal</b>. If he is only stuck on one page, use <b>Grade this screen and move him on</b>."},
 // ---- signing in
 {id:"code",g:"Signing in",q:"Where do I find a boy's username and code?",k:"password pin forgot login log in sign in codes lost doesn't remember number",at:"codes",a:["Press <b>Sign-in codes</b> at the top.","Type his name in the search box.","Keep that screen away from the boys. The principal sees each time it is opened."]},
 {id:"cantin",g:"Signing in",q:"What do I do if a boy can't sign in?",k:"cannot login log in get in trouble wrong code not working access denied username isn't on the list won't let him too many tries wait",at:"codes",a:["Press <b>Sign-in codes</b> and check his username and code. He types his <b>username</b>, not his name.","After too many wrong tries, he has to wait 5 minutes.","If he sees \u201cHistory is closed right now,\u201d open the class under <b>Class time</b>.","If it still doesn't work, tell the principal."]},
 {id:"address",g:"Signing in",q:"What if a boy doesn't have the shortcut on his desktop?",k:"shortcut icon missing desktop website web address url link site type chrome open program find history",at:"addr",a:["Have him open Chrome.","At the top, he types <b>studentweb.ydtstudent.local</b> and presses Enter.","He signs in with his username and code, the same as always.","The address is always in the yellow box at the top of this page."]},
 {id:"kicked",g:"Signing in",q:"Why was a boy signed out?",k:"kicked out logged out another laptop two computers switched laptops lost his work saved gone",a:"A boy can use only one laptop at a time. If he signs in on a second one, the first one signs him out. He is also signed out if the principal moves him to a different lesson. Have him sign in again. His saved work is there."},
 {id:"laptop",g:"Signing in",q:"What do I do if a laptop isn't working?",k:"computer broken internet down connection offline refresh blank screen restart slow won't load frozen crashed charger battery",a:["Refresh the page (press F5) and have him sign in again if it asks.","If that doesn't help, move him to another laptop. His saved work comes with him.","If all the laptops have the problem, call the principal."]},
 {id:"mypass",g:"Signing in",p:1,q:"How do I change the teacher's password or username?",k:"my password forgot reset teacher login mine own account new password",at:"tpw",a:["Find <b>Teacher activity</b> on the right side.","Type the new one under <b>Teacher password</b> or <b>Teacher username</b> and press <b>Save</b>.","A password needs at least 6 characters."],t:"Only the principal can change your username or password. Ask him for a new one."},
 {id:"out",g:"Signing in",q:"How do I sign out?",k:"get out of this page close log out logout logoff leave exit finished my account",at:"out",a:"Press <b>Sign out</b> at the top. Always sign out before you leave the computer."},
 {id:"dash",g:"Signing in",q:"What do I do if this page isn't updating?",k:"dashboard frozen teacher page stuck not refreshing old information could not reach the school server blank error",a:["This page updates by itself every few seconds.","If it stops, refresh it (press F5). If it asks, sign in again.","If it says it can't reach the school server, check that you're on the school's internet, then tell the principal."]},
 // ---- attendance
 {id:"att",g:"Attendance",q:"How do I take attendance?",k:"mark present who is absent today here absent missing not here roll who is out",at:"atOpen",a:["Press <b>Attendance</b> at the top.","A boy who signs in is already marked <b>On time</b>.","For anyone else, press <b>Late, excused</b>, <b>Late, unexcused</b> or <b>Absent</b>."]},
 {id:"late",g:"Attendance",q:"How do I mark a boy late?",k:"tardy came late excused unexcused lateness",at:"atOpen",a:["Press <b>Attendance</b> at the top.","Next to his name, press <b>Late, excused</b> or <b>Late, unexcused</b>.","The program never marks a boy late by itself."]},
 {id:"leftearly",g:"Attendance",q:"How do I mark that a boy left early?",k:"went home leave early picked up dismissed left class",at:"atOpen",a:["Press <b>Attendance</b> at the top.","He has to be marked on time or late first.","Press <b>Left early</b> next to his name. Press it again to undo it."]},
 {id:"attfix",g:"Attendance",q:"How do I fix or look up attendance from another day?",k:"mistake change wrong yesterday last week past old history year total how many times late absent print attendance",at:"atOpen",a:["Press <b>Attendance</b> at the top.","Pick the date in the <b>Day</b> menu, then press the right button for him.","For the totals, press <b>So far this year</b>. <b>Print</b> prints what you see."]},
 // ---- grades and progress
 {id:"grades",g:"Grades and progress",q:"Where do I see the boys' grades?",k:"marks score average lesson grade report card how did he do result percent",at:"pvOpen",a:["For the whole class, press <b>Class progress</b>, then <b>So far this year</b>.","For one boy, press his box and look for <b>Lesson grades</b>."]},
 {id:"progress",g:"Grades and progress",q:"How do I see who is behind?",k:"class progress falling behind caught up needs help struggling how far weekly week daily today did no work ahead",at:"pvOpen",a:["Press <b>Class progress</b> at the top.","Pick <b>One class</b>, <b>Past 7 days</b> or <b>So far this year</b>.","Look at the <b>Needs a look</b> column. Press a boy's name to open him."]},
 {id:"grading",g:"Grades and progress",q:"Do I have to grade anything?",k:"mark check work correct papers how are grades worked out calculated grading lesson grade A B C mean",a:"No. The program grades every lesson and checkpoint. Questions and activities are 70% of a lesson grade, and backing up his decisions is 30%. The only thing marked by hand is a paper test or a written answer on a test you make."},
 {id:"chgrade",g:"Grades and progress",p:1,q:"How do I change a grade?",k:"fix wrong grade unfair raise lower letter mistake edit",at:"",a:["Press the boy's box and find <b>His decisions and grades</b>.","Use the <b>Change to</b> menu next to the letter. His percent changes too, and it goes in the log."],t:"Only the principal can change a grade. If one looks wrong, press the boy's box and send a <b>Memo to the principal</b>."},
 {id:"printprog",g:"Grades and progress",q:"How do I print the class progress?",k:"printout paper copy report list grades print grades",at:"pvOpen",a:["Press <b>Class progress</b> at the top.","Pick which dates you want, then press <b>Print</b>."]},
 {id:"checkpoint",g:"Grades and progress",q:"What is a checkpoint?",k:"quiz unit test after lessons automatic cumulative review score one try",a:"A short test that comes up by itself after every few lessons. Each boy gets one try and no hints, then fixes the questions he missed. You don't have to set it up. To see scores, press <b>Class progress</b>, then <b>So far this year</b>."},
 {id:"elite",g:"Grades and progress",q:"What is the Elite?",k:"star gold title legend captain all-star hall of fame member award deep dive reward",a:"The Elite are boys who did very well on the Deep Dive, the hard part at the end of a lesson. They have a gold star on their box, and the <b>Elite</b> list is on the right side. It's nice to mention them in class."},
 {id:"flags",g:"Grades and progress",q:"What are flags?",k:"flag warning alert check meaning needs me",a:"Flags are boys who may need you, such as one who keeps leaving the program or guessing. Each flag tells you what to do. The list is on the right side of this page."},
 {id:"colors",g:"Grades and progress",q:"What do the colors and dots mean?",k:"red green yellow blue orange dot color box faded gray status caught up idle working",a:["<b>Green dot:</b> working.","<b>Yellow dot, red box:</b> no activity for about a minute. He may just be reading, so check first.","<b>Red dot:</b> he left the program or his screen is locked.","<b>Blue dot:</b> finished.","<b>Faded box:</b> not signed in."],list:1},
 // ---- tests
 {id:"mktest",g:"Tests",q:"How do I make a test?",k:"create quiz exam testmaker give new assign schedule questions multiple choice",at:"tmOpen",a:["Press <b>Testmaker</b> at the top, then <b>Make a new test</b>.","Pick the lessons, how many questions and how hard.","Pick laptops or paper, and the date.","Press <b>Pick the questions</b>, look them over, then press <b>Save the test</b>."]},
 {id:"testday",g:"Tests",q:"How do the boys take a test?",k:"start test didn't open begin give test day laptops open exam when",at:"tmOpen",a:"On the test date, a laptop test opens by itself when a boy signs in during class. For a paper test, press <b>Testmaker</b>, then <b>Print the test</b>."},
 {id:"printtest",g:"Tests",q:"How do I print a test?",k:"paper test copies answer key version a b printing exam quiz",at:"tmOpen",a:["Press <b>Testmaker</b> at the top.","Find the test and press <b>Print the test</b>.","Print the test pages and the answer key."]},
 {id:"testscore",g:"Tests",q:"Where do I see or put in test scores?",k:"results marks enter paper score how did they do on the test grade a test",at:"tmOpen",a:["Press <b>Testmaker</b> at the top, find the test and press <b>Scores</b>.","Laptop scores are already there. For a paper test, type in each boy's score.","Only the principal can put in points for written answers."]},
 {id:"missed",g:"Tests",q:"What if a boy was absent for a test?",k:"missed makeup make up test out sick excuse not here",at:"tmOpen",a:["For a laptop test, he gets it by himself at his next class.","If he doesn't have to take it, press <b>Testmaker</b>, then <b>Scores</b>, then <b>Excuse</b> next to his name."]},
 {id:"chtest",g:"Tests",q:"How do I change, close or delete a test?",k:"edit remove cancel postpone move test date reschedule stop test",at:"tmOpen",a:["Press <b>Testmaker</b> at the top and find the test.","Press <b>Change it</b>, <b>Close the test</b> or <b>Delete</b>.","Once a boy has started, the questions can't change and the test can't be deleted. You can still change the date or close it."]},
 // ---- lessons
 {id:"te",g:"Lessons and answers",q:"Where do I find the answers to the lesson?",k:"teacher's edition teachers edition answer key guide book what is the lesson about teach notes correct answers",at:"teOpen",a:["Press <b>Teacher's Edition</b> at the top. It opens to today's lesson.","It shows every page the boys see, with the right answers marked."]},
 {id:"prep",g:"Lessons and answers",q:"How do I get ready for the lesson?",k:"prepare prep before class practice try the lesson myself sheet print one page guide walk around",at:"teOpen",a:["Press <b>Teacher's Edition</b> at the top.","Press <b>Print the sheet (2 pages)</b> and carry it with you while you walk around.","To try the lesson yourself, press <b>Do the lesson</b>. Nothing you do there is saved."]},
 {id:"follow",g:"Lessons and answers",q:"How do I see which page the class is on?",k:"follow my class what page are they up to everyone everybody on most boys page",at:"teOpen",a:["Press <b>Teacher's Edition</b> at the top.","Press <b>Follow my class</b>. The guide goes to the page most of the boys are on."]},
 {id:"paper",g:"Lessons and answers",p:1,q:"How do I print a lesson on paper for a boy?",k:"worksheet print lesson kept in detention recess homework hard copy no laptop packet",at:"plOpen",a:["Press the boy's box, then <b>Print his lesson on paper</b>.","Pick the whole lesson or only what's left, then press <b>Print this</b>.","When he hands it in, put in his score there and press <b>Mark it done</b>. If you marked the wrong boy, open him and press <b>Undo</b>."],t:"Only the principal can print a boy's lesson. Press the boy's box and send a <b>Memo to the principal</b> asking for it."},
 // ---- principal and parents
 {id:"memo",g:"Principal and parents",q:"How do I send a memo to the principal?",k:"tell report contact message principal problem office write up incident complain behavior ask",at:"memoB",a:["Press the boy's box, then <b>Memo to the principal</b>.","Type what happened and press <b>Send to the principal</b>. The boys don't see it."],pa:["The teacher sends memos from a boy's page or from Attendance.","New ones show at the top of this page. Press <b>Mark as read</b> when you're done.","<b>Show old memos</b> brings back the rest."]},
 {id:"textp",g:"Principal and parents",q:"How do I text the principal?",k:"text message sms phone cell urgent emergency right away need principal now come to the room reach",at:"txB",a:["Press <b>Text the principal</b> at the top of the page.","Type your text and press <b>Send the text</b>. It pops up on the principal's phone.","Look under <b>Your texts to the principal</b> to see that it was sent. If it says <b>Not sent</b>, call.","He can't answer on this page. If you don't see the button, it isn't turned on yet."],pa:["Find <b>Messages on your phone</b> on the right side and press <b>Turn on</b>.","On your phone, install the free app <b>ntfy</b>, press <b>+</b>, type your private code as the topic name and subscribe.","Press <b>Send me a test</b>. The teacher then has a <b>Text the principal</b> button.","The setup has to be run on the school server once before any of this works."]},
 {id:"parents",g:"Principal and parents",p:1,q:"How do I email a boy's parents?",k:"mother father parent letter home report call contact family notify",at:"rpt",a:["Press the boy's box, then <b>Email his parents</b>.","Type the parent's email and pick the kind of letter. You can change any words.","Press <b>Open in Gmail</b>, then press Send there. Nothing goes out by itself."],t:"Only the principal emails parents. Press the boy's box, then <b>Ask the principal to email his parents</b>.",tat:"sug"},
 {id:"roster",g:"Principal and parents",p:1,q:"How do I add or remove a boy?",k:"new student class list missing from the list roster delete take out add back enroll join",at:"rfN",a:["Pick the grade, then find <b>Add or remove a boy</b> on the right side.","To add him, type his name, username and a 4-digit code, then press <b>Add</b>.","To take a boy out, press his box, then <b>Take him out of American History</b>. His work is kept."],t:"Only the principal can add or remove a boy. Tell the principal if someone is missing from your list."},
 {id:"sees",g:"Principal and parents",q:"What can the principal see?",k:"does the principal know watch me log activity private record my actions",a:"The principal sees this whole page, plus what you send and change: messages, locks, attendance, memos, texts and tests.",pa:"You see everything the teacher sees. <b>Teacher activity</b>, on the right side, also lists what he sent and changed, with times."}
];
// other ways he might ask the same question. They are never shown; add more here when a question misses.
const SAY={
 start:"what do i do first|class is starting now what|what is my job during class|what am i supposed to do|how does this work|how do i begin the lesson|how do i run the class|i am a substitute what do i do|what is my role|what do i do now",
 open:"boys see history is closed right now|it says closed|let the boys in|the class did not open|how do i let them start|open class early|class is locked how do i unlock it|start class at a different time",
 close:"how do i finish class|stop the class|end the period|class is over what do i press|close the program for everyone|shut it down for today|how do i dismiss the class|the bell rang",
 extend:"they need more time|give them extra minutes|class is ending and they are not done|keep the class open longer|make class longer|time is running out|stay open after the bell",
 freeze:"stop everyone at once|get everyone's attention|pause all the computers|i need them to listen to me|make all the screens stop|lock everybody|turn off all the screens|how do i unfreeze the screens|i want to talk to the class|i froze the screens and can't undo it|the screens are still frozen|put everybody on hold",
 study:"review for a test|let them study|go over old lessons with the class|have the class review|practice what they learned|study time for everyone|end the study session",
 hold:"keep everyone on the same lesson|do not let them go ahead|they are going too far ahead|set the lesson for today|stop at a lesson|choose what lesson they do|slow the class down|how do i set it back to automatic|they are getting ahead|make the lesson shorter",
 switch:"see the other class|go to 8th grade|go to 7th grade|wrong class is showing|change to the other grade|i see the wrong boys",
 schedule:"change when class meets|class is at a different time now|move class to tuesday|set the regular class time|new schedule|change the period|there is no class today",
 extra:"schedule a class for next week|add a makeup class|set up a class on another day|plan a class for thursday|have an extra history class|cancel an extra class|we have class on friday this week",
 pick:"see a boy's screen|look at what he is working on|what is this boy up to|check on one boy|open a boy|watch him work|see one student's work|what lesson is he on|how do i know if a boy is working",
 idle:"he is not working|a boy is just sitting there|he is daydreaming|boys are fooling around|he refuses to work|make him work|he is wasting time|how do i get him back on task|tell all the lazy boys to work|a boy won't listen|he is talking to his friend|staring at the wall|looking out the window|not doing anything|doing nothing|he is driving me crazy|he put his head down on the desk|he is sleeping|he is on the same page for ten minutes",
 lock:"stop one boy from working|block his computer|turn off his screen|he is misbehaving lock him|how do i unlock him|punish a boy|take away his screen|open his screen again",
 locked:"his screen says locked|the program locked him out|screen locked by itself|why did it lock|he says his screen is locked|what does it mean your screen is locked",
 message:"write to a boy|type something to him|send him a note|tell him something on the computer|talk to a boy on his screen|say something without going over|put words on his screen|send a quick note to a boy",
 good:"tell him nice job|give him a thumbs up|compliment a boy|encourage a boy|praise him|he is working well how do i tell him|reward a boy",
 stuck:"he cannot go to the next page|the next button is not working|it won't let him continue|he can't move on|skip a page|a question is broken|he keeps getting it wrong and can't go on|the program is not letting him finish|move him to the next screen|he put the right answer and it says wrong|he answered everything and it won't go|he did everything and nothing happens",
 understand:"he has a question about the lesson|he asks me what the answer is|he does not get it|the question is confusing him|i don't know how to help him|he needs help with the work|he doesn't know what to do|explain the question to him|what do i tell him when he asks for help",
 guess:"he is just clicking|he is going too fast|he is not reading|he is picking any answer|he is rushing through|quick wrong answers|how do i know if he is cheating|slow him down|he got a slow down warning|how do i catch cheaters|he is copying",
 left:"he went to a different website|he is on another page|he keeps leaving the lesson|a boy closed the program|he is looking at something else|what is left 2x|he is playing a game on the laptop|he walked away from the lesson|he is on youtube|he is on google",
 early:"he is done what should he do|he finished and has nothing to do|he is bored|give him more work|a boy finished the lesson|can he start the next lesson|what is the deep dive|extra work for fast boys|he finished what now|does he get points for finishing",
 different:"why does he have different questions|his work is easier than mine|boys ask why it is not the same|two boys have different work|why is his lesson longer|what do i tell a boy who asks why his is different",
 group:"make the work easier for a boy|the work is too hard for him|the work is too easy for him|put him in a higher level|change his level|he can't read this|give him easier reading|he needs harder work|he wants harder questions",
 move:"he is on the wrong lesson|send him back a lesson|let him redo a lesson|skip him to the next lesson|he was absent and is behind move him up|he already did this lesson|put him back|start the lesson over",
 code:"what is his password|he forgot his pin|look up a username|find his login|he doesn't remember his code|where are the codes|print the codes|what does he type to sign in|username",
 cantin:"he can't log in|it says wrong code|it won't take his password|sign in is not working|he is locked out|username isn't on the list|too many wrong tries|he can't get into the program|it says that code isn't right",
 address:"there is no shortcut|he can't find the program|the icon is not on his desktop|the shortcut is missing|what is the website|what is the url|what is the web address|what do they type in chrome|how does he open the program|where is the link for the boys|how do the boys get to the history program",
 kicked:"it logged him out|he was signed out in the middle|he lost his work|his work disappeared|it says you were signed out|he switched computers|did his work get saved|he is on two laptops|he got signed out by himself|he got kicked out",
 laptop:"the computer froze|his laptop died|the wifi is out|the page is blank|the computer is slow|the laptop won't turn on|the program won't load|need a different laptop|no internet|his screen went white|the screen is black",
 mypass:"i forgot my password|change my login|i can't get into my account|i want a new password|what is my username|teacher can't sign in|i can't remember my own password",
 out:"how do i leave|log off|close my account|exit the dashboard|get out of here|i am finished how do i log out|get out of this",
 dash:"my page is stuck|the dashboard froze|it is not showing the boys|the numbers are not changing|this page is old|could not reach the school server|the teacher page is not working|nothing is loading on my screen|my screen isn't changing",
 att:"who is here|who is missing today|mark a boy absent|take roll|mark who came|he is not here today|check who came to class|which boys didn't come|two boys are out today|a boy is out sick",
 late:"he came in late|he walked in after class started|mark tardy|he had a note for being late|late with an excuse|late without an excuse|is he marked late automatically",
 leftearly:"he went home|his mother picked him up|he left in the middle of class|he had to go to the dentist|he was sent out of class|he got sick and left|leaving before the end|he has an appointment|he has a doctor appointment|he walked out of the room",
 attfix:"i marked the wrong boy absent|change yesterday's attendance|i forgot to take attendance|how many days did he miss|how many times was he late|see attendance for the year|print the attendance|undo a mark|i put absent by accident|i pressed the wrong attendance button",
 grades:"what did he get|how did he do on the lesson|show me his marks|what is his average|see everyone's scores|where are the report card grades|how is he doing in history|his lesson grade|what grade does he have|he wants to know what he got",
 progress:"who is falling behind|who needs help|how is the class doing|who did no work|what did they do last week|how far is everyone|which boys are ahead|did he do his work yesterday|see how the week went|who didn't finish|who is the furthest back|who is last",
 grading:"do i need to mark papers|does the program grade it|how is the grade figured out|what is the grade based on|do i check their answers|who grades the work|what does a b mean|how does he get an a|how much is the lesson worth|how many points is it worth",
 chgrade:"his grade is wrong|can i raise his grade|fix a grade|he deserves a better grade|he says his grade isn't fair|lower his grade|take off points|give him extra credit",
 printprog:"print the grades|get a paper copy of the grades|print a report|print how everyone is doing|make a printout for the principal|print the list of grades",
 checkpoint:"what is this test that popped up|it says checkpoint|did i give them this test|why are they taking a test|when is the next checkpoint|can he retake the checkpoint|how many tries on a checkpoint|a quiz came up by itself",
 elite:"what is the gold star|how does a boy get into the elite|what is hall of fame|what does captain mean|who is in the elite|what is all-star|how do they earn a title|what is the star next to his name",
 flags:"what does flags to check mean|why is there a flag|where are the flags|what do i do with a flag|a boy has a flag|what are the warnings|what does this warning mean",
 colors:"what does red mean|what does yellow mean|why is his box red|what is the green dot|what is the blue dot|why is his box faded|what do the dots mean|why is it gray|why is his box pink|what does idle mean",
 mktest:"give a quiz|set up a test|i want to test them|create an exam|write my own test|add questions to a test|make a test on two lessons|assign a test for next week|make the test harder|make the test easier|how long should the test be",
 testday:"how do i start the test|give out the test|the test didn't come up|when does the test open|how do they get to the test|begin the test on the laptops|test is today what do i do",
 printtest:"get paper copies of the test|print the answer key for the test|give the test on paper|print a quiz|make copies of the test|different versions of the test|he lost his test paper",
 testscore:"how did they do on the test|put in the test marks|enter scores|see the quiz results|type in paper test grades|who failed the test|what did he get on the test",
 missed:"he wasn't here for the test|makeup test|he needs to take the test he missed|absent on test day|he doesn't have to take the test|excuse him from the test|take the test another day",
 chtest:"push off the test|move the test to another day|cancel the test|get rid of a test|change a question on the test|fix a test i made|stop the test|erase a test|the test is on the wrong day",
 te:"what is the right answer|where is the answer key|show me the answers|what is the lesson about|open the teacher's guide|i need the teacher's edition|look up an answer|what is today's lesson|see the reading the boys have|is there an answer sheet|answers to the questions",
 prep:"get ready for tomorrow|how do i prepare|try the lesson myself|print a page to hold in class|do the lesson like a student|learn the lesson before class|what should i carry around the room|print the sheet",
 follow:"what page is everyone on|where is most of the class|what part are they up to|follow along with the class|keep up with the class|which part are most boys doing|what section is the class up to",
 paper:"he can't use a laptop|give him the lesson on paper|he is staying in from recess and needs work|print his work|make a worksheet for him|he needs to finish at home|print the lesson",
 textp:"text the principal|send a text to the principal|send the principal a text message|message the principal's phone|i need the principal right now|get the principal to come|text his phone|how do i reach the principal fast|sms|can i text the office|get texts on my phone|ntfy app|alert on my phone|get a new code",
 memo:"tell the principal something|report a boy|i have a problem with a boy|write to the office|let the principal know|send a note to the principal|contact the principal|a boy was chutzpadik|ask the principal for help|who do i tell if there is a fight|he is fighting|he was rude to me",
 parents:"call his mother|write to his father|let his parents know|send a letter home|tell his parents he did well|tell his parents he is not working|contact home|email home|send home a note about his behavior",
 roster:"a new boy joined the class|a boy is not on my list|his name is missing|take a boy off the list|a boy left the school|put a new student in|he is not in the class list|spell his name right",
 sees:"is the principal watching|does he know what i do|who can see this page|does the principal see my messages|is this private|can the principal see me|can the boss see this"};
const POP=["start","stuck","cantin","idle","freeze","att"];

/* ---------- finding the answer ---------- */
const STOP=new Set("a an the i me my do does did how to of on in is are be it its this that for and or can could should would will what where when why who which there with if at up get have has had was were you your we our he she his him her they them their page want need needs please show tell find see go one some any just about so from way make happens happen im id whats hows wheres theres mean means".split(" "));
const SAME=[["boy","student","kid","child","children","pupil","talmid","guy","bochur"],["lock","block"],["laptop","computer","chromebook","device","machine"],["code","pin","password","passcode"],["signin","login","logon"],["late","tardy"],["absent","missing"],["test","exam","quiz"],["grade","mark","score"],["parent","mother","father","mom","dad"],["freeze","pause"],["stuck","trapped"],["message","text"],["print","printout"],["email","mail"],["memo","note"],["guess","guessing"],["delete","remove"],["finish","done","complete"],["bathroom","restroom"],["lesson","assignment"],["idle","lazy"],["teacher","rebbi"],["principal","menahel"],["time","minutes"]];
const stem=w=>{w=w.replace(/'s$|'$/,"").replace(/'/g,"");if(w.length>5&&w.endsWith("ing"))w=w.slice(0,-3);else if(w.length>4&&w.endsWith("ied"))w=w.slice(0,-3)+"y";else if(w.length>4&&w.endsWith("ies"))w=w.slice(0,-3)+"y";else if(w.length>4&&w.endsWith("ed"))w=w.slice(0,-2);else if(w.length>3&&w.endsWith("s")&&!w.endsWith("ss"))w=w.slice(0,-1);if(w.length>3&&/([^aeiouls])\1$/.test(w))w=w.slice(0,-1);if(w.length>4&&w.endsWith("e"))w=w.slice(0,-1);return w};
const MAP={};SAME.forEach(r=>r.forEach(w=>{MAP[stem(w)]=stem(r[0])}));
const norm=t=>String(t).toLowerCase().replace(/<[^>]+>/g," ").replace(/[\u2018\u2019]/g,"'").replace(/\b(can't|cant|won't|wont|isn't|isnt|doesn't|doesnt|don't|dont|didn't|didnt|wouldn't)\b/g," cannot ").replace(/\b(sign|log)(ed|ged|ging|ing|s)?[ -]?(in|on)\b/g," signin ").replace(/\b(sign|log)(ed|ged|ging|ing|s)?[ -]?(out|off)\b/g," signout ").replace(/\bmake ?up\b/g," makeup ").replace(/\b7th\b/g,"seventh").replace(/\b8th\b/g,"eighth").replace(/[^a-z0-9' ]+/g," ");
const words=t=>norm(t).split(/\s+/).filter(w=>w&&!STOP.has(w)).map(stem).map(w=>MAP[w]||w).filter(w=>w.length>1||/\d/.test(w));
// one letter wrong, missing, extra or switched still counts
function near(a,b){if(a===b)return true;const n=a.length,m=b.length;if(Math.min(n,m)<5||Math.abs(n-m)>1)return false;let i=0;while(i<n&&i<m&&a[i]===b[i])i++;if(n===m)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));return n>m?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
const DULL=new Set(["boy","class","today","screen","page"].map(stem)); // in nearly every question, so they say little
let ROLE="teacher",IDX=null,DF=null,ALLW=null;
const ansOf=h=>ROLE==="principal"?(h.pa||h.a):(h.p?h.t:h.a);
const atOf=h=>ROLE==="principal"?(h.pa?"":h.at):(h.p?h.tat||"":h.at);
const every=t=>norm(t).split(/\s+/).filter(Boolean).map(stem).map(w=>MAP[w]||w); // small words too, for comparing whole questions
let PDF={},PALL=new Set(),PN=1;
function build(){DF={};PDF={};PALL=new Set();PN=0;
  IDX=HELP.map(h=>{const a=ansOf(h),ways=[h.q].concat((SAY[h.id]||"").split("|")).filter(Boolean),o={h,q:new Set(words(h.q)),k:new Set(words(h.k+" "+ways.join(" "))),a:new Set(words(Array.isArray(a)?a.join(" "):a))};
    o.w=ways.map(t=>({s:new Set(every(t)),t:0}));o.w.forEach(x=>{PN++;x.s.forEach(w=>{PDF[w]=(PDF[w]||0)+1;PALL.add(w)})});
    new Set([...o.q,...o.k]).forEach(w=>DF[w]=(DF[w]||0)+1);return o});
  IDX.forEach(o=>o.w.forEach(x=>x.s.forEach(w=>x.t+=Math.log(1+PN/PDF[w]))));
  ALLW=new Set();IDX.forEach(o=>[o.q,o.k,o.a].forEach(s=>s.forEach(w=>ALLW.add(w))))}
// "why is..." and "do I have to..." are different questions from "how do I..."
const kind=t=>{t=norm(t).trim();return /\bwhy\b|how come/.test(t)?"why":/^(do|must|should) i\b/.test(t)?"must":/\bmeans?\b/.test(t)?"mean":""};
function search(text,typing){
  const kd=kind(text)||"-";if(!IDX)build();
  const ws=[...new Set(words(text))],all=[...new Set(every(text))];if(!all.length)return [];
  const last=typing&&/[a-z0-9]$/i.test(text)?all[all.length-1]:"";
  // each word he typed, matched to the words we know: the same, one letter off, or the start of the word he is typing now
  const fit=(w,known)=>{if(known.has(w))return [[w,1]];const o=[];known.forEach(x=>{if(w===last&&w.length>=3&&x.startsWith(w))o.push([x,.8]);else if(near(w,x))o.push([x,.7])});return o};
  const opts=ws.map(w=>fit(w,ALLW)),pw=all.map(w=>fit(w,PALL)),lost=opts.filter(o=>!o.length).length;
  const wt=w=>Math.log(1+PN/(PDF[w]||1)),mine=pw.reduce((a,o)=>a+(o.length?Math.max(...o.map(x=>wt(x[0]))):wt("")),0);
  const res=IDX.map(o=>{let s=0,hit=0,best=0;
    // 1. the words themselves
    opts.forEach(op=>{let b=0;op.forEach(([w,m])=>{const rare=Math.log(1+HELP.length/(DF[w]||HELP.length/3))*(DULL.has(w)?.55:1);b=Math.max(b,(o.q.has(w)?3:o.k.has(w)?2:o.a.has(w)?.7:0)*rare*m)});if(b){s+=b;hit++}});
    if(ws.length)s*=.55+.45*hit/ws.length;
    // 2. how close his whole question is to one of the ways it can be asked
    o.w.forEach(ph=>{let c=0;pw.forEach(op=>{let b=0;op.forEach(([w,m])=>{if(ph.s.has(w))b=Math.max(b,wt(w)*m)});c+=b});best=Math.max(best,2*c/(mine+ph.t||1))});
    s=s*(.6+best)+best*best*18;if(kind(o.h.q)===kd)s*=1.2;return {h:o.h,s,best}}).sort((a,b)=>b.s-a.s);
  const top=res[0],ok=top.best>=.6||(ws.length>lost&&top.s>=3&&(lost*2<ws.length||top.best>=.45));
  return ok?res.filter(x=>x.s>=top.s*.4).slice(0,5).map(x=>x.h):[];
}

/* ---------- the box on the page ---------- */
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));
let box=null,openId="",all=false;
const css=`#helpbar{max-width:1440px;margin:0 auto;padding:14px 16px 0;position:relative;z-index:6}
#helpbar[hidden]{display:none}
#helpbar .hrow{display:flex;align-items:center;gap:12px;background:#fff;border:2px solid #1f3b73;border-radius:12px;padding:6px 8px 6px 16px}
#helpbar .hrow:focus-within{outline:3px solid #3b6fd8;outline-offset:2px}
#helpbar label{flex:none;font-weight:700;font-size:17px;color:#1f3b73;white-space:nowrap}
#helpbar input{flex:1 1 auto;border:0;outline:0;background:none;font-size:17px;color:#121417;min-height:44px;width:100%}
#helpbar input::placeholder{color:#5b6270}
#helpbar button{border:1px solid #b4bbc6;background:#f3f4f6;color:#121417;border-radius:8px;min-height:44px;padding:8px 14px;font-weight:700;font-size:15px}
#helpout{position:absolute;left:16px;right:16px;top:100%;margin-top:6px;background:#fff;border:1px solid #b4bbc6;border-radius:12px;box-shadow:0 12px 36px rgba(10,20,30,.28);padding:16px 18px;max-width:820px;max-height:min(70vh,640px);overflow:auto}
#helpout[hidden]{display:none}
#helpout h2{margin:0 0 6px;font-size:20px;line-height:1.3}
#helpout h3{margin:16px 0 6px;font-size:15px;color:#5b6270}
#helpout p{margin:0 0 10px;font-size:16px}
#helpout ol,#helpout ul{margin:0 0 12px;padding-left:24px;font-size:16px}#helpout li{margin:0 0 6px}
#helpout .hq{display:block;width:100%;text-align:left;background:none;border:0;border-top:1px solid #dde1e7;border-radius:0;font-weight:600;padding:10px 2px;color:#1f3b73}
#helpout .hq:hover{background:#f3f4f6}
#helpout .hshow{background:#1f3b73;border-color:#1f3b73;color:#fff}
#helpout .hall{margin:12px 0 0}#helpout .hshow{margin:0 8px 0 0}
#helpring{position:fixed;z-index:7;border:5px solid #e0a100;border-radius:14px;pointer-events:none;box-shadow:0 0 0 4px rgba(255,255,255,.9)}
#helpring[hidden]{display:none}
@media(max-width:640px){#helpbar .hrow{flex-wrap:wrap;gap:0 10px;padding:8px 10px}#helpbar label{flex:0 0 100%}#helpbar input{flex:1 1 0}}
@media print{#helpbar,#helpring{display:none!important}}`;
const body=h=>{const a=ansOf(h);return Array.isArray(a)?h.list?`<ul>${a.map(x=>`<li>${x}</li>`).join("")}</ul>`:`<ol>${a.map(x=>`<li>${x}</li>`).join("")}</ol>`:`<p>${a}</p>`};
const card=h=>`<h2>${esc(h.q)}</h2>${body(h)}${atOf(h)?`<button class="hshow" data-hs="${h.id}">Show me where</button>`:""}`;
const link=h=>`<button class="hq" data-hq="${h.id}">${esc(h.q)}</button>`;
function render(){
  const out=$("helpout"),v=$("helpq").value,typed=v.trim();$("helpx").hidden=out.hidden=!box;if(!box)return;
  let h="";const one=HELP.find(x=>x.id===openId);
  if(all){let g="";h=HELP.map(x=>(x.g!==g?`<h3>${esc(g=x.g)}</h3>`:"")+link(x)).join("")}
  else{const r=typed?search(v,document.activeElement===$("helpq")):[],top=one||r[0];
    if(top)h=card(top)+(r.filter(x=>x!==top).length?`<h3>Or did you mean</h3>${r.filter(x=>x!==top).slice(0,4).map(link).join("")}`:"");
    else if(typed.length>2)h=`<h2>No answer for that yet</h2><p>Try one or two plain words, such as <b>late</b>, <b>stuck</b> or <b>test</b>. You can also ask the principal.</p>`;
    else h=`<h3 style="margin-top:0">Common questions</h3>${POP.map(i=>link(HELP.find(x=>x.id===i))).join("")}`}
  h+=`<button class="hall" data-ha="1">${all?"Back":"See every question"}</button>`;
  out.innerHTML=h;out.scrollTop=0;
}
function close(){box=false;all=false;openId="";$("helpq").blur();render()}
let ringT=0;
function where(h){
  const id=atOf(h);close();["pvBack","atBk"].forEach(i=>{if($(i))$(i).click()}); // the buttons are on the live page
  clearInterval(ringT);const ring=$("helpring");let n=0,moved=false;
  const step=()=>{const e=$(id);if(!e||++n>50){if(n>50||!e&&++n>20){clearInterval(ringT);ring.hidden=true;if(!moved&&n)say(h)}return}
    if(!moved){moved=true;e.scrollIntoView({block:"center"})}
    const r=e.getBoundingClientRect();ring.hidden=false;ring.style.left=r.left-9+"px";ring.style.top=r.top-9+"px";ring.style.width=r.width+18+"px";ring.style.height=r.height+18+"px"};
  step();ringT=setInterval(step,100);
}
// the button isn't on the page right now, for example because no boy is signed in
function say(h){box=true;openId=h.id;render();$("helpout").insertAdjacentHTML("afterbegin",`<p><b>That button isn't on the page right now.</b> ${["poB","teHere"].includes(atOf(h))?"It shows when you open a boy who is signed in and working.":"Open a boy first, or check the steps below."}</p>`)}
function make(){
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  const d=document.createElement("div");d.id="helpbar";d.hidden=true;d.setAttribute("role","search");
  d.innerHTML=`<div class="hrow"><label for="helpq">How do I\u2026?</label><input id="helpq" type="text" autocomplete="off" maxlength="160" placeholder="Type your question here"><button id="helpx" hidden>Close</button></div><div id="helpout" aria-live="polite" hidden></div>`;
  document.body.insertBefore(d,document.body.firstChild);
  const ring=document.createElement("div");ring.id="helpring";ring.hidden=true;document.body.appendChild(ring);
  const q=$("helpq");q.onfocus=()=>{if(!box){box=true;render()}};q.oninput=()=>{box=true;all=false;openId="";render()};
  q.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();q.blur();render()}};
  $("helpx").onclick=()=>{q.value="";close()};
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&box)close()});
  document.addEventListener("pointerdown",e=>{if(box&&!d.contains(e.target))close()});
  $("helpout").onclick=e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.ha){all=!all;openId="";render()}else if(b.dataset.hq){all=false;openId=b.dataset.hq;render()}else if(b.dataset.hs)where(HELP.find(x=>x.id===b.dataset.hs))};
}
make();
window.HELPBAR={
  show(role){if(role!==ROLE){ROLE=role;IDX=null}$("helpbar").hidden=false},
  hide(){$("helpq").value="";box=false;all=false;openId="";render();$("helpbar").hidden=true;$("helpring").hidden=true;clearInterval(ringT)},
  search:(t,r)=>{if(r&&r!==ROLE){ROLE=r;IDX=null}return search(t,false).map(h=>h.id)},list:HELP
};
})();
