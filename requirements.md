# SpotOn requirements

## Confirmed product scope
- Build SpotOn as a managed Expo mobile app.
- Match the supplied reference layout: deep blue header, large white serif prompt, rounded white content panel, bold orange and cyan/blue action blocks, friendly icons.
- Add a welcoming opening screen with SpotOn identity and a “Let’s find a spot!” CTA.
- Add a discovery homepage with category navigation, recommendations, and access to filters and saved places.
- Support categories: Food, Cafés, Fun, Shopping, Outdoors, and More.
- Support working preferences for Halal, Vegetarian, Vegan, and budget.
- Support a dining seat-availability preference.
- Filter displayed results based on selected activity type, category, dietary preferences, and budget.
- Support place cards with image, name, description, type, features, and save control.
- Support a details view with fuller description, feature tags, save/unsave, and directions link.
- Support a Saved view with local persistence and a useful empty state.
- Keep the experience responsive for common portrait phone sizes and wide web preview.

## Current implementation boundary
The initial build uses a curated local set of representative places so the flows work immediately. A future data layer can replace the local catalog without changing the interaction model.

## Non-goals for this slice
- Live geolocation or live venue inventory.
- Account login.
- Booking or payments.
- Full multi-screen server-backed routing.
