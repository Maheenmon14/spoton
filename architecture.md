# SpotOn architecture and design

## Product shape
SpotOn is a mobile-first city-discovery companion for people deciding where to go together. The first implementation is a single Expo Router screen with an internal view state so the experience feels like one continuous product: welcome -> discovery -> filtered results -> place details -> saved places.

## Design movement
**Dreamy City × Playful Diary × Editorial Interface.** SpotOn borrows the supplied poster's deep royal blue, bright orange, electric blue, lime green, generous rounded surfaces, and friendly iconography, then gives the screen enough editorial hierarchy to stay usable on small phones.

## Core principles
- **Decisive first tap:** the landing screen answers the “what are we doing today?” question immediately.
- **One-handed filtering:** large pills and segmented controls keep the most important filters within thumb reach.
- **Warm utility:** playful colour and icons add personality, while high-contrast body copy and clear labels keep discovery practical.
- **Persistent inspiration:** every result can be saved locally and revisited from the Saved view.

## Color philosophy
Royal blue is the anchor and makes SpotOn recognisable. Orange creates appetite and urgency for food-related actions. Cyan signals movement and activities. Lime green is reserved for selected preferences and small moments of delight. Warm white surfaces keep the colour system from becoming noisy.

## Layout paradigm
A stacked mobile editorial layout: deep blue masthead, overlapping white content sheet, then a rhythm of bold action tiles, compact filters, and recommendation cards. Content is edge-to-edge on small devices but constrained to a comfortable reading column on wide web preview screens.

## Signature elements
1. An oversized serif prompt in the blue masthead, echoing the supplied reference screen.
2. Pill-shaped gradient-like action blocks with icon + label combinations.
3. Tiny doodle-style category badges and lime selected states, used sparingly as visual anchors.

## Interaction philosophy
Every colourful control is functional. Eat out / Activities changes the recommendation set, dietary chips toggle independently, the budget control updates visible results, category cards narrow the feed, heart buttons persist saved places, and detail screens expose directions.

## Animation
Use native pressed opacity and small scale-like feedback through opacity changes rather than heavy motion. View changes should remain immediate and calm; the visual energy comes from colour and composition rather than constant animation.

## Typography system
The hero prompt uses a high-contrast serif fallback (`Georgia`) to echo the poster's editorial headline. Functional text uses the system sans family with strong weight contrast. Headings are short and direct; supporting text is compact and readable.

## Brand essence
**Plan together, find your spot.** For friends, students, and curious city explorers who need inspiration without the endless scroll. Personality: playful, practical, welcoming.

## Brand voice
Friendly, specific, lightly cheeky. Example lines: “Let’s make a plan.” and “A few spots that fit your vibe.”

## Wordmark and logo
The supplied SpotOn pin-cluster logo is reused in the app header and welcome screen, paired with a lowercase rounded wordmark treatment. The native icon files keep the original square logo artwork without adding baked-in rounded corners.

## Signature brand color
`#24488F` royal blue.

## Technical notes
- Expo Router + React Native + TypeScript starter remains intact.
- `app/(tabs)/index.tsx` owns the first product slice and local UI state.
- AsyncStorage persists saved place IDs on device/browser.
- Remote editorial image URLs are used only on recommendation cards; the supplied logo remains local and branded.
- The app is backend-ready but does not require authentication or a live places API for this first working slice.
