# Productivity Quest - Pod Edition: Technical System Report

## Executive Summary

**Productivity Quest** is a gamified productivity application that transforms task completion into an RPG adventure. Users create fantasy characters, join collaborative groups called "pods," complete tasks to earn rewards, engage in turn-based combat, and participate in a compassionate care system designed to promote rest, mutual support, and sustainable productivity.

The application integrates Indigenous language elements (appears to be Sḵwx̱wú7mesh/Squamish) in the UI to honor cultural wisdom around care and community.

---

## System Architecture

### Tech Stack
- **Frontend Framework**: React 19.2.0 with TypeScript
- **Build Tool**: Vite 7.2.6
- **UI Library**: Shadcn v4 (Radix UI components)
- **Styling**: Tailwind CSS v4 with custom theme
- **Icons**: Phosphor Icons
- **State Management**: React hooks + Spark KV persistence
- **Persistence**: Spark KV store (client-side key-value storage)
- **Animations**: Framer Motion (available but sparingly used)

### Data Persistence Strategy
All application data is stored using the Spark KV system:
- **User authentication**: Local auth with hashed passwords
- **Character data**: Per-user character state
- **Pod data**: Shared pod information across users
- **Task lists**: Daily individual tasks + shared communal/floating tasks
- **Care system**: Future-self notes and help requests

---

## Core Systems

### 1. Authentication System

**Location**: `src/components/auth/`, `src/lib/authUtils.ts`

**Purpose**: Manages user accounts and sessions without external authentication providers.

**Implementation**:
- **AuthContext**: React context providing auth state and methods
- **Local storage**: Users stored in KV as `all-users` with password hashes
- **Session management**: 30-day session tokens stored in KV as `auth-session`
- **Validation**: Username (3-20 alphanumeric), email (regex), password (6+ chars)

**Key Functions**:
```typescript
hashPassword(password: string): string
// Simple hash function (NOT cryptographically secure - client-side only)

createUser(username, email, displayName): User
// Generates unique user ID with timestamp

createSession(user): AuthSession
// Creates 30-day session token

isSessionValid(session): boolean
// Checks if session expiry is in the future
```

**Flow**:
1. User signs up → credentials validated → user created in KV
2. Password hashed with simple algorithm (hash = ((hash << 5) - hash) + charCode)
3. Session token generated and stored
4. On login → credentials matched against stored hash → session created
5. AuthContext provides `user`, `login()`, `signup()`, `logout()`

**Security Considerations**:
⚠️ **WARNING**: This is a demo auth system. The password hashing is NOT cryptographically secure. In production:
- Use bcrypt, argon2, or similar
- Implement proper salt generation
- Use server-side authentication
- Add HTTPS/TLS
- Implement rate limiting

---

### 2. Character Creation & RPG System

**Location**: `src/components/game/`, `src/lib/gameData.ts`

**Purpose**: Traditional RPG character system with races, classes, stats, equipment, and progression.

#### Character Structure
```typescript
interface Character {
  id: string
  name: string
  race: Race // Human, Elf, Dwarf, Orc
  class: Class // Warrior, Mage, Rogue, Cleric
  level: number
  xp: number
  xpToNextLevel: number
  hp/maxHp: number
  mana/maxMana: number
  stamina/maxStamina: number
  stats: Stats // 13 attributes
  inventory: Item[]
  equipment: Equipment // 8 slots
  gold: number
  heartBeams: number // Care currency
  totalTasksCompleted: number
  streakDays: number
  lastTaskDate: string
}
```

#### Stats System (13 Attributes)
- **Primary**: Strength, Dexterity, Constitution, Intelligence, Wisdom, Charisma
- **Secondary**: Vitality, Endurance, Luck
- **Combat**: Crit Chance, Crit Damage, Armor, Magic Resist

#### Race & Class Bonuses
- **Races**: Each race provides stat bonuses
  - Human: Balanced (+1 to all, +2 luck)
  - Elf: Dexterity/Intelligence focus (+5 crit chance)
  - Dwarf: Constitution/Vitality tank
  - Orc: Strength/Constitution bruiser

- **Classes**: Specialized bonuses + starting equipment
  - Warrior: High armor, strength (iron sword, leather armor, 2 potions)
  - Mage: High intelligence, crit damage (wooden staff, cloth robe, 1 potion)
  - Rogue: High dexterity, crit chance (dagger, studded leather, 2 potions)
  - Cleric: Wisdom, magic resist (holy mace, chain mail, 3 potions)

