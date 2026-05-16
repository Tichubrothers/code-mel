# Zenith

Zenith is a cross-platform daily achievement tracker built with Expo and React Native. It helps users track daily progress across areas like family, nutrition, books, money, fitness, water, hobbies, and custom habits.

The app uses a gamified achievement system where each tracker has a daily target and an achievement level. Users can customise what they track, enable or disable trackers, set completion thresholds, and log progress throughout the day.

## Features

- Daily dashboard with a large progress ring and daily completion score
- Quick-log cards for fast habit updates
- Custom trackers with editable name, description, unit, daily target, achievement goal, color, and level
- Achievement levels: Bronze, Silver, Gold, and Elite
- Stats screen with weekly activity, personal bests, and badges
- Tracker detail screen with progress, quick entry controls, achievement status, and history
- Local persistence with AsyncStorage
- Runs on iOS, Android, and web through Expo

## Tech Stack

- Expo SDK 54
- React 19
- React Native 0.81
- TypeScript
- React Native Web
- AsyncStorage
- Expo Vector Icons
- React Native SVG
- Expo Linear Gradient

## Getting Started

Install dependencies:

```sh
npm install
```

Start the Expo development server:

```sh
npm start
```

Run on a specific platform:

```sh
npm run ios
npm run android
npm run web
```

## Quality Checks

Run TypeScript validation:

```sh
npm run typecheck
```

Create a production web export:

```sh
npx expo export --platform web --output-dir dist
```

## Project Structure

```text
.
├── App.tsx              # Main app UI, state, tracker logic, and screens
├── app.json             # Expo app configuration
├── index.ts             # Expo root registration
├── package.json         # Scripts and dependencies
├── assets/              # App icons and splash assets
└── stitch_daily_achievement_tracker/
    └── ...              # Visual reference export used for the Zenith design
```

## Data Storage

Tracker settings and daily logs are stored locally on the device using AsyncStorage. There is no backend service or account sync yet.

## Notes

The current implementation is intentionally local-first. Future additions could include reminders, cloud sync, user accounts, richer history charts, and custom icon selection.
