# Fantasy RPG Game

A browser-based fantasy role-playing game featuring character creation, turn-based combat, inventory management, and progression systems with persistent data storage.

**Experience Qualities**:
1. **Immersive** - Rich fantasy atmosphere with detailed character stats, lore, and atmospheric design that draws players into the world
2. **Strategic** - Tactical combat decisions, resource management, and character build choices that reward thoughtful planning
3. **Progressive** - Satisfying sense of growth through leveling, loot acquisition, and skill development over time

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This is a full-featured RPG system with character management, combat mechanics, inventory systems, AI-driven enemies, progression tracking, and multiple interconnected game states requiring sophisticated state management and game logic.

## Essential Features

### Character Creation & Management
- **Functionality**: Create and customize player characters with race, class, attributes, and appearance
- **Purpose**: Establish player identity and initial build strategy for the adventure
- **Trigger**: New game start or character selection screen
- **Progression**: View character screen → Select race (Human/Elf/Dwarf/Orc) → Select class (Warrior/Mage/Rogue/Cleric) → Allocate stat points → Name character → Confirm creation → Enter game
- **Success criteria**: Character persists with all attributes, appears in game with correct stats, can be loaded on subsequent visits

### Turn-Based Combat System
- **Functionality**: Engage enemies in tactical turn-based battles with actions (Attack/Defend/Use Item/Special Ability)
- **Purpose**: Core gameplay loop providing challenge and engagement
- **Trigger**: Encounter enemy button or exploration event
- **Progression**: Encounter enemy → Roll initiative → Player turn (choose action) → Execute action with animation → Enemy turn (AI decision) → Calculate damage/effects → Update health bars → Check victory/defeat → Distribute rewards/Game over
- **Success criteria**: Combat resolves correctly, damage calculations accurate, turn order respected, animations provide feedback, victory grants XP/loot

### Inventory & Equipment System
- **Functionality**: Collect, manage, and equip items (weapons, armor, consumables) that modify character stats
- **Purpose**: Reward progression, enable strategic loadout choices, provide resource management
- **Trigger**: Access inventory button, loot drops from combat, shop interactions
- **Progression**: Open inventory → View items by category → Select item → Equip/Use/Drop → Stats update → Changes reflected in combat
- **Success criteria**: Items persist, equipment changes stats immediately, consumables work once and disappear, weight/slot limits enforced

### Character Progression & Leveling
- **Functionality**: Gain experience from combat, level up to increase stats and unlock abilities
- **Purpose**: Provide long-term goals and power growth that maintains engagement
- **Trigger**: Gaining XP reaches level threshold
- **Progression**: Earn XP → Reach level threshold → Level up notification → Allocate stat points → Choose new ability → Stats update → Continue playing
- **Success criteria**: XP tracks accurately, levels increase stats, abilities unlock at correct levels, progression persists

### Quest & Exploration System
- **Functionality**: Accept and complete quests, explore locations, discover loot and encounters
- **Purpose**: Provide narrative structure and direction for gameplay
- **Trigger**: Talk to NPCs, explore map locations, complete objectives
- **Progression**: View available quests → Accept quest → Track objectives → Explore locations → Complete objectives → Return for rewards → Quest marked complete
- **Success criteria**: Quest state persists, objectives track properly, rewards granted on completion, multiple quests manageable

### Save/Load System
- **Functionality**: Automatically save game state, load previous sessions
- **Purpose**: Enable persistent long-form gameplay across multiple sessions
- **Trigger**: Automatic saves on state changes, manual save button, page reload
- **Progression**: Game state changes → Data serialized → Saved to persistent storage → Page reload → Data retrieved → Game state restored
- **Success criteria**: All game state persists (character, inventory, quests, progress), no data loss on reload

## Edge Case Handling

- **Character Death**: Respawn option with penalty (gold loss, XP penalty) or permadeath mode for hardcore players
- **Invalid Combat Actions**: Disabled UI for unavailable actions (insufficient mana, no items), clear feedback messages
- **Inventory Full**: Warning before looting, option to drop items, auto-stack consumables
- **Simultaneous Defeats**: Check player health first for fairness, tie goes to player
- **Missing Save Data**: Graceful fallback to new game with onboarding, warning message about data loss
- **Stat Overflow**: Cap stats at reasonable maximums, prevent integer overflow on high levels
- **Quest Bugs**: Quest reset option in settings, clear quest state for stuck objectives

## Design Direction

The design should evoke a sense of dark fantasy adventure - mysterious, atmospheric, and epic. Think weathered parchment, ancient tomes, and candlelit dungeons. The interface should feel like an illuminated medieval manuscript merged with tactical game board aesthetics. Rich textures, ornate details, and a color palette that suggests both danger and magic.

## Color Selection

A dark fantasy palette combining deep, rich colors with magical accents and aged parchment aesthetics.

