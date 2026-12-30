// Folio 5 settings (the 5th-6th grade program). The database details are already filled in.
// NEVER paste the Supabase secret key here; only the publishable key.
window.FOLIO_CONFIG = {
  SUPABASE_URL: "https://belathxxgwayxdmiqvpd.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_Kxuxi919RbsmEk-p8iNt-w_zm6BsRI9",

  // Prize tickets: every 5th thing he builds in his town earns a prize ticket
  // ("show your teacher"). Change 5 to another number, or 0 to turn tickets off.
  PRIZE_EVERY: 5,

  // The game: shop, power-ups, and daily challenges.
  GAME: {
    powerupsPerMission: 3,   // how many power-ups he can use in one mission
    challengeCoins: 15,      // coins for winning the daily challenge
    silverPerGold: 2,        // how many silver coins trade for 1 gold coin
    // Bonus goal: extra coins for finishing each of the next few missions.
    // Counts from the first sign-in after Dec 30, 2026. users: who has the goal (remove a name to end it).
    bonusGoal: { users: ["yaakov", "demo"], missions: 10, coinsEach: 100 }
  },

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