#### Progression Formulas
```typescript
// XP required for next level (exponential)
XP = 100 * (1.5 ^ (level - 1))

// Max HP calculation
MaxHP = 50 + (constitution * 6) + (vitality * 4) + (level * 12)

// Max Mana calculation
MaxMana = 30 + (intelligence * 4) + (wisdom * 3) + (level * 6)

// Max Stamina calculation
MaxStamina = 40 + (endurance * 5) + (constitution * 2) + (level * 5)

// Damage calculation
BaseDamage = (strength * 0.6) + weaponDamage + (level * 0.7)
CritDamage = BaseDamage * (1 + critDamage / 100)
```

#### Equipment System
- **8 Equipment Slots**: weapon, armor, helmet, boots, gloves, ring1, ring2, amulet
- **Item Properties**: damage, armor, stat bonuses, healing, rarity
- **5 Rarity Tiers**: Common, Uncommon, Rare, Epic, Legendary
- **Equipment Stats**: Additive bonuses to character stats

---

### 3. Combat System

**Location**: `src/components/game/CombatArena.tsx`, `App.tsx` combat logic

**Purpose**: Turn-based combat with enemies scaled to player level.

#### Enemy System
- **14 Enemy Types**: From Goblin Scavenger (lvl 1) to Ancient Dragon (lvl 10)
- **Thematic Enemies**: Includes rugarus, failed creations, invaders, cultists
- **Level Scaling**: Player encounters enemies within ±1-3 levels
- **Loot Tables**: Each enemy drops specific items (60% drop chance)

#### Combat Flow
1. **Initiate Combat**: `startCombat()` → random enemy selected
2. **Player Turn**: 4 actions available
   - **Attack**: Base damage = (strength/2) + weaponDamage + random(5)
   - **Defend**: Reduce next incoming damage by 50%
   - **Use Item**: Consume healing potion (restores 40 HP)
   - **Flee**: 50% success chance
3. **Enemy Turn**: Enemy attacks after 1.5s delay
4. **Victory**: Gain XP + gold, possible level up
5. **Defeat**: Lose 20% gold, HP restored

#### Combat Calculations
```typescript
// Player damage
actualDamage = max(1, baseDamage + random(-2, +2))

// Enemy damage (normal)
actualDamage = max(1, enemy.damage + random(-2, +1))

// Enemy damage (defending)
actualDamage = max(1, floor(enemy.damage * 0.5))
```

#### Level Up
When XP reaches threshold:
- Level +1
- All stats +1
- MaxHP/Mana recalculated and fully restored
- New XP requirement calculated

---

### 4. Pod System (Collaborative Groups)

**Location**: `src/components/pods/`, `src/lib/podUtils.ts`

**Purpose**: Social collaboration framework for shared tasks and accountability.

#### Pod Structure
```typescript
interface Pod {
  id: string
  name: string
  inviteCode: string // 6-char code (e.g., "XY34K9")
  requiresApproval: boolean
  members: PodMember[]
  pendingRequests: PodInviteRequest[]
  communalTasks: Task[] // Shared tasks
  floatingTasks: Task[] // Meal plans & events
  futureSelfNotes: FutureSelfNote[]
  helpRequests: HelpRequest[]
  energyShards: number // Pod resource
  pridePower: number // Pod resource
  createdAt: string
  createdBy: string
}
```

#### Pod Membership
- **Roles**: Owner (creator) and Member
- **Join Methods**: 
  - Direct join (if approval not required)
  - Request + approval (if approval required)
- **Approval System**: Owner can approve/reject pending requests

#### Invite Code System
- 6-character alphanumeric code (excludes confusing chars: I, O, 0, 1)
- Generated on pod creation
- Used for joining pods

#### Pod Resources
- **Energy Shards**: Earned when care actions are shared with pod
- **Pride Power**: Earned from care actions, help fulfillment

---

### 5. Task Management System

**Location**: `src/components/tasks/`, `src/lib/taskUtils.ts`

**Purpose**: Three-tier task system with different scopes and purposes.

#### Three Task Types

**1. Individual Tasks** (`knucwetsút` - "My Daily Tasks")
- Personal daily task list
- Resets each day
- Stored per user in `daily-task-list-${userId}`
- Only visible to the individual

