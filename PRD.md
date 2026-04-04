# Fantasy RPG - Productivity Quest

A gamified productivity application where completing real-world tasks and routines earns "yellow rocks" (gold) that strengthens your character for end-of-day battles against various monsters including rugarus, marauders, invaders, and the grandmother's failed creations from before mortality existed.

**Experience Qualities**:
1. **Motivating** - Real-world productivity directly translates to in-game character power, creating a compelling feedback loop
2. **Progressive** - Both character stats and real-world habits grow together through consistent task completion
3. **Mythological** - Rich lore around pre-mortality failed creations and various monster types creates an engaging narrative backdrop

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This is a hybrid productivity/RPG system with task management, routine building, stat tracking, equipment progression, combat mechanics, and data visualization requiring sophisticated state management across multiple domains.

## Essential Features

### Task & Routine Management
- **Functionality**: Create, track, and complete real-world tasks (work, health, learning, personal, social, creative) with priority levels
- **Purpose**: Translate real productivity into game currency and experience
- **Trigger**: User creates tasks or sets up recurring routines
- **Progression**: Create task → Assign category/priority → Complete task → Earn gold & XP → Character grows stronger
- **Success criteria**: Tasks persist, completion awards correct gold/XP, routines track streaks, all data visualized in charts

### Character Progression with Extended Stats
- **Functionality**: Comprehensive stat system (STR/DEX/CON/INT/WIS/CHA + Vitality/Endurance/Luck/Crit Chance/Crit Damage/Armor/Magic Resist)
- **Purpose**: Provide deep RPG mechanics where equipment and leveling choices matter
- **Trigger**: Task completion earns XP, level ups grant stat increases
- **Progression**: Complete tasks → Earn XP → Level up → Allocate stats → Equip better gear → Grow more powerful
- **Success criteria**: All stats calculated correctly, equipment modifies stats, leveling feels impactful

### Equipment System
- **Functionality**: Full equipment loadout (weapon, armor, helmet, boots, gloves, 2 rings, amulet)
- **Purpose**: Reward task completion with tangible power increases through loot
- **Trigger**: Defeating enemies drops equipment with various rarities
- **Progression**: Defeat enemy → Receive loot → Equip if better → Stats increase → Win harder fights
- **Success criteria**: All equipment slots functional, stats calculated from gear, rarity affects power

### Productivity Analytics
- **Functionality**: Charts and graphs showing tasks completed, gold earned, XP gained, categories breakdown over time
- **Purpose**: Visualize real-world productivity patterns and celebrate progress
- **Trigger**: View stats/charts section
- **Progression**: Complete tasks daily → Data aggregates → Charts show trends → User sees productivity patterns
- **Success criteria**: Charts accurate, responsive, show meaningful trends, updatein real-time

### End-of-Day Combat System
- **Functionality**: Turn-based combat against level-appropriate enemies using accumulated stats/equipment
- **Purpose**: Provide satisfying payoff for daily productivity through engaging combat
- **Trigger**: User initiates combat when ready
- **Progression**: Find enemy → Combat begins → Choose actions (Attack/Defend/Item/Flee) → Defeat enemy or lose → Gain/lose rewards
- **Success criteria**: Combat balanced, enemies scale with level, defeat has consequence (gold loss), victory rewards loot

### Enemy Variety & Lore
- **Functionality**: Diverse enemy types (Goblins, Skeletons, Rugarus, Marauders, Invaders, Failed Creations: Malice/Spite/Wrath/Pride)
- **Purpose**: Create engaging narrative around pre-mortality mythology and varied combat challenges
- **Trigger**: Random enemy selection based on character level
- **Progression**: Low level → Common enemies → Higher level → Rare/mythological enemies → Legendary bosses
- **Success criteria**: All enemy types implemented, lore coherent, difficulty scales appropriately

## Edge Case Handling

- **Task Completion Without Character**: Cannot complete tasks before creating character, friendly prompt to create one first
- **Zero Gold Combat**: Can attempt combat even with no gold, defeat just resets HP without further penalty
- **Streak Breaking**: Miss a day and streak resets, clear messaging about streak status
- **Equipment Inventory Full**: Auto-equip better items or prompt to manage inventory before accepting loot
- **Invalid Stat Calculations**: Bounds checking on all stat calculations, caps prevent overflow
- **Routine Conflicts**: Cannot create duplicate routines, clear error messaging
- **Combat During Task Entry**: Save draft tasks, allow return to task creation post-combat

## Design Direction

The design should evoke a dark fantasy productivity journal - ancient grimoire meets tactical planner. Imagine a weathered quest log where completing mundane tasks charges mystical power. The interface balances serious productivity tracking (clear, functional task management) with rich fantasy atmosphere (dramatic combat, mythological lore). Charts should feel like magical scrying rather than corporate dashboards.

## Color Selection

A dark fantasy palette combining productivity clarity with mystical undertones.

- **Primary Color**: Deep Burgundy `oklch(0.35 0.15 25)` - Represents bloodied determination and serious commitment to growth
- **Secondary Colors**: 
  - Aged Parchment `oklch(0.88 0.04 75)` - Warm background for task lists and character sheets
  - Dark Slate `oklch(0.25 0.02 260)` - Deep background creating focused atmosphere
  - Forest Green `oklch(0.45 0.12 145)` - Completed tasks, success states, health
