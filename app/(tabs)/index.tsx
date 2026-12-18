import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

const COLORS = {
  royal: "#24488F",
  royalDark: "#18376F",
  orange: "#FF9D19",
  orangeDeep: "#F47721",
  cyan: "#27C6E9",
  cyanDeep: "#168DEB",
  lime: "#C9E65A",
  green: "#55A83D",
  ink: "#111827",
  muted: "#6B7280",
  line: "#E5E7EB",
  canvas: "#F6F7F2",
  white: "#FFFFFF",
  lavender: "#F3F0FF",
};

type ActivityType = "eat" | "activity";
type ViewName = "welcome" | "discover" | "saved" | "detail";
type Category = "All" | "Food" | "Cafés" | "Fun" | "Shopping" | "Outdoors" | "More";
type Dietary = "Halal" | "Vegan" | "Vegetarian";

type Place = {
  id: string;
  name: string;
  category: Exclude<Category, "All" | "More">;
  type: ActivityType;
  description: string;
  longDescription: string;
  price: number;
  rating: string;
  area: string;
  image: string;
  icon: keyof typeof Ionicons.glyphMap;
  tags: string[];
  dietary: Dietary[];
  seats: boolean;
};

const PLACES: Place[] = [
  {
    id: "greenroom",
    name: "The Green Room",
    category: "Cafés",
    type: "eat",
    description: "Sunny tables, good coffee, and a corner made for catching up.",
    longDescription: "A bright neighbourhood café with generous tables, all-day brunch, and just enough background buzz for a long catch-up or a relaxed study session.",
    price: 2,
    rating: "4.8",
    area: "Northern Quarter",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85",
    icon: "cafe-outline",
    tags: ["Study friendly", "Outdoor seats", "Brunch"],
    dietary: ["Vegan", "Vegetarian"],
    seats: true,
  },
  {
    id: "saffron",
    name: "Saffron Social",
    category: "Food",
    type: "eat",
    description: "Big sharing plates with a menu that keeps everyone happy.",
    longDescription: "A colourful spot for group dinners, with clearly marked halal and plant-based options, generous sharing plates, and a lively late-evening atmosphere.",
    price: 3,
    rating: "4.7",
    area: "Ancoats",
    image: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=85",
    icon: "restaurant-outline",
    tags: ["Halal options", "Group tables", "Sharing plates"],
    dietary: ["Halal", "Vegan", "Vegetarian"],
    seats: true,
  },
  {
    id: "ceramic",
    name: "Clay Club Studio",
    category: "Fun",
    type: "activity",
    description: "Make something messy, colourful, and very much your own.",
    longDescription: "A beginner-friendly ceramic studio with drop-in painting, guided workshops, and plenty of room to bring a group. No experience required.",
    price: 2,
    rating: "4.9",
    area: "Castlefield",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85",
    icon: "color-palette-outline",
    tags: ["Creative", "Beginner friendly", "Bookable"],
    dietary: [],
    seats: false,
  },
  {
    id: "arcade",
    name: "Pixel Arcade",
    category: "Fun",
    type: "activity",
    description: "Retro games, neon lights, and friendly low-stakes competition.",
    longDescription: "A compact arcade bar stacked with classic cabinets, pinball, and two-player games. Ideal for a spontaneous after-class plan or rainy-day hangout.",
    price: 1,
    rating: "4.6",
    area: "Oxford Road",
    image: "https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=1200&q=85",
    icon: "game-controller-outline",
    tags: ["Walk-ins", "Late opening", "Competitive"],
    dietary: [],
    seats: false,
  },
  {
    id: "market",
    name: "Sunday Makers Market",
    category: "Shopping",
    type: "activity",
    description: "Local makers, tiny treasures, and a slow Sunday wander.",
    longDescription: "A rotating collection of independent makers, vintage finds, prints, and small-batch treats in a light-filled market hall.",
    price: 1,
    rating: "4.5",
    area: "Salford Quays",
    image: "https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=1200&q=85",
    icon: "bag-handle-outline",
    tags: ["Local makers", "Free entry", "Weekend"],
    dietary: ["Vegan", "Vegetarian"],
    seats: false,
  },
  {
    id: "park",
    name: "Riverside Picnic Loop",
    category: "Outdoors",
    type: "activity",
    description: "An easy green route for a walk, picnic, and a reset.",
    longDescription: "A relaxed riverside route with benches, open grass, and a few scenic bridges. Bring snacks, a blanket, and a playlist for the group.",
    price: 1,
    rating: "4.8",
    area: "Riverside",
    image: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=85",
    icon: "leaf-outline",
    tags: ["Low cost", "Scenic", "Dog friendly"],
    dietary: [],
    seats: false,
  },
  {
    id: "bookbar",
    name: "Chapter & Pour",
    category: "Cafés",
    type: "eat",
    description: "A quiet bookshop café with soft chairs and cake worth sharing.",
    longDescription: "A tucked-away bookshop café where browsing and lingering are equally encouraged. Expect warm drinks, quiet corners, and a great selection of local bakes.",
    price: 2,
    rating: "4.7",
    area: "Chorlton",
    image: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1200&q=85",
    icon: "book-outline",
    tags: ["Quiet", "Cake", "Study friendly"],
    dietary: ["Vegetarian", "Vegan"],
    seats: true,
  },
];