**2. Communal Tasks** (`Pod knucwetwécw` - "Pod Tasks")
- Shared pod tasks
- Any member can complete
- Shows who completed the task
- Contributes to pod resources

**3. Floating Tasks** (`xqe7twécw` - "Floating Tasks")
- Special category for meal plans and events
- Shared pod tasks
- Optional subtypes: meal-plan, event, general

#### Task Structure
```typescript
interface Task {
  id: string
  title: string
  description: string
  category: TaskCategory // work, health, learning, personal, social, creative
  priority: TaskPriority // low, medium, high, critical
  goldReward: number
  xpReward: number
  state: TaskState // active, completed, deferred, preserved, help-requested, archived-compassionately
  completed: boolean
  completedAt?: string
  completedBy?: string // Shows name in pod tasks
  listType: 'individual' | 'communal' | 'floating'
  floatingType?: 'meal-plan' | 'event' | 'general'
  createdBy: string
  podId?: string
}
```

#### Reward Calculation
```typescript
// Gold rewards by priority
low: 10g, medium: 20g, high: 30g, critical: 50g

// XP rewards by priority
low: 20xp, medium: 40xp, high: 60xp, critical: 100xp
```

#### Daily Reset Logic
```typescript
shouldCreateNewDailyList(lastList: DailyTaskList | null): boolean {
  if (!lastList) return true
  const today = new Date().toISOString().split('T')[0]
  return lastList.date !== today
}
```
- Checks on component mount
- Creates new empty list if date doesn't match today
- Previous day's tasks are not migrated (fresh start philosophy)

---

### 6. Care & Rest System (Yecwementwe̓cwi7e)

**Location**: `src/components/care/`, `src/lib/careUtils.ts`

**Purpose**: Anti-burnout system promoting rest, asking for help, and mutual support.

#### Philosophy
This system rewards players for:
- Choosing rest over productivity
- Asking for help
- Offering help to others
- Documenting their emotional state
- Preserving resources for tomorrow

#### Care Currencies
- **HeartBeams**: Personal care currency (individual reward)
- **Pride Power**: Pod-level recognition of courage in vulnerability
- **Energy Shards**: Pod resource from collaborative care

#### Care Actions (6 Types)

**1. Preserve Resources**
- Consciously choosing not to deplete yourself
- Rewards: 1 HeartBeam, 2 Pride Power, 5 XP
- +1 HeartBeam, +1 Pride Power if note added
- +1 Energy Shard, +2 Pride Power if shared with pod

**2. Choose Rest**
- Recognizing rest is wiser than pushing through
- Same rewards as Preserve Resources

**3. Ask for Help** (`ask-for-help`)
- Reach out to pod for practical/emotional support
- Rewards: 1 HeartBeam, 2 Pride Power, 5 XP
- +1 HeartBeam if note included

**4. Ask for TLC** (`ask-for-tlc`)
- Express need for tenderness/comfort
- Same rewards as Ask for Help

**5. Accept Help**
- Gracefully receive support
- Rewards: 2 HeartBeams, 1 Pride Power, 1 Energy Shard, 10 XP

**6. Recovery Choice**
- Prioritize healing over output
- Rewards: 2 HeartBeams, 3 Pride Power, 10 XP
- +1 HeartBeam, +1 Pride Power if note included

#### Future-Self Notes

**Purpose**: Document emotional/physical state for future reference.

```typescript
interface FutureSelfNote {
  id: string
  taskId?: string // Optional link to task
  userId: string
  userName: string
  noteText: string
  reasonType: CareActionType
  moodTag?: string // e.g., "exhausted", "overwhelmed"
  needForTomorrow?: string // What future-self needs
  visibility: 'private' | 'pod' | 'specific-member'
  sharedWithUserId?: string // For specific-member visibility
  createdAt: string
  heartBeamReward: number
  pridePowerReward: number
}
```

**Features**:
- Link notes to specific tasks
- Optional mood tag
- Document what tomorrow-you needs
- Privacy controls (private, pod-visible, or specific member)

#### Help Request System

**6 Help Types**:
1. **Practical Help**: Help with specific task
2. **Emotional Comfort**: Listening + compassion
3. **Body Doubling**: Parallel work session
4. **Reminder Check-In**: Gentle accountability
5. **Company**: Social presence
6. **Reassurance**: Validation + encouragement

