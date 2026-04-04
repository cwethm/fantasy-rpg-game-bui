# Rest & Care Mechanics - Implementation Summary

## Overview

I've successfully implemented a comprehensive **Rest & Care Mechanics** system that fundamentally improves the game's philosophy. The system now rewards not only productivity and effort, but also **wise rest, self-compassion, asking for help, and mutual care**.

## New Design Philosophy

**Before**: "Good players always do more"
**After**: "Wise players learn when to act, when to rest, and when to lean on the pod"

## What's Been Implemented

### 1. New Resource Types

#### HeartBeams (Character Resource)
- Earned through care-oriented actions
- Rewards asking for help, giving help, and self-compassion
- Added to Character type (`heartBeams: number`)

#### Energy Shards (Pod Resource)
- Shared pod gains from compassionate behaviors
- Increases when pod members support each other
- Strengthens the entire pod

#### Pride Power (Pod Resource)
- Represents pod wisdom and maturity
- Rises when members recognize limits wisely
- Shows collective sustainability

### 2. New Task States

Tasks are no longer just "completed" or "incomplete". They now support:

- `active` - Normal active task
- `completed` - Task finished successfully
- `deferred` - Postponed for a good reason
- `preserved` - Resources preserved wisely
- `help-requested` - Support requested from pod
- `archived-compassionately` - Archived with care

### 3. Care Action Types

Six distinct care actions:

1. **Preserve Resources** - Protect future capacity
2. **Choose Rest Wisely** - Rest is wiser than pushing through
3. **Ask for Help** - Reach out for practical/emotional support
4. **Ask for TLC** - Express need for tenderness and compassion
5. **Accept Help** - Receive support gracefully
6. **Recovery Choice** - Prioritize healing over output

### 4. Future Self Notes

A powerful feature for leaving compassionate messages to your future self:

**Fields:**
- Note text (the actual message)
- Reason type (which care action)
- Mood tag (optional emotional state)
- Need for tomorrow (optional forward planning)
- Visibility (private / shared with pod / specific member)

**Rewards:**
- +1-2 HeartBeams
- +1-3 Pride Power
- Additional rewards if note is meaningful/shared

**Example notes:**
- "Rest now so tomorrow doesn't become impossible."
- "You were already near empty. Stopping was wise."
- "Asking for comfort was brave, not weak."
- "You protected the pod by not burning out."

### 5. Help Request System

Pod members can request specific types of help:

**Help Types:**
- Practical help
- Emotional comfort
- Body doubling
- Reminder check-in
- Company
- Reassurance

**Process:**
1. Member creates help request
2. Request visible to all pod members
3. Another member can fulfill the request
4. Both parties earn rewards

**Rewards:**
- Requester: +1 HeartBeam initially, +1 more when fulfilled
- Helper: +2 HeartBeams, +2 Pride Power
- Pod: +2 Energy Shards, +3 Pride Power

### 6. New Components Created

#### `FutureSelfNoteDialog.tsx`
Beautiful dialog for creating notes to future self with:
- Care action selection
- Rich text input
- Mood and needs tracking
- Visibility controls

#### `HelpRequestDialog.tsx`
Dialog for requesting help from pod:
- Help type selection
- Description and notes
- Automatic reward calculation

#### `CareAndRestPanel.tsx`
Dashboard showing:
- Open help requests
- Future self notes
- Pod Energy Shards & Pride Power stats

### 7. Utility Functions (`careUtils.ts`)

Comprehensive helpers:
- `calculateCareRewards()` - Smart reward calculation
- `calculateHelpFulfillmentRewards()` - Rewards for helping
- `createFutureSelfNote()` - Note creation with rewards
- `createHelpRequest()` - Request creation
- `getTaskStateLabel()` - Human-readable state names
- `getFeedMessage()` - Activity feed messages

### 8. Type System Updates

All new types properly integrated:
- `CareActionType`
- `HelpType`
- `TaskState`
- `FutureSelfNote`
- `HelpRequest`
- Updated `Character`, `Pod`, `Task` types

## Reward Economics

### Preserve Resources / Choose Rest
- +1 HeartBeam
- +2 Pride Power
- +5 XP
- +1 additional HeartBeam if note included
- +1 Energy Shard if pod-supported

### Ask for Help / TLC
- +1 HeartBeam initially
- +2 Pride Power
- +5 XP
- Additional rewards when help fulfilled

### Help Fulfillment
**Helper:**
- +2 HeartBeams
- +2 Pride Power
- +15 XP

**Requester:**
- +1 HeartBeam
- +1 Pride Power
- +5 XP

**Pod:**
- +2 Energy Shards
- +3 Pride Power

### Recovery Choice
- +2 HeartBeams
- +3 Pride Power
- +10 XP
- Additional rewards if note included

## Integration Points

To complete the integration, the main `App.tsx` needs to:

1. Add new tab for "Rest & Care"
2. Import and use the new dialogs
3. Handle creating future self notes
4. Handle creating help requests
5. Handle fulfilling help requests
6. Award HeartBeams to character
7. Update pod Energy Shards and Pride Power
8. Show care actions in activity feed

## UI/UX Philosophy

The design maintains the dark fantasy aesthetic while adding warmth:
- **Future Self Notes**: Scroll icon, accent color (purple)
- **Help Requests**: HandHeart icon, primary color (burgundy)
- **Care Resources**: Sparkle effects, gentle animations
- **Language**: Compassionate, never punitive

## Benefits

This system prevents the game from:
- Reward over exertion
- Encouraging compulsive productivity
- Ignoring real limits
- Treating "not doing" as failure

Instead, it encourages:
- Wise discernment
- Sustainable effort
- Pod interdependence
- Self-compassion
- Future-oriented thinking

## Next Steps for Full Integration

The core mechanics are built. To complete:

1. Update `App.tsx` to include Rest & Care tab
2. Wire up state management for notes and requests
3. Add activity feed entries for care actions
4. Display HeartBeams in character stats
5. Show Energy Shards and Pride Power in pod view
6. Add care action buttons to task cards
7. Test reward calculations
8. Add toast notifications for care rewards

## Files Created/Modified

**New Files:**
- `src/lib/careUtils.ts` - Care mechanics utilities
- `src/components/care/FutureSelfNoteDialog.tsx` - Note creation dialog
- `src/components/care/HelpRequestDialog.tsx` - Help request dialog
- `src/components/care/CareAndRestPanel.tsx` - Care dashboard

**Modified Files:**
- `src/lib/types.ts` - Added all new types
- `src/lib/podUtils.ts` - Updated pod creation
- `src/components/game/CharacterCreation.tsx` - Added heartBeams
- `src/components/tasks/TaskList.tsx` - Added task state

## Philosophy in Action

"Chose recovery instead of depletion" is now a meaningful game action.

"Asked the pod for support" earns rewards.

"Protected tomorrow's energy" is celebrated.

This transforms Productivity Quest from a pure output tracker into a holistic well-being and sustainability game.