const CATEGORY_META: { label: Category; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { label: "Food", icon: "restaurant-outline", color: COLORS.orange },
  { label: "Cafés", icon: "cafe-outline", color: COLORS.cyan },
  { label: "Fun", icon: "sparkles-outline", color: COLORS.lime },
  { label: "Shopping", icon: "bag-handle-outline", color: "#FFAEC9" },
  { label: "Outdoors", icon: "leaf-outline", color: "#B9E7A0" },
  { label: "More", icon: "ellipsis-horizontal-circle-outline", color: COLORS.lavender },
];

const BUDGET_LABELS = ["Any", "€", "€€", "€€€"];

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.logoRow, compact && styles.logoRowCompact]}>
      <Image source={require("../../assets/images/spoton-logo.png")} style={[styles.logoImage, compact && styles.logoImageCompact]} />
      <View>
        <Text style={[styles.wordmark, compact && styles.wordmarkCompact]}>SpotOn</Text>
        {!compact && <Text style={styles.wordmarkCaption}>plan · filter · hangout</Text>}
      </View>
    </View>
  );
}

function ChoiceButton({ type, active, onPress }: { type: ActivityType; active: boolean; onPress: () => void }) {
  const isEat = type === "eat";
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.choiceButton, isEat ? styles.eatButton : styles.activityButton, active && styles.choiceButtonActive, pressed && styles.pressed]}>
      <View style={styles.choiceIconCircle}>
        <Ionicons name={isEat ? "restaurant-outline" : "bowling-ball-outline"} size={30} color={isEat ? COLORS.orangeDeep : COLORS.cyanDeep} />
      </View>
      <View style={styles.choiceCopy}>
        <Text style={styles.choiceEyebrow}>{isEat ? "FOOD & DRINK" : "THINGS TO DO"}</Text>
        <Text style={styles.choiceTitle}>{isEat ? "Eat out" : "Activities"}</Text>
      </View>
      <Ionicons name={active ? "checkmark-circle" : "arrow-forward-circle-outline"} size={25} color={COLORS.white} />
    </Pressable>
  );
}

function Chip({ label, selected, onPress, icon }: { label: string; selected: boolean; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}>
      {icon && <Ionicons name={icon} size={15} color={selected ? COLORS.royalDark : COLORS.muted} />}
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
      {selected && <Ionicons name="checkmark" size={14} color={COLORS.royalDark} />}
    </Pressable>
  );
}

