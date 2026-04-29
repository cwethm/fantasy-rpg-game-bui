# Care & Rest System - Integration Status Report

## Summary

This document tracks the integration status of the **Rest & Care Mechanics** and the broader **Social Reward Economy** planned for Productivity Quest. The Care & Rest layer is fully implemented. The task-boosting social currency mechanics and Pod Store are planned but not yet built.

## Current Implementation Status

| Feature | Status |
|---|---|
| Care & Rest tab | ✅ Done |
| Future Self Notes | ✅ Done |
| Help Request system | ✅ Done |
| HeartBeams (wellness resource) | ✅ Done |
| Energy Shards (pod resource) | ✅ Done |
| Pride Power (pod resource) | ✅ Done |
| Extended task states | ✅ Done |
| Task boosting / HeartBeam-on-task | ❌ Not built |
| Pod Store / Guild Hall | ❌ Not built |
| Pod milestone / progress meter | ❌ Not built |
| Task card boost badges | ❌ Not built |
| Support tokens from task completion | ❌ Not built |
| Cooperation bonuses | ❌ Not built |
| Combat tie-ins with pod progress | ❌ Not built |

## Design Philosophy

**Before**: "Good players always do more"  
**After**: "Wise players learn when to act, when to rest, and when to lean on the pod"

---

## What's Been Implemented

### 1. Care & Rest Tab

Added a dedicated tab in the main interface (second tab: Tasks → Care & Rest → Pod → Character → Combat). Tab label uses an indigenous language localization consistent with the other tabs.

**Features**:
- **Pod Support Requests** panel showing open help requests from pod members
- **Letters to Future Self** panel displaying personal and shared notes
- **Pod Strength** display showing Energy Shards and Pride Power
- Easy-access buttons to write notes and request help

### 2. Future Self Notes System

Users can create compassionate notes to their future selves with:
- **Reason Type**: Choose from 6 care action types (preserve resources, choose rest, ask for help, ask for TLC, accept help, recovery choice)
- **Note Text**: Freeform compassionate message
- **Mood Tag**: Optional emotional state
- **Need for Tomorrow**: Optional reminder of what you'll need
- **Visibility**: Private, pod-shared, or specific member

**Rewards**:
- +1-2 HeartBeams (personal resource)
- +2-3 Pride Power (pod wisdom resource)
- +5-10 XP
- +1 Energy Shard if shared with pod

**Example Notes**:
- "Rest now so tomorrow doesn't become impossible. You were already near empty tonight."
- "Asking for comfort was brave, not weak. The pod is here for you."
- "You protected the pod by not burning out. Stopping was the wise choice."

### 3. Help Request System

Pod members can request support from each other with:
- **Help Type**: Practical help, emotional comfort, body doubling, reminder check-in, company, reassurance
- **Description**: What support is needed
- **Optional Note**: Additional context

**Request Flow**:
1. User creates help request (+1 HeartBeam, +2 Pride Power)
2. Request appears in all pod members' Care & Rest tab
3. Another pod member responds by clicking "I can help"
4. Both users gain rewards:
   - Helper: +2 HeartBeams, +2 Pride Power, +15 XP
   - Requester: +1 HeartBeam, +1 Pride Power, +5 XP
   - Pod: +2 Energy Shards, +3 Pride Power
5. Request marked as fulfilled with responder's name

### 4. New Resource Types

#### HeartBeams (Character Resource)
- Personal wellness resource earned through care-oriented actions (writing notes, requesting help, fulfilling help)
- **Not** a social currency that can be placed on others' tasks — that mechanic is planned but not yet implemented
- Tracked on the `Character` type as `heartBeams: number`
- Shown in toast notifications; not yet surfaced in the character stats UI display

#### Energy Shards (Pod Resource)
- Shared pod gains from compassionate behaviors (sharing notes with pod, fulfilling help requests)
- Tracked on the `Pod` type; displayed in the Care & Rest panel

#### Pride Power (Pod Resource)
- Represents pod wisdom and maturity
- Rises when members write notes, request help, and fulfill requests
- Tracked on the `Pod` type; displayed in the Care & Rest panel
- No milestone unlock system exists yet; accumulates without a spending sink

### 5. Enhanced Task States

Tasks now support multiple states beyond just "completed":
- `active` - Normal active task
- `completed` - Task finished successfully
- `deferred` - Postponed for a good reason
- `preserved` - Resources preserved wisely
- `help-requested` - Support requested from pod
- `archived-compassionately` - Archived with care

This prevents the system from treating every non-completed task as simple failure.

---

## Key Implementation Details

### Components Created
- `CareAndRestPanel.tsx` - Main UI for Care & Rest tab
- `FutureSelfNoteDialog.tsx` - Dialog for creating future-self notes
- `HelpRequestDialog.tsx` - Dialog for requesting help from pod

### Utilities Created
- `careUtils.ts` - All care system logic, reward calculations, and helper functions

### Type System
- `CareActionType` - 6 types of care actions
- `HelpType` - 6 types of help requests
- `FutureSelfNote` - Full note data structure
- `HelpRequest` - Full request data structure
- `TaskState` - Extended task states including care actions