**Help Request Flow**:
1. User creates help request (1 HB, 2 PP for asking)
2. Request visible to all pod members
3. Any member can fulfill help
4. Fulfillment rewards:
   - **Helper**: 2 HeartBeams, 2 Pride Power, 15 XP
   - **Requester**: 1 HeartBeam, 1 Pride Power, 5 XP
   - **Pod**: 2 Energy Shards, 3 Pride Power

**Key Insight**: Both asking AND helping are rewarded. System encourages vulnerability and mutual support.

---

## Data Flow Patterns

### Critical Pattern: Functional State Updates

**⚠️ CRITICAL BUG PREVENTION**: The codebase uses `useKV` hook which has asynchronous behavior. To prevent data loss, all state updates MUST use functional form:

```typescript
// ❌ WRONG - Uses stale closure value
setTodos([...todos, newTodo])

// ✅ CORRECT - Gets current value
setTodos((currentTodos) => [...currentTodos, newTodo])
```

**Why This Matters**:
- KV storage is async
- State updates may be batched
- Closures capture stale values
- Using non-functional form WILL cause data loss

**Examples in Codebase**:
```typescript
// Adding task to list
setDailyTaskList(prev => prev ? {
  ...prev,
  tasks: [...prev.tasks, newTask]
} : null)

// Updating pod
setAllPods(prev => ({ ...prev, [inviteCode]: updatedPod }))

// Updating character
setCharacter(prev => prev ? { ...prev, xp: newXp } : null)
```

### KV Storage Keys
```typescript
'auth-session' // Current user session
'all-users' // Record<userId, { user, passwordHash }>
'all-pods' // Record<inviteCode, Pod>
`rpg-character-${userId}` // User's character
`user-pod-invite-${userId}` // User's current pod invite code
`daily-task-list-${userId}` // User's daily tasks
```

---

## UI/UX Design

### Theme & Aesthetics

**Color Palette** (Fantasy Dark Theme):
```css
--background: oklch(0.25 0.02 260) /* Deep purple-blue */
--foreground: oklch(0.88 0.04 75) /* Warm off-white */
--primary: oklch(0.35 0.15 25) /* Deep red-orange */
--secondary: oklch(0.45 0.12 145) /* Teal-green */
--accent: oklch(0.55 0.20 300) /* Vibrant magenta */
```

**Typography**:
- **Headings**: Cinzel (elegant serif for fantasy feel)
- **Body**: Crimson Pro (readable serif for prose)
- **UI**: Inter (clean sans-serif)
- **Numbers**: JetBrains Mono (tabular monospace for stats)

**Background Pattern** (`.fantasy-bg`):
```css
radial-gradient(circle at 20% 30%, purple glow)
+ radial-gradient(circle at 80% 70%, orange glow)
+ repeating-linear-gradient(subtle horizontal lines)
```

### Component Patterns

**Tabs Navigation**: 5 main sections
1. Tasks (ListChecks icon)
2. Yecwementwe̓cwi7e / Care & Rest (HandHeart icon)
3. Pod (Users icon)
4. re tséwe7 / Character (User icon)
5. stsq̓eletwecw / Combat (Sword icon)

**Tooltips**: Indigenous language labels have tooltips with English translations

**Task Display**:
- Circle icon indicates priority (color-coded)
- Checkbox for completion
- Category icon
- Gold reward badge
- "Completed by" label for pod tasks

---

## Edge Cases & Error Handling

### Character Creation
- ✅ Name required validation
- ✅ Race and class selection required
- ✅ Max name length: 20 characters

### Pod System
- ✅ Invite code must be exactly 6 characters
- ✅ Cannot join pod already a member of
- ✅ Approval requests tracked separately
- ✅ Only owner can approve members

### Authentication
- ✅ Username validation: 3-20 alphanumeric + underscore/dash
- ✅ Email validation: Basic regex
- ✅ Password validation: 6+ characters
- ✅ Duplicate username/email checking
- ✅ Session expiry checking

### Task System
- ✅ Empty state messaging
- ✅ Daily list auto-creation on date change
- ✅ Completion prevents re-completion (disabled button)
- ✅ Tasks show "completed by" name in pod view

### Combat
- ✅ Cannot attack on enemy turn
- ✅ Victory/defeat auto-resolve
- ✅ Flee has 50% failure → enemy attack
- ✅ Using potion when none available shows toast error
- ✅ Level up triggers mid-combat if XP threshold reached

