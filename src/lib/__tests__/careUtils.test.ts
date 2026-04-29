import { describe, it, expect } from 'vitest'
import {
  calculateCareRewards,
  calculateHelpFulfillmentRewards,
  createFutureSelfNote,
  createHelpRequest,
  getTaskStateLabel,
  getTaskStateColor,
  getFeedMessage,
  getHelpFulfillmentMessage,
  careActionLabels,
  helpTypeLabels
} from '../careUtils'
import type { CareActionType, HelpType } from '../types'

describe('careUtils - Reward Calculations', () => {
  describe('calculateCareRewards', () => {
    it('should calculate rewards for preserve-resources without note', () => {
      const rewards = calculateCareRewards('preserve-resources', false, false)
      expect(rewards.heartBeams).toBe(1)
      expect(rewards.pridePower).toBe(2)
      expect(rewards.energyShards).toBe(0)
      expect(rewards.xp).toBe(5)
    })

    it('should give bonus for preserve-resources with note', () => {
      const withoutNote = calculateCareRewards('preserve-resources', false, false)
      const withNote = calculateCareRewards('preserve-resources', true, false)
      
      expect(withNote.heartBeams).toBe(withoutNote.heartBeams + 1)
      expect(withNote.pridePower).toBe(withoutNote.pridePower + 1)
    })

    it('should give bonus for preserve-resources when pod supported', () => {
      const notPod = calculateCareRewards('preserve-resources', false, false)
      const isPod = calculateCareRewards('preserve-resources', false, true)
      
      expect(isPod.energyShards).toBe(1)
      expect(isPod.pridePower).toBe(notPod.pridePower + 2)
    })

    it('should calculate rewards for choose-rest', () => {
      const rewards = calculateCareRewards('choose-rest', false, false)
      expect(rewards.heartBeams).toBe(1)
      expect(rewards.pridePower).toBe(2)
      expect(rewards.xp).toBe(5)
    })

    it('should calculate rewards for ask-for-help', () => {
      const rewards = calculateCareRewards('ask-for-help', false, false)
      expect(rewards.heartBeams).toBe(1)
      expect(rewards.pridePower).toBe(2)
      expect(rewards.xp).toBe(5)
    })

    it('should give bonus for ask-for-help with note', () => {
      const withoutNote = calculateCareRewards('ask-for-help', false, false)
      const withNote = calculateCareRewards('ask-for-help', true, false)
      
      expect(withNote.heartBeams).toBe(withoutNote.heartBeams + 1)
    })

    it('should calculate rewards for accept-help', () => {
      const rewards = calculateCareRewards('accept-help', false, false)
      expect(rewards.heartBeams).toBe(2)
      expect(rewards.pridePower).toBe(1)
      expect(rewards.energyShards).toBe(1)
      expect(rewards.xp).toBe(10)
    })

    it('should calculate rewards for recovery-choice', () => {
      const rewards = calculateCareRewards('recovery-choice', false, false)
      expect(rewards.heartBeams).toBe(2)
      expect(rewards.pridePower).toBe(3)
      expect(rewards.xp).toBe(10)
    })

    it('should give bonus for recovery-choice with note', () => {
      const withoutNote = calculateCareRewards('recovery-choice', false, false)
      const withNote = calculateCareRewards('recovery-choice', true, false)
      
      expect(withNote.heartBeams).toBe(withoutNote.heartBeams + 1)
      expect(withNote.pridePower).toBe(withoutNote.pridePower + 1)
    })

    it('recovery-choice should give more rewards than basic actions', () => {
      const preserveRewards = calculateCareRewards('preserve-resources', false, false)
      const recoveryRewards = calculateCareRewards('recovery-choice', false, false)
      
      expect(recoveryRewards.heartBeams).toBeGreaterThan(preserveRewards.heartBeams)
      expect(recoveryRewards.pridePower).toBeGreaterThan(preserveRewards.pridePower)
      expect(recoveryRewards.xp).toBeGreaterThan(preserveRewards.xp)
    })
  })

  describe('calculateHelpFulfillmentRewards', () => {
    it('should return rewards for all parties', () => {
      const rewards = calculateHelpFulfillmentRewards()
      
      expect(rewards.helper).toBeDefined()
      expect(rewards.requester).toBeDefined()
      expect(rewards.pod).toBeDefined()
    })

    it('should reward helper generously', () => {
      const rewards = calculateHelpFulfillmentRewards()
      
      expect(rewards.helper.heartBeams).toBe(2)
      expect(rewards.helper.pridePower).toBe(2)
      expect(rewards.helper.xp).toBe(15)
    })

    it('should reward requester for accepting help', () => {
      const rewards = calculateHelpFulfillmentRewards()
      
      expect(rewards.requester.heartBeams).toBe(1)
      expect(rewards.requester.pridePower).toBe(1)
      expect(rewards.requester.xp).toBe(5)
    })

    it('should boost pod resources', () => {
      const rewards = calculateHelpFulfillmentRewards()
      
      expect(rewards.pod.energyShards).toBe(2)
      expect(rewards.pod.pridePower).toBe(3)
    })

    it('helper should receive more rewards than requester', () => {
      const rewards = calculateHelpFulfillmentRewards()
      
      expect(rewards.helper.heartBeams).toBeGreaterThan(rewards.requester.heartBeams)
      expect(rewards.helper.xp).toBeGreaterThan(rewards.requester.xp)
    })
  })
})