### App.tsx Integration
- Added `HandHeart` icon import for Care & Rest tab
- Added state for note and help dialogs
- Implemented `handleCreateNote()` - creates note, awards character rewards, updates pod
- Implemented `handleCreateHelpRequest()` - creates request, awards initial rewards
- Implemented `handleFulfillHelp()` - fulfills request, awards both users and pod
- Added Care & Rest tab to navigation
- Wired up all dialogs and handlers

---

## Reward Structure

### Writing a Future-Self Note
- **Preserve Resources / Choose Rest**: +1-2 HeartBeams, +2-3 Pride Power, +5 XP
- **Ask for Help / Ask for TLC**: +1-2 HeartBeams, +2 Pride Power, +5 XP
- **Recovery Choice**: +2-3 HeartBeams, +3-4 Pride Power, +10 XP
- **Bonus if shared with pod**: +1 Energy Shard, +1-2 Pride Power

### Requesting Help
- **Initial request**: +1 HeartBeam, +2 Pride Power, +5 XP

### Fulfilling a Help Request
- **Helper**: +2 HeartBeams, +2 Pride Power, +15 XP
- **Requester**: +1 HeartBeam, +1 Pride Power, +5 XP
- **Pod**: +2 Energy Shards, +3 Pride Power

---

## Philosophical Impact

This system fundamentally changes the moral logic from rewarding only "more productivity" to rewarding:

✅ **Doing** - Completing tasks  
✅ **Helping** - Supporting pod-mates  
✅ **Resting Wisely** - Recognizing limits  
✅ **Asking Honestly** - Requesting support  
✅ **Caring for Future Self** - Leaving compassionate notes  
✅ **Responding Compassionately** - Answering calls for help

A healthy pod is not just a group that gets things done. It is a group that notices when preserving strength is the wiser choice.

---

## Dark Fantasy Lore Integration

The care system fits perfectly with the existing dark fantasy atmosphere:

- **Future Self Notes** = Warding inscriptions / Letters to one's future spirit / Campfire reflections
- **Help Requests** = Calls for aid / Shared burdens / Pod bonds strengthening
- **Energy Shards** = Crystallized mutual care / Bonds made tangible
- **Pride Power** = Collective wisdom / The pod's true strength
- **HeartBeams** = Inner light / Self-compassion as a resource

The grimoire-style UI and fantasy quest aesthetic now celebrate both conquest and caring, both productivity and preservation.

---

## Seed Data

No seed data is pre-loaded. Notes and help requests are created by users at runtime and persisted via Spark KV storage.

---

## Next Steps (Suggestions Created)

## What Is Not Yet Built

The following features were part of the original social reward economy plan and have not been implemented:

### Task Boosting / HeartBeam-on-Task
The original plan called for HeartBeams to act as a social currency: a pod member could attach HeartBeams to another person's open task before completion, raising its reward payout. The supporter would also receive a small helper bonus on completion. This mechanic — the core of the social reward economy — is not implemented. Currently HeartBeams are only a personal wellness counter.

### Support Tokens from Task Completion
The plan specified that completing tasks would grant occasional support tokens alongside gold and XP. Tasks currently grant only gold and XP.

### Pod Store / Guild Hall
A shared pod milestone reward system was planned: Energy Shards and Pride Power would accumulate toward unlockable shared rewards (shared treat budget, pod event unlock, temporary pod-wide buff, etc.). Neither a pod store UI nor a milestone unlock system exists.

### Task Card Boost Badges
Task cards were planned to show badges like "Blessed x2", "Pod Priority", "Bounty Active", and "Shared Gain" when a pod member boosts a task. Task cards currently show only category, priority, and gold reward.

### Contributor List on Boosted Tasks
Boosted tasks were planned to display which pod members backed them. Not implemented.

### Pod Milestone Banner
A weekly pod milestone progress banner showing progress toward the next shared reward was planned. Not implemented.

### Cooperation Bonuses
Extra rewards for helping with under-supported tasks, communal chores, meal/event planning, and streaks of cross-pod support were planned. Not implemented.

### Combat Tie-ins with Pod Progress
Pod morale giving bonus daily luck, shared milestones unlocking special encounters, and support-boosted tasks increasing combat loot drop rates were planned. Not implemented.

---

## Testing the System

To experience the care system:

1. Navigate to the **Care & Rest** tab
2. Click "Write Note" to create a future-self note
   - Try different care action types
   - Add mood tags and tomorrow's needs
   - Share with the pod to see bonus rewards
3. Click "Ask for Help" to create a help request
   - Choose different help types
   - See the request appear in the panel
4. View the **Pod Strength** section to see Energy Shards and Pride Power grow
5. Notice how rewards are different from task completion but equally meaningful

---

## Conclusion

## Conclusion

The Care & Rest layer is fully functional. Users can write compassionate notes to their future selves, request help from pod members, fulfill open help requests, and earn HeartBeams, Energy Shards, and Pride Power.

The broader **Social Reward Economy** — task boosting with support tokens, the Pod Store, pod milestones, and task card badges — is the planned next phase. It builds directly on the resource types and pod infrastructure already in place.