function PlaceCard({ place, saved, onSave, onOpen }: { place: Place; saved: boolean; onSave: () => void; onOpen: () => void }) {
  return (
    <Pressable onPress={onOpen} style={({ pressed }) => [styles.placeCard, pressed && styles.cardPressed]}>
      <Image source={{ uri: place.image }} style={styles.placeImage} />
      <View style={styles.placeCardBody}>
        <View style={styles.placeCardTopline}>
          <View style={styles.typeBadge}>
            <Ionicons name={place.icon} size={13} color={COLORS.royal} />
            <Text style={styles.typeBadgeText}>{place.category}</Text>
          </View>
          <Pressable onPress={onSave} hitSlop={10} style={styles.saveButton}>
            <Ionicons name={saved ? "heart" : "heart-outline"} size={21} color={saved ? "#EF5D76" : COLORS.royal} />
          </Pressable>
        </View>
        <Text style={styles.placeName}>{place.name}</Text>
        <Text style={styles.placeDescription} numberOfLines={2}>{place.description}</Text>
        <View style={styles.placeMetaRow}>
          <Text style={styles.placeArea}>{place.area}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#F5AA1B" />
            <Text style={styles.ratingText}>{place.rating}</Text>
            <Text style={styles.priceText}>{"€".repeat(place.price)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function BottomNav({ current, onChange }: { current: "discover" | "saved"; onChange: (view: "discover" | "saved") => void }) {
  return (
    <View style={styles.bottomNav}>
      <Pressable onPress={() => onChange("discover")} style={styles.navItem}>
        <Ionicons name={current === "discover" ? "compass" : "compass-outline"} size={24} color={current === "discover" ? COLORS.royal : COLORS.muted} />
        <Text style={[styles.navLabel, current === "discover" && styles.navLabelActive]}>Discover</Text>
      </Pressable>
      <Pressable onPress={() => onChange("saved")} style={styles.navItem}>
        <Ionicons name={current === "saved" ? "heart" : "heart-outline"} size={23} color={current === "saved" ? "#EF5D76" : COLORS.muted} />
        <Text style={[styles.navLabel, current === "saved" && styles.navLabelActive]}>Saved</Text>
      </Pressable>
    </View>
  );
}

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <View style={styles.welcomeScreen}>
      <StatusBar style="light" />
      <View style={[styles.decorCircle, styles.decorCircleOne]} />
      <View style={[styles.decorCircle, styles.decorCircleTwo]} />
      <View style={[styles.decorCircle, styles.decorCircleThree]} />
      <View style={styles.welcomeContent}>
        <Logo />
        <View style={styles.welcomeCopy}>
          <Text style={styles.welcomeKicker}>YOUR CITY, YOUR PEOPLE</Text>
          <Text style={styles.welcomeTitle}>Find your{`\n`}next favourite spot.</Text>
          <Text style={styles.welcomeSubtitle}>A colourful little sidekick for making plans, discovering places, and getting everyone out the door.</Text>
        </View>
        <View style={styles.welcomeFeatureRow}>
          <View style={styles.welcomeFeature}><Ionicons name="sparkles" size={18} color={COLORS.lime} /><Text style={styles.welcomeFeatureText}>Fresh ideas</Text></View>
          <View style={styles.welcomeFeature}><Ionicons name="people" size={18} color="#FFB35C" /><Text style={styles.welcomeFeatureText}>Made for groups</Text></View>
        </View>
        <Pressable onPress={onStart} style={({ pressed }) => [styles.startButton, pressed && styles.startButtonPressed]}>
          <Text style={styles.startButtonText}>Let’s find a spot!</Text>
          <Ionicons name="arrow-forward" size={21} color={COLORS.white} />
        </Pressable>
        <Text style={styles.welcomeFootnote}>No more “I don’t mind, you choose.”</Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const [view, setView] = useState<ViewName>("welcome");
  const [activityType, setActivityType] = useState<ActivityType>("eat");
  const [category, setCategory] = useState<Category>("All");
  const [dietary, setDietary] = useState<Dietary[]>([]);
  const [budget, setBudget] = useState(3);
  const [seatsOnly, setSeatsOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("spoton-saved")
      .then((value) => value && setSavedIds(JSON.parse(value)))
      .catch(() => undefined);
  }, []);

  const toggleSaved = (id: string) => {
    setSavedIds((current) => {
      const next = current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id];
      AsyncStorage.setItem("spoton-saved", JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const filteredPlaces = useMemo(() => {
    return PLACES.filter((place) => {
      const matchesType = place.type === activityType;
      const matchesCategory = category === "All" || category === "More" || place.category === category;
      const matchesBudget = budget === 3 || place.price <= budget;
      const matchesDiet = dietary.length === 0 || dietary.every((item) => place.dietary.includes(item));
      const matchesSeats = !seatsOnly || place.seats;
      const haystack = `${place.name} ${place.description} ${place.area} ${place.category}`.toLowerCase();
      return matchesType && matchesCategory && matchesBudget && matchesDiet && matchesSeats && haystack.includes(search.toLowerCase());
    });
  }, [activityType, budget, category, dietary, seatsOnly, search]);

  const openPlace = (place: Place) => {
    setSelectedPlace(place);
    setView("detail");
  };

  const goToMain = (nextView: "discover" | "saved") => {
    setView(nextView);
    setSelectedPlace(null);
  };

  if (view === "welcome") return <WelcomeScreen onStart={() => setView("discover")} />;

  if (view === "detail" && selectedPlace) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.detailScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.detailHero}>
            <Image source={{ uri: selectedPlace.image }} style={styles.detailImage} />
            <View style={styles.detailHeroShade} />
            <Pressable onPress={() => setView("discover")} style={styles.backButton}><Ionicons name="arrow-back" size={23} color={COLORS.white} /></Pressable>
            <Pressable onPress={() => toggleSaved(selectedPlace.id)} style={styles.detailSaveButton}><Ionicons name={savedIds.includes(selectedPlace.id) ? "heart" : "heart-outline"} size={22} color={savedIds.includes(selectedPlace.id) ? "#EF5D76" : COLORS.white} /></Pressable>
            <View style={styles.detailHeroCopy}>
              <View style={styles.detailPill}><Text style={styles.detailPillText}>{selectedPlace.category}</Text></View>
              <Text style={styles.detailTitle}>{selectedPlace.name}</Text>
              <Text style={styles.detailLocation}><Ionicons name="location-outline" size={15} color={COLORS.white} /> {selectedPlace.area}</Text>
            </View>
          </View>
          <View style={styles.detailBody}>
            <View style={styles.detailStats}>
              <View><Text style={styles.statValue}>{selectedPlace.rating}</Text><Text style={styles.statLabel}>rating</Text></View>
              <View><Text style={styles.statValue}>{"€".repeat(selectedPlace.price)}</Text><Text style={styles.statLabel}>price</Text></View>
              <View><Text style={styles.statValue}>{selectedPlace.seats ? "Yes" : "—"}</Text><Text style={styles.statLabel}>seats</Text></View>
            </View>
            <Text style={styles.detailSectionTitle}>Why it’s a good fit</Text>
            <Text style={styles.detailDescription}>{selectedPlace.longDescription}</Text>
            <View style={styles.detailTags}>{selectedPlace.tags.map((tag) => <View key={tag} style={styles.detailTag}><Ionicons name="checkmark-circle" size={15} color={COLORS.green} /><Text style={styles.detailTagText}>{tag}</Text></View>)}</View>
            {selectedPlace.dietary.length > 0 && <View style={styles.detailDietary}><Text style={styles.detailDietaryTitle}>Good to know</Text><Text style={styles.detailDietaryText}>{selectedPlace.dietary.join(" · ")} options available</Text></View>}
            <Pressable onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedPlace.name + " " + selectedPlace.area)}`)} style={({ pressed }) => [styles.directionsButton, pressed && styles.pressed]}><Ionicons name="navigate-outline" size={20} color={COLORS.white} /><Text style={styles.directionsButtonText}>Open directions</Text></Pressable>
            <Pressable onPress={() => toggleSaved(selectedPlace.id)} style={styles.secondaryAction}><Ionicons name={savedIds.includes(selectedPlace.id) ? "heart" : "heart-outline"} size={19} color={COLORS.royal} /><Text style={styles.secondaryActionText}>{savedIds.includes(selectedPlace.id) ? "Saved to your spots" : "Save this spot"}</Text></Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  const showingSaved = view === "saved";
  const resultPlaces = showingSaved ? PLACES.filter((place) => savedIds.includes(place.id)) : filteredPlaces;
  const contentWidth = Math.min(width - 32, 720);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: showingSaved ? 112 : 128 }]}>
        <View style={styles.blueHeader}>
          <View style={[styles.headerInner, { maxWidth: contentWidth }]}>
            <View style={styles.headerTop}><Logo compact /><Pressable onPress={() => setView("welcome")} hitSlop={10}><Ionicons name="menu-outline" size={28} color={COLORS.white} /></Pressable></View>
            <Text style={styles.headerKicker}>{showingSaved ? "YOUR LITTLE COLLECTION" : "MAKE A PLAN TOGETHER"}</Text>
            <Text style={styles.headerTitle}>{showingSaved ? "Saved spots" : "What are we doing today?"}</Text>
            {!showingSaved && <Text style={styles.headerSubtitle}>Pick a vibe, set your filters, and let’s make it easy.</Text>}
          </View>
        </View>

        <View style={[styles.contentSheet, { maxWidth: contentWidth }]}>
          {showingSaved ? (
            <View>
              <View style={styles.sectionIntroRow}><View><Text style={styles.sectionTitle}>Places worth remembering</Text><Text style={styles.sectionSubcopy}>{resultPlaces.length ? `${resultPlaces.length} saved ${resultPlaces.length === 1 ? "spot" : "spots"}` : "Your future favourites live here."}</Text></View><View style={styles.savedCount}><Ionicons name="heart" size={16} color="#EF5D76" /><Text style={styles.savedCountText}>{savedIds.length}</Text></View></View>
              {resultPlaces.length ? resultPlaces.map((place) => <PlaceCard key={place.id} place={place} saved onSave={() => toggleSaved(place.id)} onOpen={() => openPlace(place)} />) : <View style={styles.emptyState}><View style={styles.emptyIcon}><Ionicons name="heart-outline" size={34} color={COLORS.royal} /></View><Text style={styles.emptyTitle}>Nothing saved yet</Text><Text style={styles.emptyCopy}>Tap the heart on a place that feels like your kind of plan. It’ll be waiting here when you need inspiration.</Text><Pressable onPress={() => setView("discover")} style={styles.emptyButton}><Text style={styles.emptyButtonText}>Explore spots</Text><Ionicons name="arrow-forward" size={17} color={COLORS.white} /></Pressable></View>}
            </View>
          ) : (
            <>
              <View style={styles.choiceBlock}><Text style={styles.blockLabel}>START WITH A VIBE</Text><ChoiceButton type="eat" active={activityType === "eat"} onPress={() => { setActivityType("eat"); setCategory("All"); }} /><ChoiceButton type="activity" active={activityType === "activity"} onPress={() => { setActivityType("activity"); setCategory("All"); }} /></View>

              <View style={styles.filterPanel}>
                <View style={styles.filterPanelHeader}><View><Text style={styles.blockLabel}>MAKE IT FIT</Text><Text style={styles.filterPanelTitle}>Your group, your rules.</Text></View><Ionicons name="options-outline" size={23} color={COLORS.royal} /></View>
                <Text style={styles.filterLabel}>Dietary preferences</Text>
                <View style={styles.chipRow}><Chip label="Halal" icon="restaurant-outline" selected={dietary.includes("Halal")} onPress={() => setDietary((current) => current.includes("Halal") ? current.filter((item) => item !== "Halal") : [...current, "Halal"])} /><Chip label="Vegan" icon="leaf-outline" selected={dietary.includes("Vegan")} onPress={() => setDietary((current) => current.includes("Vegan") ? current.filter((item) => item !== "Vegan") : [...current, "Vegan"])} /><Chip label="Vegetarian" icon="flower-outline" selected={dietary.includes("Vegetarian")} onPress={() => setDietary((current) => current.includes("Vegetarian") ? current.filter((item) => item !== "Vegetarian") : [...current, "Vegetarian"])} /></View>
                <View style={styles.filterRow}><View><Text style={styles.filterLabel}>Budget per person</Text><Text style={styles.filterHint}>{budget === 3 ? "Open to the possibilities" : `Up to ${"€".repeat(budget)}`}</Text></View><View style={styles.budgetControls}>{BUDGET_LABELS.map((label, index) => <Pressable key={label} onPress={() => setBudget(index)} style={[styles.budgetButton, budget === index && styles.budgetButtonActive]}><Text style={[styles.budgetButtonText, budget === index && styles.budgetButtonTextActive]}>{label}</Text></Pressable>)}</View></View>
                {activityType === "eat" && <Pressable onPress={() => setSeatsOnly((current) => !current)} style={styles.seatsToggle}><View style={styles.seatsIcon}><Ionicons name="people-outline" size={21} color={COLORS.royal} /></View><View style={styles.seatsCopy}><Text style={styles.seatsTitle}>Seats available</Text><Text style={styles.seatsSubtitle}>Show places that can fit the group</Text></View><View style={[styles.toggleTrack, seatsOnly && styles.toggleTrackActive]}><View style={[styles.toggleThumb, seatsOnly && styles.toggleThumbActive]} /></View></Pressable>}
              </View>

              <View style={styles.categorySection}><View style={styles.sectionIntroRow}><View><Text style={styles.sectionTitle}>Browse by mood</Text><Text style={styles.sectionSubcopy}>A little inspiration to get you started.</Text></View><Ionicons name="arrow-forward" size={18} color={COLORS.royal} /></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>{CATEGORY_META.map((item) => <Pressable key={item.label} onPress={() => setCategory(item.label)} style={[styles.categoryCard, category === item.label && styles.categoryCardActive]}><View style={[styles.categoryIcon, { backgroundColor: item.color }]}><Ionicons name={item.icon} size={23} color={COLORS.royalDark} /></View><Text style={styles.categoryLabel}>{item.label}</Text></Pressable>)}</ScrollView></View>

              <View style={styles.resultsSection}><View style={styles.resultsHeader}><View><Text style={styles.sectionTitle}>{category === "All" ? "A few spots for you" : `${category} picks`}</Text><Text style={styles.sectionSubcopy}>{resultPlaces.length} {resultPlaces.length === 1 ? "idea" : "ideas"} matching your filters</Text></View><Pressable onPress={() => { setCategory("All"); setDietary([]); setBudget(3); setSeatsOnly(false); setSearch(""); }}><Text style={styles.resetText}>Reset</Text></Pressable></View><View style={styles.searchBox}><Ionicons name="search-outline" size={19} color={COLORS.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search places or areas" placeholderTextColor="#9CA3AF" style={styles.searchInput} /></View>{resultPlaces.length ? resultPlaces.map((place) => <PlaceCard key={place.id} place={place} saved={savedIds.includes(place.id)} onSave={() => toggleSaved(place.id)} onOpen={() => openPlace(place)} />) : <View style={styles.noResults}><Ionicons name="sparkles-outline" size={28} color={COLORS.orangeDeep} /><Text style={styles.noResultsTitle}>Let’s loosen the filters</Text><Text style={styles.noResultsCopy}>Nothing matches every preference yet. Try a wider budget or one less filter.</Text></View>}</View>
            </>
          )}
        </View>
      </ScrollView>
      <BottomNav current={showingSaved ? "saved" : "discover"} onChange={goToMain} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.canvas },
  scrollContent: { backgroundColor: COLORS.canvas },
  welcomeScreen: { flex: 1, backgroundColor: COLORS.royal, overflow: "hidden" },
  welcomeContent: { flex: 1, paddingHorizontal: 28, paddingTop: 66, paddingBottom: 34, justifyContent: "space-between" },
  decorCircle: { position: "absolute", borderRadius: 999, opacity: 0.14 },
  decorCircleOne: { width: 280, height: 280, backgroundColor: COLORS.cyan, right: -105, top: 120 },
  decorCircleTwo: { width: 210, height: 210, backgroundColor: COLORS.orange, left: -112, bottom: 185 },
  decorCircleThree: { width: 150, height: 150, backgroundColor: COLORS.lime, right: 25, bottom: -62 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 13 },
  logoRowCompact: { gap: 8 },
  logoImage: { width: 68, height: 68, borderRadius: 21, backgroundColor: COLORS.white },
  logoImageCompact: { width: 34, height: 34, borderRadius: 11 },
  wordmark: { color: COLORS.white, fontSize: 40, fontWeight: "800", letterSpacing: -2 },
  wordmarkCompact: { fontSize: 24, letterSpacing: -1 },
  wordmarkCaption: { color: "#DCE8FF", fontSize: 11, fontWeight: "700", letterSpacing: 1.2, marginTop: -2 },
  welcomeCopy: { marginTop: 48 },
  welcomeKicker: { color: COLORS.lime, fontWeight: "800", letterSpacing: 1.8, fontSize: 12, marginBottom: 14 },
  welcomeTitle: { color: COLORS.white, fontFamily: "Georgia", fontSize: 42, lineHeight: 47, letterSpacing: -1 },
  welcomeSubtitle: { color: "#E7EEFF", fontSize: 16, lineHeight: 24, marginTop: 21, maxWidth: 360 },
  welcomeFeatureRow: { flexDirection: "row", gap: 14, marginTop: 30 },
  welcomeFeature: { flexDirection: "row", alignItems: "center", gap: 7, borderColor: "rgba(255,255,255,0.22)", borderWidth: 1, borderRadius: 22, paddingVertical: 9, paddingHorizontal: 12 },
  welcomeFeatureText: { color: COLORS.white, fontWeight: "700", fontSize: 12 },
  startButton: { minHeight: 60, borderRadius: 22, backgroundColor: COLORS.orangeDeep, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 28, shadowColor: "#0F2756", shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 4 },
  startButtonPressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
  startButtonText: { color: COLORS.white, fontSize: 18, fontWeight: "800" },
  welcomeFootnote: { textAlign: "center", color: "#C9D8FA", fontSize: 12, fontWeight: "600", marginTop: 15 },
  blueHeader: { backgroundColor: COLORS.royal, paddingTop: 58, paddingBottom: 80 },
  headerInner: { width: "100%", alignSelf: "center", paddingHorizontal: 18 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerKicker: { color: COLORS.lime, fontSize: 11, letterSpacing: 1.7, fontWeight: "800", marginTop: 35 },
  headerTitle: { color: COLORS.white, fontFamily: "Georgia", fontSize: 30, lineHeight: 35, marginTop: 9 },
  headerSubtitle: { color: "#D9E7FF", fontSize: 14, lineHeight: 20, marginTop: 9, maxWidth: 340 },
  contentSheet: { width: "92%", alignSelf: "center", backgroundColor: COLORS.white, borderRadius: 30, marginTop: -55, paddingHorizontal: 16, paddingTop: 23, paddingBottom: 30, minHeight: 600 },
  choiceBlock: { gap: 12 },
  blockLabel: { color: COLORS.royal, fontSize: 11, letterSpacing: 1.3, fontWeight: "900", marginBottom: 5 },
  choiceButton: { minHeight: 86, borderRadius: 22, padding: 11, paddingRight: 14, flexDirection: "row", alignItems: "center", gap: 12, overflow: "hidden" },
  eatButton: { backgroundColor: COLORS.orange },
  activityButton: { backgroundColor: COLORS.cyanDeep },
  choiceButtonActive: { borderWidth: 3, borderColor: COLORS.white, shadowColor: COLORS.royalDark, shadowOpacity: 0.22, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  choiceIconCircle: { height: 62, width: 62, borderRadius: 19, backgroundColor: COLORS.white, alignItems: "center", justifyContent: "center" },
  choiceCopy: { flex: 1 },
  choiceEyebrow: { color: "rgba(255,255,255,0.75)", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  choiceTitle: { color: COLORS.white, fontSize: 26, fontWeight: "900", letterSpacing: -0.7, marginTop: 2 },
  filterPanel: { backgroundColor: "#F7F8FB", borderRadius: 22, padding: 15, marginTop: 22, borderWidth: 1, borderColor: "#EEF0F5" },
  filterPanelHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 13 },
  filterPanelTitle: { color: COLORS.ink, fontSize: 18, fontWeight: "800", marginTop: 1 },
  filterLabel: { color: COLORS.ink, fontSize: 13, fontWeight: "800", marginBottom: 8 },
  filterHint: { color: COLORS.muted, fontSize: 12, marginTop: -3 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: { borderRadius: 17, borderWidth: 1, borderColor: "#D6DCE7", backgroundColor: COLORS.white, paddingVertical: 8, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 5 },
  chipSelected: { backgroundColor: COLORS.lime, borderColor: COLORS.lime },
  chipText: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
  chipTextSelected: { color: COLORS.royalDark },
  filterRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 18, gap: 8 },
  budgetControls: { flexDirection: "row", borderRadius: 11, overflow: "hidden", borderWidth: 1, borderColor: "#D6DCE7" },
  budgetButton: { minWidth: 29, paddingVertical: 8, alignItems: "center", backgroundColor: COLORS.white, borderRightWidth: 1, borderRightColor: "#D6DCE7" },
  budgetButtonActive: { backgroundColor: COLORS.royal },
  budgetButtonText: { fontSize: 12, fontWeight: "900", color: COLORS.muted },
  budgetButtonTextActive: { color: COLORS.white },
  seatsToggle: { flexDirection: "row", alignItems: "center", marginTop: 18, paddingTop: 15, borderTopWidth: 1, borderTopColor: "#E4E8EF" },
  seatsIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: "#E4EEFF", alignItems: "center", justifyContent: "center" },
  seatsCopy: { flex: 1, marginLeft: 9 },
  seatsTitle: { color: COLORS.ink, fontSize: 14, fontWeight: "800" },
  seatsSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 2 },
  toggleTrack: { width: 43, height: 25, borderRadius: 20, backgroundColor: "#D2D6DE", padding: 3, justifyContent: "center" },
  toggleTrackActive: { backgroundColor: COLORS.green },
  toggleThumb: { width: 19, height: 19, borderRadius: 12, backgroundColor: COLORS.white },
  toggleThumbActive: { alignSelf: "flex-end" },
  categorySection: { marginTop: 26 },
  sectionIntroRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 13 },
  sectionTitle: { color: COLORS.ink, fontSize: 19, fontWeight: "900", letterSpacing: -0.4 },
  sectionSubcopy: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
  categoryRow: { gap: 9, paddingBottom: 4 },
  categoryCard: { width: 76, borderRadius: 17, backgroundColor: COLORS.canvas, paddingVertical: 9, alignItems: "center", borderWidth: 1, borderColor: "transparent" },
  categoryCardActive: { backgroundColor: "#EFF4FF", borderColor: "#BFD1F5" },
  categoryIcon: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  categoryLabel: { color: COLORS.ink, fontWeight: "800", fontSize: 11, marginTop: 6 },
  resultsSection: { marginTop: 27 },
  resultsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 13 },
  resetText: { color: COLORS.royal, fontSize: 12, fontWeight: "800", paddingBottom: 2 },
  searchBox: { minHeight: 43, borderRadius: 14, borderWidth: 1, borderColor: COLORS.line, backgroundColor: "#FBFCFD", flexDirection: "row", alignItems: "center", paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 9, paddingHorizontal: 8, color: COLORS.ink, fontSize: 13 },
  placeCard: { backgroundColor: COLORS.white, borderRadius: 20, borderWidth: 1, borderColor: "#E8EBF0", overflow: "hidden", marginBottom: 13, shadowColor: "#1C3464", shadowOpacity: 0.07, shadowRadius: 7, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  cardPressed: { opacity: 0.9 },
  placeImage: { width: "100%", height: 142, backgroundColor: "#D9E7FF" },
  placeCardBody: { padding: 13 },
  placeCardTopline: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  typeBadge: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#EDF3FF", borderRadius: 10, paddingVertical: 5, paddingHorizontal: 8 },
  typeBadgeText: { color: COLORS.royal, fontSize: 11, fontWeight: "800" },
  saveButton: { width: 33, height: 33, alignItems: "center", justifyContent: "center" },
  placeName: { color: COLORS.ink, fontSize: 18, fontWeight: "900", marginTop: 7 },
  placeDescription: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 4 },
  placeMetaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 11 },
  placeArea: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { color: COLORS.ink, fontSize: 12, fontWeight: "800" },
  priceText: { color: COLORS.orangeDeep, fontSize: 12, fontWeight: "900", marginLeft: 4 },
  pressed: { opacity: 0.83 },
  bottomNav: { position: "absolute", bottom: 14, alignSelf: "center", width: "68%", maxWidth: 340, minWidth: 230, height: 64, backgroundColor: COLORS.white, borderRadius: 25, flexDirection: "row", justifyContent: "space-around", alignItems: "center", shadowColor: COLORS.royalDark, shadowOpacity: 0.18, shadowRadius: 15, shadowOffset: { width: 0, height: 5 }, elevation: 8, borderWidth: 1, borderColor: "#EEF0F5" },
  navItem: { alignItems: "center", justifyContent: "center", gap: 3, minWidth: 78 },
  navLabel: { color: COLORS.muted, fontSize: 11, fontWeight: "700" },
  navLabelActive: { color: COLORS.royal, fontWeight: "900" },
  savedCount: { width: 35, height: 35, borderRadius: 14, backgroundColor: "#FFF0F3", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 3 },
  savedCountText: { color: "#D74661", fontSize: 12, fontWeight: "900" },
  emptyState: { alignItems: "center", paddingVertical: 60, paddingHorizontal: 20 },
  emptyIcon: { width: 70, height: 70, borderRadius: 25, backgroundColor: "#EEF4FF", alignItems: "center", justifyContent: "center", marginBottom: 17 },
  emptyTitle: { color: COLORS.ink, fontSize: 21, fontWeight: "900" },
  emptyCopy: { color: COLORS.muted, textAlign: "center", fontSize: 14, lineHeight: 21, marginTop: 8 },
  emptyButton: { backgroundColor: COLORS.royal, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 13, flexDirection: "row", alignItems: "center", gap: 8, marginTop: 22 },
  emptyButtonText: { color: COLORS.white, fontWeight: "800", fontSize: 14 },
  noResults: { alignItems: "center", paddingHorizontal: 25, paddingVertical: 35, backgroundColor: "#FFF8EE", borderRadius: 18 },
  noResultsTitle: { color: COLORS.ink, fontSize: 16, fontWeight: "900", marginTop: 8 },
  noResultsCopy: { color: COLORS.muted, textAlign: "center", fontSize: 13, lineHeight: 19, marginTop: 5 },
  detailScroll: { paddingBottom: 25 },
  detailHero: { height: 350, backgroundColor: COLORS.royal, position: "relative" },
  detailImage: { width: "100%", height: "100%" },
  detailHeroShade: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(10,31,73,0.38)" },
  backButton: { position: "absolute", top: 57, left: 18, width: 42, height: 42, borderRadius: 15, backgroundColor: "rgba(17,24,39,0.34)", alignItems: "center", justifyContent: "center" },
  detailSaveButton: { position: "absolute", top: 57, right: 18, width: 42, height: 42, borderRadius: 15, backgroundColor: "rgba(17,24,39,0.34)", alignItems: "center", justifyContent: "center" },
  detailHeroCopy: { position: "absolute", left: 20, right: 20, bottom: 24 },
  detailPill: { alignSelf: "flex-start", backgroundColor: COLORS.lime, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5 },
  detailPillText: { color: COLORS.royalDark, fontSize: 11, fontWeight: "900" },
  detailTitle: { color: COLORS.white, fontFamily: "Georgia", fontSize: 34, lineHeight: 39, marginTop: 9 },
  detailLocation: { color: "#F1F5FF", fontSize: 13, fontWeight: "700", marginTop: 8 },
  detailBody: { backgroundColor: COLORS.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -28, paddingHorizontal: 20, paddingTop: 24 },
  detailStats: { flexDirection: "row", justifyContent: "space-between", paddingBottom: 21, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  statValue: { color: COLORS.royal, fontSize: 19, fontWeight: "900" },
  statLabel: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  detailSectionTitle: { color: COLORS.ink, fontSize: 19, fontWeight: "900", marginTop: 23 },
  detailDescription: { color: COLORS.muted, fontSize: 14, lineHeight: 22, marginTop: 9 },
  detailTags: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 17 },
  detailTag: { flexDirection: "row", alignItems: "center", gap: 5, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 13, backgroundColor: "#F4FAF2" },
  detailTagText: { color: COLORS.green, fontSize: 12, fontWeight: "800" },
  detailDietary: { backgroundColor: "#F7F8FB", borderRadius: 16, padding: 13, marginTop: 21 },
  detailDietaryTitle: { color: COLORS.ink, fontSize: 13, fontWeight: "900" },
  detailDietaryText: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
  directionsButton: { minHeight: 53, borderRadius: 17, backgroundColor: COLORS.royal, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 9, marginTop: 22 },
  directionsButtonText: { color: COLORS.white, fontSize: 15, fontWeight: "900" },
  secondaryAction: { minHeight: 48, borderRadius: 17, borderWidth: 1, borderColor: "#C8D6F0", flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 10, marginBottom: 15 },
  secondaryActionText: { color: COLORS.royal, fontSize: 14, fontWeight: "800" },
});