describe('careUtils - Factory Functions', () => {
  describe('createFutureSelfNote', () => {
    it('should create note with all required fields', () => {
      const note = createFutureSelfNote(
        'user-123',
        'TestUser',
        'Feeling overwhelmed',
        'preserve-resources'
      )
      
      expect(note.id).toBeDefined()
      expect(note.userId).toBe('user-123')
      expect(note.userName).toBe('TestUser')
      expect(note.noteText).toBe('Feeling overwhelmed')
      expect(note.reasonType).toBe('preserve-resources')
      expect(note.createdAt).toBeDefined()
    })

    it('should include optional fields when provided', () => {
      const note = createFutureSelfNote(
        'user-123',
        'TestUser',
        'Need rest',
        'choose-rest',
        'task-456',
        'exhausted',
        'More energy tomorrow',
        'pod',
        'user-789'
      )
      
      expect(note.taskId).toBe('task-456')
      expect(note.moodTag).toBe('exhausted')
      expect(note.needForTomorrow).toBe('More energy tomorrow')
      expect(note.visibility).toBe('pod')
      expect(note.sharedWithUserId).toBe('user-789')
    })

    it('should calculate rewards based on action type', () => {
      const preserveNote = createFutureSelfNote(
        'user-123',
        'TestUser',
        'Test',
        'preserve-resources'
      )
      
      const recoveryNote = createFutureSelfNote(
        'user-123',
        'TestUser',
        'Test',
        'recovery-choice'
      )
      
      expect(recoveryNote.heartBeamReward).toBeGreaterThan(preserveNote.heartBeamReward)
      expect(recoveryNote.pridePowerReward).toBeGreaterThan(preserveNote.pridePowerReward)
    })

    it('should give bonus rewards for notes with visibility=pod', () => {
      const privateNote = createFutureSelfNote(
        'user-123',
        'TestUser',
        'Test',
        'preserve-resources',
        undefined,
        undefined,
        undefined,
        'private'
      )
      
      const podNote = createFutureSelfNote(
        'user-123',
        'TestUser',
        'Test',
        'preserve-resources',
        undefined,
        undefined,
        undefined,
        'pod'
      )
      
      expect(podNote.pridePowerReward).toBeGreaterThan(privateNote.pridePowerReward)
    })

    it('should generate unique IDs', () => {
      const note1 = createFutureSelfNote('user-123', 'Test', 'Note 1', 'preserve-resources')
      const note2 = createFutureSelfNote('user-123', 'Test', 'Note 2', 'preserve-resources')
      
      expect(note1.id).not.toBe(note2.id)
    })

    it('should default to private visibility', () => {
      const note = createFutureSelfNote(
        'user-123',
        'TestUser',
        'Test',
        'preserve-resources'
      )
      
      expect(note.visibility).toBe('private')
    })
  })

  describe('createHelpRequest', () => {
    it('should create help request with required fields', () => {
      const request = createHelpRequest(
        'user-123',
        'TestUser',
        'emotional-comfort',
        'Feeling stressed about deadline'
      )
      
      expect(request.id).toBeDefined()
      expect(request.userId).toBe('user-123')
      expect(request.userName).toBe('TestUser')
      expect(request.requestType).toBe('emotional-comfort')
      expect(request.description).toBe('Feeling stressed about deadline')
      expect(request.status).toBe('open')
      expect(request.createdAt).toBeDefined()
    })

    it('should include optional fields when provided', () => {
      const request = createHelpRequest(
        'user-123',
        'TestUser',
        'practical-help',
        'Need help with task',
        'avatar-url',
        'task-456',
        'This is urgent'
      )
      
      expect(request.userAvatar).toBe('avatar-url')
      expect(request.taskId).toBe('task-456')
      expect(request.note).toBe('This is urgent')
    })

    it('should generate unique IDs', () => {
      const request1 = createHelpRequest('user-123', 'Test', 'company', 'Req 1')
      const request2 = createHelpRequest('user-123', 'Test', 'company', 'Req 2')
      
      expect(request1.id).not.toBe(request2.id)
    })

    it('should default status to open', () => {
      const request = createHelpRequest('user-123', 'Test', 'reassurance', 'Help')
      expect(request.status).toBe('open')
    })
  })
})

