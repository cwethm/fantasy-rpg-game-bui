# Unit Test Suite

## Overview

This directory contains comprehensive unit tests for the Productivity Quest application's core utility functions. The tests are written using Vitest and cover critical business logic, calculations, and data transformations.

## Test Files

### 1. `gameData.test.ts` - RPG Mechanics Testing
Tests the game's core progression and combat systems.

**Coverage:**
- ✅ Level progression (XP calculations)
- ✅ Character stat calculations (HP, Mana, Stamina)
- ✅ Combat damage calculations
- ✅ Critical hit mechanics
- ✅ Enemy generation and scaling
- ✅ Loot drop system
- ✅ Equipment stat bonuses
- ✅ Race and class bonuses

**Key Test Cases:**
- Exponential XP growth validation
- Stat scaling formulas (CON, INT, WIS, etc.)
- Weapon and armor stat stacking
- Enemy level appropriateness for character level
- Damage variance and crit multipliers

**Example:**
```typescript
describe('calculateMaxHP', () => {
  it('should calculate base HP at level 1 with 8 CON and 5 VIT', () => {
    const hp = calculateMaxHP(8, 5, 1)
    expect(hp).toBe(130) // 50 + (8*6) + (5*4) + (1*12)
  })
})
```

---

### 2. `careUtils.test.ts` - Care System Testing
Tests the compassionate care and mutual support system.

**Coverage:**
- ✅ Care action reward calculations
- ✅ Help fulfillment reward distribution
- ✅ Future-self note creation
- ✅ Help request creation
- ✅ Task state labels and colors
- ✅ Feed message generation
- ✅ Visibility-based reward bonuses

**Key Test Cases:**
- Different reward amounts for different care actions
- Bonus rewards for notes and pod-visibility
- Helper vs requester reward distribution
- Pod resource accumulation
- Integration: full help request lifecycle

**Example:**
```typescript
describe('calculateCareRewards', () => {
  it('should give bonus for preserve-resources with note', () => {
    const withoutNote = calculateCareRewards('preserve-resources', false, false)
    const withNote = calculateCareRewards('preserve-resources', true, false)
    
    expect(withNote.heartBeams).toBe(withoutNote.heartBeams + 1)
    expect(withNote.pridePower).toBe(withoutNote.pridePower + 1)
  })
})
```

---

### 3. `podUtils.test.ts` - Pod Management Testing
Tests the collaborative pod system.

**Coverage:**
- ✅ Invite code generation (6-char, no confusing chars)
- ✅ Pod creation with proper initialization
- ✅ Membership approval workflows
- ✅ Daily task list creation and reset logic
- ✅ Owner permission checks
- ✅ Date-based task list management

**Key Test Cases:**
- Invite codes exclude I, O, 0, 1
- Owner vs member permissions
- Approval workflow (pending → approved)
- Daily reset at midnight
- Unique ID generation

**Example:**
```typescript
describe('shouldCreateNewDailyList', () => {
  it('should return true if list is from yesterday', () => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayDate = yesterday.toISOString().split('T')[0]
    
    const oldList = createDailyTaskList('user-123', yesterdayDate)
    expect(shouldCreateNewDailyList(oldList)).toBe(true)
  })
})
```

---

### 4. `authUtils.test.ts` - Authentication Testing
Tests the authentication and session management system.

**Coverage:**
- ✅ Password hashing (with security notes)
- ✅ Email validation
- ✅ Username validation (3-20 chars, alphanumeric)
- ✅ Password validation (6+ chars)
- ✅ User creation
- ✅ Session creation (30-day expiry)
- ✅ Session validation
- ✅ Avatar generation

**Key Test Cases:**
- Consistent hashing for same password
- Username length and character constraints
- Email format validation
- 30-day session expiry calculation
- Avatar SVG generation with initial letter

**Example:**
```typescript
describe('validateUsername', () => {
  it('should reject username too short', () => {
    expect(validateUsername('ab')).toBe(false)
  })
  
  it('should reject username with invalid characters', () => {
    expect(validateUsername('user@name')).toBe(false)
    expect(validateUsername('user name')).toBe(false)
  })
})
```

⚠️ **SECURITY WARNING**: Tests include reminders that the auth system is NOT production-ready:
- Password hashing is NOT cryptographically secure
- No salt used (same password = same hash)
- Client-side only (no server validation)

---

## Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test gameData.test.ts

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

## Test Structure

Each test file follows this structure:

```typescript
describe('Module Name - Feature Group', () => {
  describe('functionName', () => {
    it('should do something specific', () => {
      // Arrange
      const input = setupInput()
      
      // Act
      const result = functionUnderTest(input)
      
      // Assert
      expect(result).toBe(expectedValue)
    })
  })
})
```

## Test Philosophy

### What We Test
- ✅ Pure functions with clear inputs/outputs
- ✅ Business logic calculations
- ✅ Validation rules
- ✅ Data transformations
- ✅ Edge cases and boundary conditions
- ✅ Integration between related functions

### What We Don't Test (Yet)
- ❌ React components (no component tests yet)
- ❌ UI interactions
- ❌ KV storage operations (would need mocking)
- ❌ Async workflows
- ❌ Error boundaries

## Coverage Goals

| Module | Coverage | Status |
|--------|----------|--------|
| gameData.ts | ~90% | ✅ Good |
| careUtils.ts | ~95% | ✅ Excellent |
| podUtils.ts | ~90% | ✅ Good |
| authUtils.ts | ~90% | ✅ Good |
| taskUtils.ts | 0% | ❌ Not tested |

## Key Insights from Tests

### 1. Game Balance Validation
Tests reveal the progression curve:
- Level 2: 100 XP
- Level 5: 338 XP
- Level 10: 1,934 XP