- **Primary Color**: Deep Burgundy `oklch(0.35 0.15 25)` - Represents blood, danger, and the serious tone of adventure; used for primary actions and headers
- **Secondary Colors**: 
  - Aged Parchment `oklch(0.88 0.04 75)` - Warm off-white for card backgrounds suggesting ancient scrolls
  - Dark Slate `oklch(0.25 0.02 260)` - Deep blue-grey for main background creating dungeon atmosphere
  - Forest Green `oklch(0.45 0.12 145)` - For positive stats, health, and success states
- **Accent Color**: Mystic Purple `oklch(0.55 0.20 300)` - Vibrant magical color for special abilities, rare items, and important CTAs
- **Foreground/Background Pairings**:
  - Primary (Burgundy): Parchment text `oklch(0.95 0.02 75)` - Ratio 8.2:1 ✓
  - Parchment Cards: Dark Brown text `oklch(0.25 0.03 45)` - Ratio 12.1:1 ✓
  - Dark Slate Background: Parchment text `oklch(0.88 0.04 75)` - Ratio 10.5:1 ✓
  - Accent (Purple): White text `oklch(0.98 0 0)` - Ratio 5.8:1 ✓

## Font Selection

Typography should blend medieval manuscript aesthetics with modern readability - ornate where appropriate for headers and flavor text, clean and tactical for stats and combat information.

- **Typographic Hierarchy**:
  - H1 (Game Title/Screen Headers): Cinzel Bold/36px/tight letter spacing - Ornate serif suggesting carved stone
  - H2 (Section Titles): Cinzel SemiBold/24px/normal - Consistent classical feel
  - H3 (Subsections, Character Name): Cinzel Medium/18px/normal
  - Body (Quest Text, Descriptions): Crimson Pro Regular/16px/1.6 line height - Readable serif with old-style numerals
  - UI Labels (Stats, Buttons): Inter Medium/14px/0.5px letter spacing - Clean sans-serif for tactical clarity
  - Numbers (HP, Damage, Stats): JetBrains Mono SemiBold/16px/tabular numbers - Monospace for alignment and clarity
  - Flavor Text: Crimson Pro Italic/14px/1.7 line height - Distinct style for lore

## Animations

Animations should feel weighty and impactful like physical combat, with magical flourishes for spells. Every action should have satisfying feedback - sword swings arc, numbers pop, health bars drain dramatically. Use subtle ambient animations (flickering torches, floating particles) to maintain atmosphere without distraction. Combat actions get 300-500ms animations, UI transitions stay snappy at 200ms, victory celebrations can take 800ms for impact.

## Component Selection

- **Components**:
  - **Card**: Character sheets, enemy cards, inventory items, quest panels with aged parchment styling
  - **Button**: Actions (Attack/Defend), primary CTAs with variant styling (default for standard actions, destructive for dangerous choices, outline for secondary)
  - **Progress**: Health bars, XP bars, with custom colors (red for HP, blue for mana, gold for XP)
  - **Tabs**: Character info sections (Stats/Inventory/Quests/Skills)
  - **Dialog**: Level up notifications, loot results, game over screens
  - **Badge**: Item rarity, status effects, quest markers
  - **Separator**: Section dividers with ornate styling
  - **Tooltip**: Stat explanations, ability descriptions with detailed info
  - **Alert**: Combat log messages, quest updates
  - **Avatar**: Character portraits, enemy images with circular frames
  - **ScrollArea**: Combat log, inventory lists, quest journal

- **Customizations**:
  - **Stat Block Component**: Custom grid layout showing character attributes (STR/DEX/CON/INT/WIS/CHA) with icons and modifiers
  - **Combat Action Bar**: Custom button group with keyboard shortcuts and cooldown overlays
  - **Item Slot Component**: Equipment grid with visual slots for head/chest/weapon/etc with drag-drop
  - **Damage Number**: Floating animated numbers that pop up during combat using framer-motion

- **States**:
  - Buttons disabled when action unavailable (greyed out, cursor not-allowed, tooltip explaining why)
  - Items highlighted on hover with glow effect, active equipped items have golden border
  - Health bars animate smoothly with color shift (green → yellow → red) as health decreases
  - Combat buttons pulse subtly during player turn, freeze during enemy turn

- **Icon Selection**:
  - Sword (for Attack), Shield (Defend), Flask (Items), Sparkles (Magic)
  - Heart (Health), Lightning (Energy/Mana), Star (XP)
  - Backpack (Inventory), Scroll (Quests), User (Character), Skull (Enemy)
  - ArrowRight (Next turn), X (Close/Cancel), Check (Confirm)

- **Spacing**:
  - Card padding: p-6 for character sheets, p-4 for smaller item cards
  - Section gaps: gap-8 for major sections, gap-4 for related groups
  - Button groups: gap-2 for action bar, gap-4 for separated actions
  - Grid layouts: gap-3 for inventory grid, gap-6 for character stat grid

- **Mobile**:
  - Stack character sheet tabs vertically, make them swipeable
  - Combat action buttons go full-width in 2x2 grid instead of horizontal
  - Inventory switches from grid to list view with larger touch targets
  - Hide detailed stat tooltips, move to expandable accordions instead
  - Bottom sheet drawer for character/inventory access instead of sidebar
  - Combat log collapses to last 3 messages, expandable to full view