- **Accent Color**: Mystic Purple `oklch(0.55 0.20 300)` - Gold/currency UI elements, rare items, special abilities
- **Gold/Currency**: Amber `oklch(0.75 0.15 75)` - The "yellow rocks" - warm, valuable, motivating
- **Foreground/Background Pairings**:
  - Primary (Burgundy): Parchment text `oklch(0.95 0.02 75)` - Ratio 8.2:1 ✓
  - Parchment Background: Dark Brown text `oklch(0.25 0.03 45)` - Ratio 12.1:1 ✓
  - Dark Slate Background: Parchment text `oklch(0.88 0.04 75)` - Ratio 10.5:1 ✓
  - Accent (Purple): White text `oklch(0.98 0 0)` - Ratio 5.8:1 ✓
  - Gold (Amber): Dark text `oklch(0.20 0.02 45)` - Ratio 10.3:1 ✓

## Font Selection

Typography balances productivity clarity with fantasy flavor - clean for tasks, ornate for headers.

- **Typographic Hierarchy**:
  - H1 (App Title): Cinzel Bold/40px/tight - Medieval authority
  - H2 (Section Headers): Cinzel SemiBold/28px - Consistent hierarchy
  - H3 (Subsections): Cinzel Medium/20px - Clear delineation
  - Task Text: Inter Medium/15px/1.5 - Maximum clarity for productivity
  - Body/Lore: Crimson Pro Regular/16px/1.7 - Readable with character
  - Stats/Numbers: JetBrains Mono SemiBold/18px/tabular - Perfect alignment
  - Chart Labels: Inter Regular/13px - Clean data presentation

## Animations

Animations celebrate productivity wins and make combat feel impactful while keeping task management snappy.

Task completion should feel rewarding (200ms bounce, gold counter animates up), combat actions dramatic (400ms attack swings, damage numbers pop and fade 600ms), stat changes satisfying (300ms number morph). Charts animate on load (800ms stagger) but update instantly. Page transitions stay quick (250ms) to respect productivity focus. Gold earning gets special treatment - coins fly to counter with jingle sound effect consideration.

## Component Selection

- **Components**:
  - **Card**: Task cards, character sheet, enemy cards, routine panels, stat blocks
  - **Button**: Task complete, combat actions, create task/routine (variants for priority/danger)
  - **Progress**: Health/Mana/Stamina bars, XP progress, routine streak progress
  - **Tabs**: Main navigation (Tasks/Character/Combat/Charts)
  - **Dialog**: Level up celebrations, loot drops, combat victory/defeat, task creation
  - **Badge**: Task priorities, item rarities, enemy levels, streak counts
  - **Checkbox**: Task completion, routine step tracking
  - **Input**: Task titles, routine names, character name
  - **Textarea**: Task descriptions
  - **Select**: Task category, task priority, routine frequency
  - **Calendar**: Task due dates, routine scheduling
  - **Chart** (from recharts): Line charts for productivity trends, bar charts for category breakdown
  - **ScrollArea**: Task lists, combat logs, equipment inventory

- **Customizations**:
  - **Task Card**: Custom component with priority color coding, category icons, gold/XP preview, swipe-to-complete
  - **Stat Block**: Equipment-aware stat display showing base + equipment bonuses with color coding
  - **Gold Counter**: Animated counter with icon that pulses on increment
  - **Combat Action Bar**: Styled button group with ability cooldowns and resource costs
  - **Productivity Chart Panel**: Custom chart wrapper with date range selector and metric toggle

- **States**:
  - Tasks show completed state with strikethrough and green glow
  - Combat buttons disabled when not player turn, pulsing when available
  - Equipment slots highlight on hover, show stat diff tooltip on new items
  - Charts loading state with skeleton, error state with retry
  - Task cards expand for details, collapse for list view

- **Icon Selection** (Phosphor):
  - Tasks: CheckCircle (complete), Circle (incomplete), Repeat (routine), Calendar (due date)
  - Combat: Sword, Shield, Flask, FireExtinguisher
  - Stats: Heart (HP), Lightning (Mana), Battery (Stamina), Star (XP)
  - Categories: Briefcase (work), Heart (health), Book (learning), House (personal), Users (social), Palette (creative)
  - Equipment: all equipment slot icons
  - Currency: Coin/CurrencyDollar for yellow rocks/gold

- **Spacing**:
  - Task list: gap-2 for compact productivity view
  - Combat area: p-6 for focus and drama
  - Character sheet: gap-4 for stat groups, gap-6 between sections
  - Charts: p-4 cards with gap-8 between chart types

- **Mobile**:
  - Tabs become bottom nav bar for thumb access
  - Task cards full-width with swipe gestures
  - Combat actions in 2x2 grid with larger touch targets
  - Charts switch to portrait orientation, simplified to key metrics
  - Character sheet uses accordion sections instead of grid
  - Equipment becomes vertical list with tap-to-equip