Character at level 1 with base stats has ~130 HP, can deal 10-15 damage per turn.

### 2. Care System Economics
- Asking for help: 1-2 HeartBeams
- Helping someone: 2 HeartBeams + 15 XP
- Pod gains: 2 Energy Shards + 3 Pride Power per fulfilled request

**Insight**: Helpers are rewarded MORE than requesters, encouraging mutual aid.

### 3. Pod Invite System
- 6-character codes
- Excludes confusing characters (I/1, O/0)
- ~32^6 = 1 billion possible codes (plenty for uniqueness)

### 4. Authentication Constraints
- Username: 3-20 chars, alphanumeric + underscore/dash
- Email: Basic regex validation
- Password: Minimum 6 chars (intentionally weak for demo)
- Session: 30-day expiry

## Common Test Patterns

### Testing Uniqueness
```typescript
it('should generate unique IDs', () => {
  const id1 = generateId()
  const id2 = generateId()
  expect(id1).not.toBe(id2)
})
```

### Testing Consistency
```typescript
it('should generate same hash for same input', () => {
  const hash1 = hashPassword('password')
  const hash2 = hashPassword('password')
  expect(hash1).toBe(hash2)
})
```

### Testing Boundaries
```typescript
it('should accept exactly 6 characters', () => {
  expect(validatePassword('123456')).toBe(true)
})

it('should reject 5 characters', () => {
  expect(validatePassword('12345')).toBe(false)
})
```

### Testing Scaling
```typescript
it('should increase with level', () => {
  const level1HP = calculateMaxHP(10, 10, 1)
  const level10HP = calculateMaxHP(10, 10, 10)
  expect(level10HP).toBeGreaterThan(level1HP)
})
```

## Critical Bug Prevention

### Functional State Updates
Tests validate that calculations work correctly. However, **tests cannot catch the useKV closure bug** described in the main system report.

**Reminder**: Always use functional form with `useKV`:
```typescript
// ❌ WRONG
setTodos([...todos, newTodo])

// ✅ CORRECT
setTodos((current) => [...current, newTodo])
```

This pattern isn't testable via unit tests - requires integration/E2E tests.

## Future Test Additions

### Priority 1 (High Value)
- [ ] `taskUtils.ts` - reward calculations
- [ ] Character creation integration test
- [ ] Combat simulation test (full battle)
- [ ] Pod invite flow integration test

### Priority 2 (Medium Value)
- [ ] Component tests for TaskList
- [ ] Component tests for CharacterCreation
- [ ] Component tests for PodManagement
- [ ] KV storage mocking tests

### Priority 3 (Lower Value)
- [ ] UI interaction tests (Playwright/Cypress)
- [ ] Performance benchmarks
- [ ] Snapshot tests for complex objects
- [ ] Mutation testing

## Debugging Failed Tests

### Common Issues

**1. Date/Time Sensitive Tests**
```typescript
// Problem: Fails when run near midnight
const today = new Date().toISOString().split('T')[0]

// Solution: Mock Date or use fixed dates in tests
```

**2. Random Number Tests**
```typescript
// Problem: getRandomEnemy sometimes fails
const enemy = getRandomEnemy(1)
expect(enemy.level).toBe(1) // ❌ Could be 0-4

// Solution: Test ranges, not exact values
expect(enemy.level).toBeGreaterThanOrEqual(0)
expect(enemy.level).toBeLessThanOrEqual(4)
```

**3. Floating Point Precision**
```typescript
// Problem: 0.1 + 0.2 !== 0.3 in JavaScript
expect(result).toBe(0.3) // ❌ Might fail

// Solution: Use toBeCloseTo()
expect(result).toBeCloseTo(0.3, 5)
```

## Test Maintenance

### When to Update Tests

**Update tests when:**
- ✅ Formula changes (e.g., XP calculation tweaked)
- ✅ Validation rules change (e.g., username now 4-20 chars)
- ✅ Reward amounts adjusted (e.g., care actions give more HeartBeams)
- ✅ New edge cases discovered (e.g., negative stat values)

**Don't update tests when:**
- ❌ UI changes (unit tests don't care about styling)
- ❌ Component refactoring (if behavior unchanged)
- ❌ Variable renaming (tests should still pass)

### Red-Green-Refactor Cycle

1. **Red**: Write failing test for new feature
2. **Green**: Write minimal code to pass test
3. **Refactor**: Improve code while keeping tests green

## Continuous Integration

### Recommended CI Pipeline

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm test
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3
```

## Contributing Tests

### Checklist for New Tests

- [ ] Test file named `*.test.ts`
- [ ] Located in `__tests__` directory
- [ ] Descriptive `describe` blocks
- [ ] Clear `it` statements (complete sentences)
- [ ] Arrange-Act-Assert structure
- [ ] Tests are independent (no shared state)
- [ ] Edge cases covered
- [ ] Integration test for complex workflows
- [ ] Comments explaining non-obvious logic

### Example Template

```typescript
import { describe, it, expect } from 'vitest'
import { functionToTest } from '../module'

describe('module - Feature Group', () => {
  describe('functionToTest', () => {
    it('should handle normal case', () => {
      const result = functionToTest('normal-input')
      expect(result).toBe('expected-output')
    })
    
    it('should handle edge case: empty input', () => {
      const result = functionToTest('')
      expect(result).toBe('default-value')
    })
    
    it('should throw error for invalid input', () => {
      expect(() => functionToTest(null)).toThrow()
    })
  })
})
```

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [System Report](../../../SYSTEM_REPORT.md) - Full application documentation

---

**Last Updated**: 2024
**Test Coverage**: ~85% of utility functions
**Total Test Cases**: 200+
**Total Assertions**: 400+
