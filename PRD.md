# Fantasy RPG - Productivity Quest with Pods

A gamified collaborative productivity application where pod members complete real-world tasks and routines to earn "yellow rocks" (gold) and HeartBeams that strengthen their character for end-of-day battles. The game rewards not only productivity but also wise rest, self-compassion, and mutual care. Pods are small teams (2-8 members) who share communal tasks, support each other through help requests and future-self notes, and build collective Energy Shards and Pride Power through sustainable strength practices. The application features a complete user authentication system allowing multiple users to create accounts, manage their own characters, and collaborate in shared pods.

**Experience Qualities**:
1. **Collaborative & Compassionate** - Pod members support each other through shared tasks, help requests, future-self notes, and celebration of wise rest choices
2. **Motivating & Sustainable** - Real-world productivity translates to power, but so does recognizing limits, asking for help, and preserving resources
3. **Adaptive & Wise** - System handles both action and rest, productivity and recovery, with equal dignity and meaningful rewards

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This is a hybrid productivity/RPG/wellness system with multi-user authentication, user management, pod management, care mechanics (help requests, future-self notes), invite/approval systems, individual & shared task lists, routine building, stat tracking, equipment progression, combat mechanics, and data visualization requiring sophisticated state management across multiple domains.

## Essential Features

### User Authentication & Management
- **Functionality**: Complete signup/login system with username, email, and password; secure session management; user profiles with avatars
- **Purpose**: Enable true multi-user experience with data separation and collaborative features
- **Trigger**: User visits app for first time or logs out
- **Progression**: Visit app → See login/signup screen → Create account/login → Access personalized game data → Join/create pods with other users
- **Success criteria**: Users can create accounts, login securely, maintain persistent sessions, logout, and have their data properly scoped to their account

### Pod Creation & Management
- **Functionality**: Create or join pods (2-8 members) using 6-character invite codes, with optional approval system
- **Purpose**: Enable collaborative productivity with friends, family, or teams across different user accounts
- **Trigger**: Authenticated user creates new pod or enters invite code
- **Progression**: Create pod → Generate code → Share with friends → Approve requests (if enabled) → Pod members collaborate
- **Success criteria**: Codes are unique, invites work reliably across users, approval queue functions, member list accurate

### Individual Daily Task Lists
- **Functionality**: Each pod member gets a fresh personal to-do list created every morning automatically
- **Purpose**: Maintain individual accountability while being part of a team
- **Trigger**: Automatic at midnight local time, or manual creation
- **Progression**: Morning arrives → List auto-generates → Add personal tasks → Complete throughout day → Earn personal gold/XP
- **Success criteria**: Lists reset daily, tasks persist until completed or removed, completion tracked per user

### Communal Pod Task List
- **Functionality**: Shared task list visible to all pod members, anyone can add/complete tasks
- **Purpose**: Coordinate shared responsibilities and collaborative work
- **Trigger**: Any pod member creates a communal task
- **Progression**: Member creates pod task → All members see it → Anyone completes it → Gold/XP split or awarded to completer
- **Success criteria**: All members see same tasks in real-time, completion syncs across pod, clear attribution

### Floating Tasks (Meal Plans & Events)
- **Functionality**: Special task type for scheduling meals and tracking events the pod attends together
- **Purpose**: Help pods coordinate meal planning and event attendance
- **Trigger**: Member creates floating task with "Meal Plan" or "Event" type
- **Progression**: Create floating task → Set date/details → Assign to members → Track completion → Archive after date
- **Success criteria**: Floating tasks visible in separate section, date-sortable, assignable to specific pod members

### Task & Routine Management
- **Functionality**: Create, track, and complete real-world tasks (work, health, learning, personal, social, creative) with priority levels and multiple states (active, completed, deferred, preserved, help-requested)
- **Purpose**: Translate real productivity into game currency and experience while honoring rest and care choices
- **Trigger**: User creates tasks or sets up recurring routines
- **Progression**: Create task → Assign category/priority → Complete task OR preserve resources → Earn gold & XP OR HeartBeams & Pride Power → Character grows stronger
- **Success criteria**: Tasks persist, completion awards correct gold/XP, care actions award HeartBeams/Pride Power, routines track streaks, all data visualized in charts

### Rest & Care Mechanics (FULLY IMPLEMENTED)
- **Functionality**: Future Self Notes system for leaving compassionate messages; Help Request system for pod support; care action rewards for wise rest, resource preservation, and asking for/giving help; dedicated "Care & Rest" tab in UI
- **Purpose**: Prevent burnout, reward sustainable choices, strengthen pod bonds through vulnerability and mutual care, shift philosophy from "good players always do more" to "wise players learn when to act, when to rest, and when to lean on the pod"
- **Trigger**: User navigates to Care & Rest tab and chooses care action (write note or request help) instead of or alongside task completion
- **Progression**: Recognize limit → Visit Care & Rest tab → Write future-self note or request help → Receive HeartBeams/Pride Power → Pod-mates respond → Pod gains Energy Shards → Sustainable strength grows
- **Success criteria**: Care actions feel meaningful not punitive, rewards balanced with task completion, pod support visible, notes and help requests preserved and accessible, UI makes care actions discoverable and celebrated

### Sustainable Strength Resources
- **Functionality**: HeartBeams (personal care resource), Energy Shards (pod collaboration resource), Pride Power (pod wisdom resource) earned through care actions
- **Purpose**: Create economy that values rest, help-seeking, and mutual support alongside productivity
- **Trigger**: Care actions, help fulfillment, future-self notes
- **Progression**: Take care action → Write meaningful note → Earn HeartBeams → Help pod-mate → Pod gains Energy Shards & Pride Power → Collective wisdom grows
- **Success criteria**: Resources display clearly, rewards calculate correctly, pod values visible, care feels celebrated not shameful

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
- **Empty Care Notes**: Cannot create future-self note without text, validation prevents submission
- **Self-Help Requests**: Cannot fulfill your own help requests, buttons hidden for own requests
- **Excessive Care Actions**: Care actions give meaningful but modest rewards to prevent gaming the system
- **Help Request Spam**: Help requests limited to reasonable frequency, clear cooldown messaging
- **Note Visibility**: Private notes only visible to creator, pod notes visible to all members, specific-member notes properly scoped
- **Pod Resource Overflow**: Energy Shards and Pride Power have reasonable caps, clear max messaging

## Design Direction

The design should evoke a dark fantasy productivity journal with layers of warmth and compassion - ancient grimoire meets tactical planner meets caring friend. Imagine a weathered quest log where completing mundane tasks charges mystical power, but so does choosing wise rest and asking for help. The interface balances serious productivity tracking (clear, functional task management) with rich fantasy atmosphere (dramatic combat, mythological lore) and genuine care (compassionate notes, supportive help requests, celebration of sustainability). Charts should feel like magical scrying rather than corporate dashboards. Care actions should feel sacred and wise, not weak or shameful.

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