### Care System
- ✅ Cannot fulfill own help requests
- ✅ Notes can be private or shared
- ✅ Rewards calculated based on visibility
- ❌ **MISSING**: Cannot edit/delete notes after creation
- ❌ **MISSING**: Cannot withdraw help requests

---

## Known Issues & Technical Debt

### Security
1. **Password Hashing**: Not cryptographically secure
2. **Client-Side Auth**: No server validation
3. **XSS Vulnerabilities**: No input sanitization
4. **Session Security**: Tokens stored in KV (accessible)

### State Management
1. **Prop Drilling**: Heavy prop passing through components
2. **No Optimistic Updates**: All updates are immediate
3. **No Undo/Redo**: Irreversible actions

### Data Persistence
1. **No Data Versioning**: Schema changes will break existing data
2. **No Migration System**: Updates require manual data cleanup
3. **No Backup/Export**: Users cannot export their data
4. **No Sync Conflict Resolution**: Multi-tab usage may cause issues

### Game Balance
1. **No Combat Difficulty Scaling**: Fixed formulas
2. **Gold Inflation**: No gold sinks (just accumulates)
3. **Equipment Progression**: Limited upgrade path
4. **Task Reward Balance**: Not tested for long-term play

### User Experience
1. **No Mobile Optimization**: Desktop-first design
2. **No Keyboard Shortcuts**: Mouse-only interaction
3. **No Tutorial/Onboarding**: Users must discover features
4. **No Analytics**: Cannot track user engagement patterns
5. **No Notifications**: Users miss pod activity

### Care System
1. **No Edit Functionality**: Cannot modify notes/requests after creation
2. **No History View**: Past care actions not easily viewable
3. **No Trends Tracking**: Cannot see care patterns over time
4. **Limited Visibility Controls**: Only 3 options

### Missing Features
1. **No Shop System**: Gold has limited use
2. **No Inventory Management**: Items just accumulate
3. **No Quest System**: Quest interface exists but not implemented
4. **No Party Combat**: Solo combat only
5. **No Achievements**: No milestone recognition system
6. **No Leaderboards**: No pod competition
7. **No Time Tracking**: Tasks don't track time spent

---

## Testing Gaps

### Critical Untested Areas
1. **Authentication Flow**: No tests for login/signup/logout
2. **Character Progression**: No tests for level up calculations
3. **Combat System**: No tests for damage calculations, turn order
4. **Task Completion**: No tests for reward distribution
5. **Pod Interactions**: No tests for invite/join/approve flows
6. **Care System**: No tests for reward calculations
7. **KV State Updates**: No tests for concurrent update handling

### Why Testing Matters
- Formula validation (XP, HP, damage calculations)
- Edge case coverage (negative values, boundary conditions)
- State consistency (concurrent updates, race conditions)
- Business logic correctness (rewards, level caps)

---

## Performance Considerations

### Current State
- **Bundle Size**: Not optimized, all components loaded upfront
- **Re-renders**: No memoization, re-renders on every state change
- **KV Operations**: Synchronous read/write in render cycle
- **Combat Animations**: Timeout-based, not optimized

### Potential Optimizations
1. **Code Splitting**: Lazy load combat/care components
2. **Memoization**: useMemo for expensive calculations (stats, combat damage)
3. **Virtual Lists**: For large task lists, enemy tables
4. **Debouncing**: For input fields in task creation
5. **KV Batching**: Batch multiple KV writes

---

## Extensibility Points

### Easy to Add
1. **New Enemy Types**: Add to ENEMY_TEMPLATES array
2. **New Items**: Add to loot tables
3. **New Task Categories**: Add to TaskCategory type
4. **New Care Action Types**: Add to CareActionType enum
5. **New Help Types**: Add to HelpType enum

### Moderate Effort
1. **Shop System**: Use existing Item types, add purchase logic
2. **Equipment Upgrades**: Add upgrade paths to items
3. **Party System**: Extend Pod to include party combat
4. **Achievement System**: Add achievement tracking to Character
5. **Analytics Dashboard**: Add stats aggregation

### Major Refactor Required
1. **Real Authentication**: Backend service, JWT tokens
2. **Real-Time Collaboration**: WebSocket for live pod updates
3. **Mobile App**: React Native port
4. **Offline Mode**: Service workers, sync queue
5. **Moderation Tools**: Report system, admin panel

---

## Cultural & Linguistic Elements