describe('careUtils - Label and Display Functions', () => {
  describe('getTaskStateLabel', () => {
    it('should return label for active state', () => {
      expect(getTaskStateLabel('active')).toBe('Active')
    })

    it('should return label for completed state', () => {
      expect(getTaskStateLabel('completed')).toBe('Completed')
    })

    it('should return label for preserved state', () => {
      expect(getTaskStateLabel('preserved')).toBe('Resources Preserved')
    })

    it('should return label for help-requested state', () => {
      expect(getTaskStateLabel('help-requested')).toBe('Help Requested')
    })

    it('should return label for archived-compassionately state', () => {
      expect(getTaskStateLabel('archived-compassionately')).toBe('Archived with Care')
    })

    it('should handle all task states', () => {
      const states: Array<'active' | 'completed' | 'deferred' | 'preserved' | 'help-requested' | 'archived-compassionately'> = [
        'active',
        'completed',
        'deferred',
        'preserved',
        'help-requested',
        'archived-compassionately'
      ]
      
      states.forEach(state => {
        expect(getTaskStateLabel(state)).toBeDefined()
        expect(typeof getTaskStateLabel(state)).toBe('string')
      })
    })
  })

  describe('getTaskStateColor', () => {
    it('should return CSS class for each state', () => {
      expect(getTaskStateColor('active')).toBe('text-foreground')
      expect(getTaskStateColor('completed')).toBe('text-secondary')
      expect(getTaskStateColor('preserved')).toBe('text-accent')
    })

    it('should return different colors for different states', () => {
      const activeColor = getTaskStateColor('active')
      const completedColor = getTaskStateColor('completed')
      
      expect(activeColor).not.toBe(completedColor)
    })
  })

  describe('getFeedMessage', () => {
    it('should generate message for preserve-resources', () => {
      const message = getFeedMessage('preserve-resources', 'Alice')
      expect(message).toContain('Alice')
      expect(message).toContain('energy')
    })

    it('should generate message for ask-for-help', () => {
      const message = getFeedMessage('ask-for-help', 'Bob')
      expect(message).toContain('Bob')
      expect(message).toContain('pod')
    })

    it('should generate unique messages for each action type', () => {
      const actions: CareActionType[] = [
        'preserve-resources',
        'choose-rest',
        'ask-for-help',
        'ask-for-tlc',
        'accept-help',
        'recovery-choice'
      ]
      
      const messages = actions.map(action => getFeedMessage(action, 'User'))
      const uniqueMessages = new Set(messages)
      
      expect(uniqueMessages.size).toBe(actions.length)
    })
  })

  describe('getHelpFulfillmentMessage', () => {
    it('should generate message with both names', () => {
      const message = getHelpFulfillmentMessage('Alice', 'Bob', 'practical-help')
      expect(message).toContain('Alice')
      expect(message).toContain('Bob')
    })

    it('should include help type', () => {
      const message = getHelpFulfillmentMessage('Alice', 'Bob', 'emotional-comfort')
      expect(message.toLowerCase()).toContain('emotional comfort')
    })

    it('should handle all help types', () => {
      const helpTypes: HelpType[] = [
        'practical-help',
        'emotional-comfort',
        'body-doubling',
        'reminder-check-in',
        'company',
        'reassurance'
      ]
      
      helpTypes.forEach(type => {
        const message = getHelpFulfillmentMessage('Helper', 'Requester', type)
        expect(message).toBeDefined()
        expect(message.length).toBeGreaterThan(0)
      })
    })
  })
})

