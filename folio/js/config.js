// Folio settings. The database details are already filled in.
// NEVER paste the Supabase secret key here; only the publishable key.
window.FOLIO_CONFIG = {
  SUPABASE_URL: "https://belathxxgwayxdmiqvpd.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_Kxuxi919RbsmEk-p8iNt-w_zm6BsRI9",

  // The 5th-6th grade lessons now live in their own program, Folio 5 (the folio5 folder).
  // Leave this list empty. (Names here would load lessons from a content-gl folder, which Folio no longer has.)
  GRADE_LEVEL_USERS: [],

  // Prize tickets: every 5th thing he builds in his town earns a prize ticket
  // ("show your teacher"). Change 5 to another number, or 0 to turn tickets off.
  PRIZE_EVERY: 5,

  // The game: shop, power-ups, and daily challenges.
  GAME: {
    powerupsPerMission: 3,   // how many power-ups he can use in one mission
    challengeCoins: 15       // coins for winning the daily challenge
  },

  // Folio 2.0: story seasons (40 missions, 10 weeks). Turned OFF Dec 24, 2026: too hard for Elazar.
  // on: true starts them at the student's
  // next mission. His older lessons that he has not done yet come back afterward.
  // Try it first at preview.html, which never touches real students.
  // onePerDay: true opens one new chapter a day, so 40 chapters last 10 weeks at 4 days a week.
  // After the day's chapter he can play the Word Vault. Change it to false to let him go as fast as he likes.
  SEASONS: { on: false, onePerDay: true },

  // Mixed weeks: a different kind of mission each day for six weeks (detective, choose your path, escape room,
  // editor, and a regular lesson). Turned ON Dec 28, 2026. They start at the student's next mission.
  // His regular lessons go on, in order, on the regular days and afterward.
  MIX: { on: true },

  // Daily hard stop. At this time Folio saves everything, shows a
  // "Great work today!" message, and signs him out. He can sign in any
  // other time of day; right after the stop, Folio stays closed for a short while.
  SESSION: {
    stopAt: "16:00",       // 24-hour time: "16:00" is 4:00 PM
    closedMinutes: 30,     // stays closed this long after the stop (reopens at 4:30)
    warnMinutes: 5,        // a friendly warning this many minutes before the stop
    enforce: true,         // set to false to turn the hard stop off completely
    // Usernames listed here are never stopped (for testing).
    anytimeUsers: ["demo", "test"]
  }
};