### Indigenous Language Integration
The app incorporates what appears to be Sḵwx̱wú7mesh (Squamish) language:
- `Yecwementwe̓cwi7e` - "Care & Rest" (tab name)
- `knucwetsút` - "My Daily Tasks"
- `Pod knucwetwécw` - "Pod Tasks"
- `xqe7twécw` - "Floating Tasks"
- `re tséwe7` - "Character" (tab name)
- `stsq̓eletwecw` - "Combat" (tab name)

### Cultural Significance
The Care system embodies Indigenous values:
- **Community Care**: Mutual support over individual achievement
- **Rest as Productivity**: Recognizing rest's value
- **Vulnerability as Strength**: Rewarding asking for help
- **Collective Resources**: Pod resources vs individual

**Note**: The linguistic accuracy should be verified with Squamish Nation language keepers. If this is meant for public use, proper consultation and permission is essential.

---

## Deployment Considerations

### Environment Requirements
- Node.js environment with npm
- Vite dev server (development)
- Static file hosting (production)
- No backend required (client-side only)

### Build Process
```bash
npm install
npm run dev # Development
npm run build # Production build
```

### Production Checklist
- [ ] Replace auth system with secure backend
- [ ] Add HTTPS/TLS
- [ ] Implement rate limiting
- [ ] Add input sanitization
- [ ] Set up error logging
- [ ] Add analytics
- [ ] Implement backup system
- [ ] Add data export feature
- [ ] Test multi-user pod interactions
- [ ] Verify Indigenous language usage with cultural authorities

---

## Conclusion

**Productivity Quest** is a thoughtful fusion of gamification, collaborative productivity, and compassionate care systems. The technical implementation is solid for a prototype but requires significant hardening for production use.

### Strengths
✅ Comprehensive RPG mechanics with proper progression
✅ Well-structured type system and data models
✅ Innovative care system promoting healthy work patterns
✅ Cultural integration honoring Indigenous values
✅ Clear separation of concerns in code architecture

### Weaknesses
❌ Client-side-only auth (security risk)
❌ No test coverage
❌ Limited error handling and edge case coverage
❌ No data migration or versioning strategy
❌ Performance not optimized for scale

### Recommended Next Steps
1. **Immediate**: Add comprehensive unit tests (see accompanying test suite)
2. **Short-term**: Implement proper authentication backend
3. **Medium-term**: Add real-time collaboration features
4. **Long-term**: Mobile app, analytics, moderation tools

### Use Cases
- **Best For**: Small friend groups, productivity teams, study groups
- **Not Suitable For**: Large organizations, public communities (without moderation)
- **Ideal Team Size**: 3-10 people per pod

---

## Appendix: Key Algorithms

### Experience Required for Level N
```
XP(n) = 100 × 1.5^(n-1)

Level 2: 100 XP
Level 3: 150 XP
Level 4: 225 XP
Level 5: 338 XP
Level 10: 1,934 XP
```

### Stat-Based Calculations
```
MaxHP = 50 + (CON × 6) + (VIT × 4) + (LVL × 12)
MaxMana = 30 + (INT × 4) + (WIS × 3) + (LVL × 6)
MaxStamina = 40 + (END × 5) + (CON × 2) + (LVL × 5)
Damage = (STR × 0.6) + WeaponDmg + (LVL × 0.7)
```

### Enemy Scaling
```
Suitable enemies = enemies where:
  enemy.level >= character.level - 1 AND
  enemy.level <= character.level + 3
```

### Care Reward Matrix
| Action | HeartBeams | Pride Power | Energy Shards | XP |
|--------|-----------|-------------|---------------|-----|
| Preserve Resources | 1(+1) | 2(+1) | 0(+1) | 5 |
| Choose Rest | 1(+1) | 2(+1) | 0(+1) | 5 |
| Ask for Help | 1(+1) | 2 | 0 | 5 |
| Ask for TLC | 1(+1) | 2 | 0 | 5 |
| Accept Help | 2 | 1 | 1 | 10 |
| Recovery Choice | 2(+1) | 3(+1) | 0 | 10 |

*Numbers in parentheses are bonuses for including notes or sharing with pod*

---

**Report Generated**: 2024
**Application Version**: Initial Implementation
**Total Lines of Code**: ~3,500 (excluding node_modules)
**Components**: 15 major components
**Utility Modules**: 7 modules
**Type Definitions**: 250+ type declarations
