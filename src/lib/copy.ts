/**
 * Edge Swiss voice: earnest, direct, active. Short sentences.
 * Verbs on buttons, nouns in navigation. No hype, no exclamation marks,
 * no emoji, no betting words. Money as R1,250.00, big numbers as R300,000.
 */

export const CTA = {
  primary: "Play now →",
  add: "Add to basket →",
  proceed: "Proceed to play →",
  play: "Play Spot the Ball →",
  checkout: "Pay and lock picks →",
  join: "Join free →",
  viewPrize: "View prize →",
  viewResult: "View the result →",
  howItWorks: "How it works →",
} as const;

export const HOME = {
  heroTitle: "Spot the ball.",
  heroTurn: "Win the prize.",
  heroLead:
    "Cars, gold, watches, travel, tech and cash. Choose a prize, study the match photo and mark where the centre of the ball was. The closest pick wins it.",
  prizeListLabel: "The prize list",
  prizeListTitle: "Every prize",
  prizeListTurn: "on the board",
  howLabel: "How it works",
  howTitle: "Four steps",
  howTurn: "to a prize",
  resultLabel: "Last result",
  closeTitle: "One ticket.",
  closeTurn: "One pick.",
  closeLead: "Choose a prize. Mark where the ball was. Five judges decide. The closest pick in the competition wins the prize it was played for.",
} as const;

export const HOW_STEPS = [
  {
    n: "01",
    title: "Browse the prizes",
    body: "One competition is open at a time, with many prizes in it: cars, gold, tech, travel, watches, art, cash and luxury. Choose the prize you want to play for.",
  },
  {
    n: "02",
    title: "Add tickets to your basket",
    body: "Each ticket is bought for one prize, at that prize's price, and is one pick on the competition's match photo. Mix prizes in one basket. Bulk discounts count every ticket in the basket: 3+ tickets 5% off, 5+ 10%, 10+ 15%.",
  },
  {
    n: "03",
    title: "Place your picks",
    body: "The ball is gone from the photo. Study it. Mark where its centre sat. Drag any pick to adjust it until you pay, inside the game.",
  },
  {
    n: "04",
    title: "Closest pick wins",
    body: "Five experts mark the ball independently. The single closest pick in the whole competition wins, and it wins the prize that ticket was bought for.",
  },
] as const;

export const PRIZES = {
  title: "Prize shop.",
  turn: "Pick your prize.",
  contractNote:
    "One competition, many prizes, one match photo. Each ticket is bought for one prize. When the competition closes, five judges mark the ball and the ticket closest to the panel's mean mark, measured in a straight line, wins the prize it was bought for.",
} as const;

export const HOW_IT_WORKS = {
  title: "Skill, not luck.",
  turn: "A straight line.",
  lead:
    "Edge Swiss is a skill competition. The paid competitions have no draw and no random number. Whatever the prize, the winner is the person whose pick lands closest to where the judges say the ball was.",
  tableTitle: "The rules in one table",
} as const;

export const JUDGING = {
  title: "The panel decides.",
  turn: "Then an attorney signs.",
  label: "Five experts, one mark each",
  lead:
    "When a competition closes, the entry ledger is sealed and its head hash is published. No ticket can be added or changed after that point.",
} as const;

export const JOIN = {
  label: "Free membership",
  title: "Join the members'",
  turn: "monthly draw",
  lead:
    "Free to join. Members enter the monthly draw automatically. No purchase, no ticket, no payment of any kind.",
  note:
    "The members' draw is a free promotional competition. It is separate from the paid skill competitions. Winning a paid competition needs a correctly judged pick, not chance.",
} as const;

