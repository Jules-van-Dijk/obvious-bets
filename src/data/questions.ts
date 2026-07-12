import type { Question } from '../types';

// The question bank. Every question declares which oracle (sourceType) will
// resolve it and a human-readable source label shown on the proof screen.
export const QUESTIONS: Question[] = [
  // --- Crypto price (8) ---
  { id: 'c1', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will BTC/USD close above the 5-second opening price?' },
  { id: 'c2', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will ETH/USD tick up in the next 5 seconds?' },
  { id: 'c3', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will SOL/USD move more than 0.05% in either direction in 5 seconds?' },
  { id: 'c4', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will BTC/USD stay within a €20 band for the next 5 seconds?' },
  { id: 'c5', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will DOGE/USD close green over this 5-second window?' },
  { id: 'c6', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will XRP/USD close above €0.62 when this window ends?' },
  { id: 'c7', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will the ETH/BTC ratio tick down in the next 5 seconds?' },
  { id: 'c8', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will BNB/USD close higher than it opened, 5 seconds from now?' },

  // --- Live sports (8) ---
  { id: 's1', category: 'Sports', sourceType: 'sports', sourceLabel: 'Official league live stats feed', text: 'Will there be a made 3-pointer in the next 5 seconds of this NBA game?' },
  { id: 's2', category: 'Sports', sourceType: 'sports', sourceLabel: 'Official league live stats feed', text: 'Will possession change in the next 5 seconds of this match?' },
  { id: 's3', category: 'Sports', sourceType: 'sports', sourceLabel: 'ATP live scoring feed', text: 'Will the current server win the next point within 5 seconds?' },
  { id: 's4', category: 'Sports', sourceType: 'sports', sourceLabel: 'Official league live stats feed', text: 'Will there be a completed pass in the next 5 seconds of this drive?' },
  { id: 's5', category: 'Sports', sourceType: 'sports', sourceLabel: 'F1 live timing feed', text: 'Will the pit-lane speed stay under limit for the next 5 seconds of this F1 session?' },
  { id: 's6', category: 'Sports', sourceType: 'sports', sourceLabel: 'Official league live stats feed', text: 'Will a penalty be called in the next 5 seconds of this match?' },
  { id: 's7', category: 'Sports', sourceType: 'sports', sourceLabel: 'MLB Statcast live feed', text: "Will the current batter's at-bat end within 5 seconds?" },
  { id: 's8', category: 'Sports', sourceType: 'sports', sourceLabel: 'Official league live stats feed', text: 'Will the goalkeeper make a save in the next 5 seconds?' },

  // --- Weather / environmental telemetry (6) ---
  { id: 'w1', category: 'Weather', sourceType: 'environmental', sourceLabel: 'Simulated NOAA live station feed', text: "Will NYC's live temperature tick up within the next 5 seconds?" },
  { id: 'w2', category: 'Weather', sourceType: 'environmental', sourceLabel: 'Simulated NOAA live station feed', text: 'Will wind speed at this station exceed 18 mph in the next 5 seconds?' },
  { id: 'w3', category: 'Weather', sourceType: 'environmental', sourceLabel: 'Simulated NOAA live station feed', text: 'Will humidity at this station stay flat for the next 5 seconds?' },
  { id: 'w4', category: 'Weather', sourceType: 'environmental', sourceLabel: 'Simulated NOAA live station feed', text: 'Will the UV index tick up at this station in the next 5 seconds?' },
  { id: 'w5', category: 'Weather', sourceType: 'environmental', sourceLabel: 'Simulated NOAA live station feed', text: 'Will barometric pressure drop in the next 5 seconds at this station?' },
  { id: 'w6', category: 'Weather', sourceType: 'environmental', sourceLabel: 'Simulated NOAA live station feed', text: 'Will rainfall be detected at this station in the next 5 seconds?' },

  // --- Esports / gaming telemetry (4) ---
  { id: 'e1', category: 'Esports', sourceType: 'sports', sourceLabel: 'Riot live match telemetry', text: 'Will there be a kill recorded in this match within 5 seconds?' },
  { id: 'e2', category: 'Esports', sourceType: 'sports', sourceLabel: 'Riot live match telemetry', text: 'Will the team gold difference widen in the next 5 seconds?' },
  { id: 'e3', category: 'Esports', sourceType: 'sports', sourceLabel: 'Riot live match telemetry', text: 'Will a tower/objective come under attack in the next 5 seconds?' },
  { id: 'e4', category: 'Esports', sourceType: 'sports', sourceLabel: 'Valve live telemetry feed', text: 'Will player APM exceed 300 at any point in the next 5 seconds?' },

  // --- Markets / stocks (4) ---
  { id: 'm1', category: 'Markets', sourceType: 'price', sourceLabel: 'CME live tick', text: 'Will the S&P 500 futures tick up in the next 5 seconds?' },
  { id: 'm2', category: 'Markets', sourceType: 'price', sourceLabel: 'NASDAQ live tick', text: 'Will NVDA trade above its opening price when this window closes?' },
  { id: 'm3', category: 'Markets', sourceType: 'price', sourceLabel: 'FX live feed', text: 'Will EUR/USD move more than 2 pips in the next 5 seconds?' },
  { id: 'm4', category: 'Markets', sourceType: 'price', sourceLabel: 'LBMA live spot feed', text: 'Will the gold spot price close green over this 5-second window?' },

  // --- Extra variety ---
  { id: 'x1', category: 'Crypto', sourceType: 'price', sourceLabel: 'Coinbase live feed', text: 'Will AVAX/USD print a new 5-second high before this window closes?' },
  { id: 'x2', category: 'Weather', sourceType: 'environmental', sourceLabel: 'Simulated NOAA live station feed', text: 'Will the dew point rise at this station in the next 5 seconds?' },
  { id: 'x3', category: 'Sports', sourceType: 'sports', sourceLabel: 'Official league live stats feed', text: 'Will a substitution be logged in the next 5 seconds of this match?' },
];
