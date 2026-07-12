# Obvious Bets

An interactive mobile-web prototype of **Obvious Bets** — a peer-to-peer
prediction app where every question is binary (Yes/No), every betting round
lasts exactly **5 seconds**, and payouts are **pari-mutuel** (the pot splits
proportionally, not fixed odds).

This is a click-through prototype to demo product feel and timing. No real
money, no real data — everything is simulated, but it's built to feel alive:
players joining in real time, pools ticking up, and outcomes resolving against
a believable "official source."

## Run it

```bash
npm install
npm run dev
```

Opens directly into the Queue screen. Best viewed at a mobile width; on desktop
it's centered inside a phone frame.

## Game loop (state machine)

```
QUEUE → STAKE → BET_OPEN (5s) → LOCKED → RESOLVING → RESULT → (loops)
```

- **QUEUE** – countdown to the next round, live waiting-player count, upcoming categories.
- **STAKE** – pick a stake (€1/5/10/25/50 or custom). Last stake is remembered.
- **BET_OPEN** – the 5s window. Tap **No / Skip / Yes** or swipe the card. Simulated
  players join both pools live; the pot forms in real time.
- **LOCKED** – ~300ms hard cutoff ("Locking…").
- **RESOLVING** – the oracle confirms the outcome against the question's source.
- **RESULT** – win/lose/cancelled + full payout math, plus **Show proof of outcome**.

## The two "clever" pieces

- **Pari-mutuel settlement** — `src/lib/payout.ts`. Winners split the losing
  pool in proportion to their stake, minus a 1% fee. If one side is empty at
  lock, the round is cancelled and stakes refunded.
- **Simulated-player spawner** — `src/screens/BetScreen.tsx`. During the window,
  fake players join at 100–400ms intervals, each side weighted by the round's
  hidden "lean", each stake drawn from a log-normal distribution (`src/lib/random.ts`).

## Proof of outcome

Three distinct oracle visualizations (`src/components/proof/`):

- **price** — random-walk line chart with the opening price as a dashed threshold.
- **sports** — before/after telemetry readout.
- **environmental** — metric drift chart with the opening reading as threshold.

## Tech

React + TypeScript + Vite · Tailwind CSS · Framer Motion · Zustand · localStorage.

- 5-second window driven by real elapsed time (`performance.now`), accurate under throttling.
- Balance (starts at €200) and round history persist across reloads.
- Respects `prefers-reduced-motion` (ring sweep → plain numeric countdown).