export const AUTH = {
  emailHint: "We email one sign-in link. No password.",
  agree: "I am 18 or older, I live in South Africa and I accept the rules and privacy notice.",
  google: "Continue with Google →",
  sending: "Sending",
  already: "Already a member? The same link signs you in.",
  howLink: "How it works",
  sentLabel: "Link sent",
  sentTitle: "Check your email.",
  sentBody: "We sent a sign-in link to {email}. It works once and expires in an hour.",
  otherEmail: "Use another email address",
  badEmail: "Enter a valid email address.",
  mustAgree: "Confirm that you are 18 or older and accept the rules.",
  tooMany: "Too many sign-in emails were requested. Wait a few minutes and try again.",
  sendFailed: "We could not send the link. Try again.",
  googleFailed: "Google sign-in could not start. Try the email link.",
  notConnected: "Sign-in is not connected yet.",
  working: "Signing you in",
  suspended: "This account is suspended. You cannot sign in, play or check out. If you think this is a mistake, email support@edgeswiss.co.za.",
  linkFailed: "This sign-in link has expired or was already used. Ask for a new one.",
  newLink: "Get a sign-in link →",
  signedInAs: "Signed in as",
  toAccount: "Open your account →",
  toPlay: "Continue to play →",
  forPlay: "Join free or sign in to play. Your basket is kept.",
  signedOut: "You are signed out. Sign in to see your account.",
  accountTitle: "Your account.",
  accountTurn: "Your details.",
  news: "Email me when a new prize opens and when results are published.",
  save: "Save details",
  saving: "Saving",
  saved: "Details saved.",
  saveFailed: "We could not save your details. Try again.",
  signOut: "Sign out",
  toPrizes: "See the prizes →",
  toEntries: "My entries →",
  idNote: "Before a prize is handed over we verify the winner's South African ID and phone number. You do not need them to join.",
} as const;

export const PLAY = {
  label: "Spot the Ball",
  title: "Where was the ball?",
  emptyTitle: "Your basket is empty.",
  emptyTurn: "The ball is not here.",
  emptyLead: "Add tickets from any live prize first. Each ticket is one pick in the game.",
  needTicket: "You need a ticket to play.",
  gateTitle: "Create your account.",
  gateTurn: "Then you play.",
  gateLead: "Every pick belongs to a member. Join free or sign in, and your basket is waiting when you come back.",
  gateCta: "Join free or sign in →",
  payHint: "You pay here once every pick is placed.",
  mobileHint: "Drag and pinch to line up the crosshair, then lock your pick.",
  mobileLocked: (n: number) => `Pick ${n} locked. Revealed when judging is done.`,
  mobilePlay: "Play",
  note:
    "The ball has been removed from the original match photograph. Mark where you believe its centre sat. Each ticket in your basket is one pick. You pay here, inside the game, once every pick is placed. Picks lock when payment confirms and cannot be changed after that.",
} as const;

export const CHECKOUT = {
  title: "Pay once.",
  turn: "Lock your picks.",
  confirm:
    "I am 18 or older, I live in South Africa and I have read the rules.",
  note:
    "Once payment confirms, each pick is written to the append-only entry ledger and can no longer be changed.",
  methods: ["Card", "Instant EFT", "Capitec Pay"],
  notConnected:
    "Payments are not connected yet. Nothing was charged. Your picks are saved in this browser.",
} as const;

export const CART = {
  needAccount: "You need a free account to play. It takes one email.",
  title: "Your basket.",
  turn: "Then you play.",
  next:
    "Next you place one pick for each ticket. You pay inside the game, once every pick is placed. Nothing is charged before then.",
  emptyTitle: "Your basket is empty.",
  emptyTurn: "The ball is not here.",
  emptyLead:
    "Add tickets from any live prize. Then open your basket, proceed to play, place your picks and pay inside the game.",
} as const;

export const ENTRIES = {
  title: "Where your tickets stand",
  note:
    "Locked tickets cannot be edited or deleted. Each locked pick is written to the append-only entry ledger, and the ledger's head hash is published when the competition closes.",
} as const;

export const FOOTER = {
  legal:
    "Skill-based competitions for South African residents aged 18 and over. Information Officer: privacy@edge-swiss.co.za. Not affiliated with any prize brand or manufacturer.",
} as const;