describe('careUtils - Configuration Objects', () => {
  describe('careActionLabels', () => {
    it('should have labels for all care action types', () => {
      expect(careActionLabels['preserve-resources']).toBeDefined()
      expect(careActionLabels['choose-rest']).toBeDefined()
      expect(careActionLabels['ask-for-help']).toBeDefined()
      expect(careActionLabels['ask-for-tlc']).toBeDefined()
      expect(careActionLabels['accept-help']).toBeDefined()
      expect(careActionLabels['recovery-choice']).toBeDefined()
    })

    it('should have human-readable labels', () => {
      expect(careActionLabels['preserve-resources']).toBe('Preserve Resources')
      expect(careActionLabels['ask-for-help']).toBe('Ask Pod for Help')
    })
  })

  describe('helpTypeLabels', () => {
    it('should have labels for all help types', () => {
      expect(helpTypeLabels['practical-help']).toBeDefined()
      expect(helpTypeLabels['emotional-comfort']).toBeDefined()
      expect(helpTypeLabels['body-doubling']).toBeDefined()
      expect(helpTypeLabels['reminder-check-in']).toBeDefined()
      expect(helpTypeLabels['company']).toBeDefined()
      expect(helpTypeLabels['reassurance']).toBeDefined()
    })

    it('should have descriptive labels', () => {
      expect(helpTypeLabels['practical-help']).toBe('Practical Help')
      expect(helpTypeLabels['body-doubling']).toBe('Body Doubling')
    })
  })
})

describe('careUtils - Integration Tests', () => {
  it('should create note and calculate appropriate rewards', () => {
    const note = createFutureSelfNote(
      'user-123',
      'TestUser',
      'Choosing to rest instead of pushing through',
      'choose-rest',
      undefined,
      'tired',
      'Better energy for tomorrow',
      'pod'
    )
    
    expect(note.heartBeamReward).toBeGreaterThan(0)
    expect(note.pridePowerReward).toBeGreaterThan(0)
    expect(note.moodTag).toBe('tired')
    expect(note.needForTomorrow).toBe('Better energy for tomorrow')
  })

  it('should create help request with proper structure', () => {
    const request = createHelpRequest(
      'user-456',
      'HelpSeeker',
      'body-doubling',
      'Need someone to work alongside me on a difficult task',
      undefined,
      'task-789',
      'Struggling with focus today'
    )
    
    expect(request.status).toBe('open')
    expect(request.taskId).toBe('task-789')
    expect(request.note).toBe('Struggling with focus today')
  })

  it('should demonstrate full help fulfillment flow rewards', () => {
    const askRewards = calculateCareRewards('ask-for-help', true, false)
    const fulfillmentRewards = calculateHelpFulfillmentRewards()
    
    const totalRequesterRewards = {
      heartBeams: askRewards.heartBeams + fulfillmentRewards.requester.heartBeams,
      pridePower: askRewards.pridePower + fulfillmentRewards.requester.pridePower
    }
    
    const helperRewards = fulfillmentRewards.helper
    const podRewards = fulfillmentRewards.pod
    
    expect(totalRequesterRewards.heartBeams).toBeGreaterThan(0)
    expect(helperRewards.heartBeams).toBeGreaterThan(0)
    expect(podRewards.energyShards).toBeGreaterThan(0)
    
    expect(helperRewards.xp).toBeGreaterThan(fulfillmentRewards.requester.xp)
  })
})
