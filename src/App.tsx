import { useEffect, useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster, toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs'
import { Button } from './components/ui/button'
import { Character, Pod, Task, DailyTaskList, Enemy, BodyDoubleSessionDuration, BodyDoubleMode } from './lib/types'
import { CharacterCreation } from './components/game/CharacterCreation'
import { PodSetup } from './components/pods/PodSetup'
import { PodManagement } from './components/pods/PodManagement'
import { TaskList, CreateTaskDialog } from './components/tasks/TaskList'
import { CharacterStats } from './components/game/CharacterStats'
import { CombatArena } from './components/game/CombatArena'
import { isMemberOfPod, shouldCreateNewDailyList, createDailyTaskList, getTodayDateString } from './lib/podUtils'
import { getRandomEnemy, calculateMaxHP, calculateMaxMana, calculateXPForLevel } from './lib/gameData'
import { ListChecks, Users, Sword, User, SignOut, HandHeart } from '@phosphor-icons/react'
import { AuthProvider, useAuth } from './components/auth/AuthContext'
import { AuthScreen } from './components/auth/AuthScreen'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './components/ui/tooltip'
import { CareAndRestPanel } from './components/care/CareAndRestPanel'
import { FutureSelfNoteDialog } from './components/care/FutureSelfNoteDialog'
import { HelpRequestDialog } from './components/care/HelpRequestDialog'
import { createFutureSelfNote, createHelpRequest, calculateCareRewards, calculateHelpFulfillmentRewards } from './lib/careUtils'
import { CareActionType, HelpType } from './lib/types'
import { BodyDoubleManagement } from './components/body-double/BodyDoubleManagement'
import { createBodyDoubleSession, calculateBodyDoubleRewards } from './lib/bodyDoubleUtils'

function GameApp() {
  const { user, logout } = useAuth()
  
  const [character, setCharacter] = useKV<Character | null>(`rpg-character-${user?.id}`, null)
  const [userPodInviteCode, setUserPodInviteCode] = useKV<string | null>(`user-pod-invite-${user?.id}`, null)
  const [allPods, setAllPods] = useKV<Record<string, Pod>>('all-pods', {})
  const [dailyTaskList, setDailyTaskList] = useKV<DailyTaskList | null>(`daily-task-list-${user?.id}`, null)
  
  const pod = userPodInviteCode && allPods ? allPods[userPodInviteCode] : null
  
  const [currentEnemy, setCurrentEnemy] = useState<Enemy | null>(null)
  const [playerTurn, setPlayerTurn] = useState(true)
  const [defending, setDefending] = useState(false)
  const [combatLog, setCombatLog] = useState<{ id: string; message: string; type: 'player' | 'enemy' | 'system' }[]>([])
  
  const [createTaskDialog, setCreateTaskDialog] = useState<{ open: boolean; type: 'individual' | 'communal' | 'floating' } | null>(null)
  const [noteDialog, setNoteDialog] = useState(false)
  const [helpDialog, setHelpDialog] = useState(false)
  
  const userId = character?.id || 'temp-user'
  const userName = character?.name || 'Player'

  useEffect(() => {
    if (character && (!dailyTaskList || shouldCreateNewDailyList(dailyTaskList))) {
      setDailyTaskList(createDailyTaskList(userId, getTodayDateString()))
    }
  }, [character, dailyTaskList, setDailyTaskList, userId])

  const handlePodCreated = (newPod: Pod) => {
    setUserPodInviteCode(newPod.inviteCode)
    setAllPods(prev => ({ ...prev, [newPod.inviteCode]: newPod }))
    toast.success(`Pod "${newPod.name}" created!`)
  }

  const handlePodJoined = async (inviteCode: string) => {
    if (!allPods) {
      toast.error('Pod system not initialized')
      return
    }
    
    const targetPod = allPods[inviteCode]
    if (!targetPod) {
      toast.error('Pod not found. Check the invite code.')
      return
    }

    if (isMemberOfPod(targetPod, userId)) {
      toast.error('You are already a member of this pod!')
      return
    }

    if (targetPod.requiresApproval) {
      const updatedPod = {
        ...targetPod,
        pendingRequests: [
          ...targetPod.pendingRequests,
          {
            userId,
            userName,
            requestedAt: new Date().toISOString()
          }
        ]
      }
      setAllPods(prev => ({ ...prev, [inviteCode]: updatedPod }))
      toast.success('Join request sent! Waiting for approval.')
    } else {
      const updatedPod = {
        ...targetPod,
        members: [
          ...targetPod.members,
          {
            userId,
            userName,
            joinedAt: new Date().toISOString(),
            role: 'member' as const,
            approved: true
          }
        ]
      }
      setAllPods(prev => ({ ...prev, [inviteCode]: updatedPod }))
      setUserPodInviteCode(inviteCode)
      toast.success(`Joined "${targetPod.name}"!`)
    }
  }

  const handleApproveMember = (requestUserId: string) => {
    if (!pod || !userPodInviteCode) return
    
    const request = pod.pendingRequests.find(r => r.userId === requestUserId)
    if (!request) return

    const updatedPod = {
      ...pod,
      members: [
        ...pod.members,
        {
          userId: request.userId,
          userName: request.userName,
          userAvatar: request.userAvatar,
          joinedAt: new Date().toISOString(),
          role: 'member' as const,
          approved: true
        }
      ],
      pendingRequests: pod.pendingRequests.filter(r => r.userId !== requestUserId)
    }
    
    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    toast.success(`${request.userName} approved!`)
  }

  const handleRejectMember = (requestUserId: string) => {
    if (!pod || !userPodInviteCode) return
    
    const updatedPod = {
      ...pod,
      pendingRequests: pod.pendingRequests.filter(r => r.userId !== requestUserId)
    }
    
    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    toast.info('Request rejected')
  }

  const handleCreateNote = (
    noteText: string,
    reasonType: CareActionType,
    moodTag?: string,
    needForTomorrow?: string,
    visibility?: 'private' | 'pod' | 'specific-member'
  ) => {
    if (!character || !pod || !userPodInviteCode) return

    const note = createFutureSelfNote(
      userId,
      userName,
      noteText,
      reasonType,
      undefined,
      moodTag,
      needForTomorrow,
      visibility
    )

    const updatedPod = {
      ...pod,
      futureSelfNotes: [...(pod.futureSelfNotes || []), note],
      pridePower: pod.pridePower + note.pridePowerReward
    }

    if (visibility !== 'private') {
      updatedPod.energyShards = pod.energyShards + 1
    }

    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    
    setCharacter(prev => prev ? {
      ...prev,
      heartBeams: prev.heartBeams + note.heartBeamReward,
      xp: prev.xp + 5
    } : null)

    toast.success(`Note created! +${note.heartBeamReward} HeartBeams, +${note.pridePowerReward} Pride Power`)
  }

  const handleCreateHelpRequest = (
    requestType: HelpType,
    description: string,
    note?: string
  ) => {
    if (!character || !pod || !userPodInviteCode) return

    const request = createHelpRequest(
      userId,
      userName,
      requestType,
      description,
      user?.avatar,
      undefined,
      note
    )

    const updatedPod = {
      ...pod,
      helpRequests: [...(pod.helpRequests || []), request],
      pridePower: pod.pridePower + calculateCareRewards('ask-for-help', !!note).pridePower
    }

    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    
    const rewards = calculateCareRewards('ask-for-help', !!note)
    setCharacter(prev => prev ? {
      ...prev,
      heartBeams: prev.heartBeams + rewards.heartBeams,
      xp: prev.xp + rewards.xp
    } : null)

    toast.success(`Help request sent! +${rewards.heartBeams} HeartBeams`)
  }

  const handleFulfillHelp = (requestId: string) => {
    if (!character || !pod || !userPodInviteCode) return

    const request = (pod.helpRequests || []).find(r => r.id === requestId)
    if (!request || request.userId === userId) return

    const updatedRequest = {
      ...request,
      status: 'fulfilled' as const,
      responderId: userId,
      responderName: userName,
      respondedAt: new Date().toISOString()
    }

    const rewards = calculateHelpFulfillmentRewards()
    
    const updatedPod = {
      ...pod,
      helpRequests: (pod.helpRequests || []).map(r => r.id === requestId ? updatedRequest : r),
      energyShards: pod.energyShards + rewards.pod.energyShards,
      pridePower: pod.pridePower + rewards.pod.pridePower
    }

    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    
    setCharacter(prev => prev ? {
      ...prev,
      heartBeams: prev.heartBeams + rewards.helper.heartBeams,
      xp: prev.xp + rewards.helper.xp
    } : null)

    toast.success(`You answered ${request.userName}'s call for help! +${rewards.helper.heartBeams} HeartBeams, +${rewards.pod.energyShards} Energy Shards`)
  }

  const handleCreateTask = (taskData: Omit<Task, 'id' | 'completed' | 'createdBy'>) => {
    if (!character || !createTaskDialog) return

    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      completed: false,
      createdBy: userId,
      podId: pod?.id
    }

    if (createTaskDialog.type === 'individual' && dailyTaskList) {
      setDailyTaskList(prev => prev ? {
        ...prev,
        tasks: [...prev.tasks, newTask]
      } : null)
    } else if ((createTaskDialog.type === 'communal' || createTaskDialog.type === 'floating') && pod && userPodInviteCode) {
      const updatedPod = createTaskDialog.type === 'communal' 
        ? { ...pod, communalTasks: [...pod.communalTasks, newTask] }
        : { ...pod, floatingTasks: [...pod.floatingTasks, newTask] }
      
      setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    }

    toast.success('Task created!')
    setCreateTaskDialog(null)
  }

  const handleDeleteTask = (taskId: string, listType: 'individual' | 'communal' | 'floating') => {
    if (listType === 'individual' && dailyTaskList) {
      setDailyTaskList(prev => prev ? {
        ...prev,
        tasks: prev.tasks.filter(t => t.id !== taskId)
      } : null)
    } else if ((listType === 'communal' || listType === 'floating') && pod && userPodInviteCode) {
      const updatedPod = listType === 'communal'
        ? { ...pod, communalTasks: pod.communalTasks.filter(t => t.id !== taskId) }
        : { ...pod, floatingTasks: pod.floatingTasks.filter(t => t.id !== taskId) }
      setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    }
    toast.success('Task removed')
  }

  const handleTaskComplete = (taskId: string, listType: 'individual' | 'communal' | 'floating') => {
    if (!character) return

    let task: Task | undefined

    if (listType === 'individual' && dailyTaskList) {
      task = dailyTaskList.tasks.find(t => t.id === taskId)
      if (task && !task.completed) {
        setDailyTaskList(prev => prev ? {
          ...prev,
          tasks: prev.tasks.map(t => t.id === taskId ? { ...t, completed: true, completedAt: new Date().toISOString(), completedBy: userName } : t)
        } : null)
      }
    } else if ((listType === 'communal' || listType === 'floating') && pod && userPodInviteCode) {
      task = listType === 'communal' 
        ? pod.communalTasks.find(t => t.id === taskId)
        : pod.floatingTasks.find(t => t.id === taskId)
        
      if (task && !task.completed) {
        const updatedPod = listType === 'communal'
          ? { ...pod, communalTasks: pod.communalTasks.map(t => t.id === taskId ? { ...t, completed: true, completedAt: new Date().toISOString(), completedBy: userName } : t) }
          : { ...pod, floatingTasks: pod.floatingTasks.map(t => t.id === taskId ? { ...t, completed: true, completedAt: new Date().toISOString(), completedBy: userName } : t) }
        
        setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
      }
    }

    if (task && !task.completed) {
      setCharacter(prev => prev ? {
        ...prev,
        gold: prev.gold + task.goldReward,
        xp: prev.xp + task.xpReward
      } : null)
      
      toast.success(`+${task.goldReward} gold, +${task.xpReward} XP!`)
    }
  }

  const handleCreateBodyDoubleSession = (
    taskTitle: string,
    duration: BodyDoubleSessionDuration,
    mode: BodyDoubleMode,
    taskId?: string,
    scheduledFor?: string,
    note?: string
  ) => {
    if (!character || !pod || !userPodInviteCode) return

    const session = createBodyDoubleSession(
      pod.id,
      userId,
      userName,
      taskTitle,
      duration,
      mode,
      taskId,
      scheduledFor
    )

    if (note) {
      session.notes = note
    }

    const updatedPod = {
      ...pod,
      bodyDoubleSessions: [...(pod.bodyDoubleSessions || []), session]
    }

    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    toast.success(scheduledFor ? 'Session scheduled!' : 'Session started!')
  }

  const handleJoinBodyDoubleSession = (sessionId: string, taskTitle?: string, taskId?: string) => {
    if (!character || !pod || !userPodInviteCode) return

    const session = pod.bodyDoubleSessions?.find(s => s.id === sessionId)
    if (!session) return

    const updatedSession = {
      ...session,
      participants: [
        ...session.participants,
        {
          userId,
          userName,
          userAvatar: user?.avatar,
          joinedAt: new Date().toISOString(),
          taskId,
          taskTitle: taskTitle || 'Working alongside'
        }
      ]
    }

    const updatedPod = {
      ...pod,
      bodyDoubleSessions: pod.bodyDoubleSessions.map(s => s.id === sessionId ? updatedSession : s)
    }

    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    toast.success('Joined session!')
  }

  const handleEndBodyDoubleSession = (
    sessionId: string,
    completionStatus: 'completed' | 'partial' | 'preserved' | 'need-help',
    note?: string
  ) => {
    if (!character || !pod || !userPodInviteCode) return

    const session = pod.bodyDoubleSessions?.find(s => s.id === sessionId)
    if (!session) return

    const participant = session.participants.find(p => p.userId === userId)
    if (!participant) return

    const updatedParticipant = {
      ...participant,
      leftAt: new Date().toISOString(),
      completionStatus,
      note
    }

    const rewards = calculateBodyDoubleRewards(session, userId, completionStatus)

    const updatedSession = {
      ...session,
      status: session.hostUserId === userId ? 'completed' as const : session.status,
      endTime: session.hostUserId === userId ? new Date().toISOString() : session.endTime,
      participants: session.participants.map(p => p.userId === userId ? updatedParticipant : p),
      rewards: [...(session.rewards || []), { userId, ...rewards }]
    }

    const updatedPod = {
      ...pod,
      bodyDoubleSessions: pod.bodyDoubleSessions.map(s => s.id === sessionId ? updatedSession : s),
      energyShards: pod.energyShards + rewards.energyShards
    }

    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))

    setCharacter(prev => prev ? {
      ...prev,
      heartBeams: prev.heartBeams + rewards.heartBeams,
      xp: prev.xp + rewards.xp
    } : null)

    toast.success(`Session complete! +${rewards.xp} XP, +${rewards.heartBeams} HeartBeams, +${rewards.energyShards} Energy Shards`)
  }

  const handleLeaveBodyDoubleSession = (sessionId: string) => {
    if (!character || !pod || !userPodInviteCode) return

    const session = pod.bodyDoubleSessions?.find(s => s.id === sessionId)
    if (!session) return

    const updatedSession = {
      ...session,
      participants: session.participants.map(p => 
        p.userId === userId
          ? { ...p, leftAt: new Date().toISOString() }
          : p
      )
    }

    const updatedPod = {
      ...pod,
      bodyDoubleSessions: pod.bodyDoubleSessions.map(s => s.id === sessionId ? updatedSession : s)
    }

    setAllPods(prev => ({ ...prev, [userPodInviteCode]: updatedPod }))
    toast.info('Left session')
  }

  const startCombat = () => {
    if (!character) return
    const enemy = getRandomEnemy(character.level)
    setCurrentEnemy(enemy)
    setPlayerTurn(true)
    setDefending(false)
    setCombatLog([{ id: `log-${Date.now()}`, message: `A wild ${enemy.name} appears!`, type: 'system' }])
  }

  const addLog = (message: string, type: 'player' | 'enemy' | 'system') => {
    setCombatLog(prev => [...prev, { id: `log-${Date.now()}-${Math.random()}`, message, type }])
  }

  const playerAttack = () => {
    if (!character || !currentEnemy || !playerTurn) return

    const weaponDamage = character.equipment.weapon?.damage || 5
    const baseDamage = Math.floor(character.stats.strength / 2) + weaponDamage
    const actualDamage = Math.max(1, baseDamage + Math.floor(Math.random() * 5) - 2)
    
    const newEnemy = { ...currentEnemy, hp: Math.max(0, currentEnemy.hp - actualDamage) }
    setCurrentEnemy(newEnemy)
    addLog(`You deal ${actualDamage} damage!`, 'player')

    if (newEnemy.hp <= 0) {
      handleVictory(newEnemy)
      return
    }

    setPlayerTurn(false)
    setTimeout(() => enemyAttack(newEnemy), 1500)
  }

  const playerDefend = () => {
    if (!playerTurn) return
    setDefending(true)
    addLog('You brace for impact!', 'player')
    setPlayerTurn(false)
    setTimeout(() => currentEnemy && enemyAttack(currentEnemy), 1500)
  }

  const playerUseItem = () => {
    if (!character || !playerTurn) return

    const potionIndex = character.inventory.findIndex(item => item.healing && item.healing > 0)
    if (potionIndex === -1) {
      toast.error('No healing potions!')
      return
    }

    const potion = character.inventory[potionIndex]
    const healAmount = potion.healing || 0
    const newHp = Math.min(character.maxHp, character.hp + healAmount)
    const actualHealing = newHp - character.hp

    setCharacter(prev => {
      if (!prev) return null
      const newInventory = [...prev.inventory]
      newInventory.splice(potionIndex, 1)
      return {
        ...prev,
        hp: newHp,
        inventory: newInventory
      }
    })

    addLog(`You drink a ${potion.name} and restore ${actualHealing} HP!`, 'player')
    setPlayerTurn(false)
    setTimeout(() => currentEnemy && enemyAttack(currentEnemy), 1500)
  }

  const playerFlee = () => {
    if (Math.random() < 0.5) {
      addLog('You successfully fled!', 'system')
      setCurrentEnemy(null)
      setDefending(false)
      setCombatLog([])
    } else {
      addLog('Failed to flee!', 'system')
      setPlayerTurn(false)
      setTimeout(() => currentEnemy && enemyAttack(currentEnemy), 1500)
    }
  }

  const enemyAttack = (enemy: Enemy) => {
    if (!character) return

    const actualDamage = defending 
      ? Math.max(1, Math.floor(enemy.damage * 0.5))
      : Math.max(1, enemy.damage + Math.floor(Math.random() * 4) - 2)
    
    const newHp = Math.max(0, character.hp - actualDamage)
    
    setCharacter(prev => prev ? { ...prev, hp: newHp } : null)
    addLog(`${enemy.name} attacks for ${actualDamage} damage!`, 'enemy')

    if (newHp <= 0) {
      handleDefeat()
      return
    }

    setDefending(false)
    setPlayerTurn(true)
  }

  const handleVictory = (enemy: Enemy) => {
    if (!character) return

    const newXp = character.xp + enemy.xpReward
    const newGold = character.gold + enemy.goldReward

    let updatedCharacter = {
      ...character,
      xp: newXp,
      gold: newGold
    }

    if (newXp >= character.xpToNextLevel) {
      updatedCharacter = levelUp(updatedCharacter)
      toast.success(`Level Up! You are now level ${updatedCharacter.level}!`)
    }

    setCharacter(updatedCharacter)
    addLog(`Victory! Gained ${enemy.xpReward} XP and ${enemy.goldReward} gold!`, 'system')
    
    setTimeout(() => {
      setCurrentEnemy(null)
      setCombatLog([])
    }, 2000)
  }

  const handleDefeat = () => {
    if (!character) return
    
    const goldLost = Math.floor(character.gold * 0.2)
    setCharacter(prev => prev ? {
      ...prev,
      hp: prev.maxHp,
      gold: Math.max(0, prev.gold - goldLost)
    } : null)
    
    addLog('You have been defeated! Lost 20% gold.', 'system')
    toast.error(`Lost ${goldLost} gold`)
    
    setTimeout(() => {
      setCurrentEnemy(null)
      setCombatLog([])
    }, 2000)
  }

  const levelUp = (char: Character): Character => {
    const newLevel = char.level + 1
    const newStats = {
      ...char.stats,
      strength: char.stats.strength + 1,
      dexterity: char.stats.dexterity + 1,
      constitution: char.stats.constitution + 1,
      intelligence: char.stats.intelligence + 1,
      wisdom: char.stats.wisdom + 1,
      charisma: char.stats.charisma + 1
    }
    const newMaxHp = calculateMaxHP(newStats.constitution, newStats.vitality, newLevel)
    const newMaxMana = calculateMaxMana(newStats.intelligence, newStats.wisdom, newLevel)

    return {
      ...char,
      level: newLevel,
      xp: 0,
      xpToNextLevel: calculateXPForLevel(newLevel + 1),
      stats: newStats,
      maxHp: newMaxHp,
      hp: newMaxHp,
      maxMana: newMaxMana,
      mana: newMaxMana
    }
  }

  if (!character) {
    return (
      <>
        <div className="min-h-screen fantasy-bg">
          <CharacterCreation onCharacterCreated={setCharacter} />
        </div>
        <Toaster position="top-center" />
      </>
    )
  }

  if (!pod) {
    return (
      <>
        <PodSetup
          userId={userId}
          userName={userName}
          onPodCreated={handlePodCreated}
          onPodJoined={handlePodJoined}
        />
        <Toaster position="top-center" />
      </>
    )
  }

  return (
    <div className="min-h-screen fantasy-bg p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="text-center flex-1">
            <h1 className="text-5xl font-bold mb-2">Productivity Quest</h1>
            <p className="text-muted-foreground body-text">Complete tasks, grow stronger, conquer enemies</p>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={user?.avatar} />
                  <AvatarFallback>{user?.username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="hidden md:inline">{user?.displayName}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div>
                  <p className="font-medium">{user?.displayName}</p>
                  <p className="text-xs text-muted-foreground">@{user?.username}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive">
                <SignOut className="mr-2" size={16} />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <TooltipProvider>
          <Tabs defaultValue="tasks" className="w-full">
            <TabsList className="grid w-full grid-cols-6 mb-6">
              <TabsTrigger value="tasks">
                <ListChecks className="mr-2" />
                Tasks
              </TabsTrigger>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="bodydouble">
                    <Users className="mr-2" />
                    Focus
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Body Doubling Sessions</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="care">
                    <HandHeart className="mr-2" />
                    Yecwementwe̓cwi7e
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Care & Rest</p>
                </TooltipContent>
              </Tooltip>
              <TabsTrigger value="pod">
                <Users className="mr-2" />
                Pod
              </TabsTrigger>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="character">
                    <User className="mr-2" />
                    re tséwe7
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Character</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <TabsTrigger value="combat">
                    <Sword className="mr-2" />
                    stsq̓eletwecw
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Combat</p>
                </TooltipContent>
              </Tooltip>
            </TabsList>

            <TabsContent value="tasks" className="space-y-6">
              <TaskList
                title={
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-help">📋 knucwetsút ({getTodayDateString()})</span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>My Daily Tasks</p>
                    </TooltipContent>
                  </Tooltip>
                }
                tasks={dailyTaskList?.tasks || []}
                onTaskComplete={(taskId) => handleTaskComplete(taskId, 'individual')}
                onDeleteTask={(taskId) => handleDeleteTask(taskId, 'individual')}
                onAddTask={() => setCreateTaskDialog({ open: true, type: 'individual' })}
                canAddTasks
              />

              <TaskList
                title={
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-help">🤝 Pod knucwetwécw</span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Pod Tasks</p>
                    </TooltipContent>
                  </Tooltip>
                }
                tasks={pod.communalTasks}
                onTaskComplete={(taskId) => handleTaskComplete(taskId, 'communal')}
                onDeleteTask={(taskId) => handleDeleteTask(taskId, 'communal')}
                onAddTask={() => setCreateTaskDialog({ open: true, type: 'communal' })}
                canAddTasks
                showCompletedBy
              />

              <TaskList
                title={
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-help">📅 xqe7twécw</span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Floating Tasks (Meals & Events)</p>
                    </TooltipContent>
                  </Tooltip>
                }
                tasks={pod.floatingTasks}
                onTaskComplete={(taskId) => handleTaskComplete(taskId, 'floating')}
                onDeleteTask={(taskId) => handleDeleteTask(taskId, 'floating')}
                onAddTask={() => setCreateTaskDialog({ open: true, type: 'floating' })}
                canAddTasks
                showCompletedBy
              />
            </TabsContent>

            <TabsContent value="bodydouble">
              <BodyDoubleManagement
                pod={pod}
                currentUserId={userId}
                currentUserName={userName}
                currentUserAvatar={user?.avatar}
                availableTasks={[...(dailyTaskList?.tasks || []), ...pod.communalTasks, ...pod.floatingTasks].filter(t => !t.completed)}
                onCreateSession={handleCreateBodyDoubleSession}
                onJoinSession={handleJoinBodyDoubleSession}
                onEndSession={handleEndBodyDoubleSession}
                onLeaveSession={handleLeaveBodyDoubleSession}
              />
            </TabsContent>

          <TabsContent value="care">
            <CareAndRestPanel
              pod={pod}
              currentUserId={userId}
              currentUserName={userName}
              onFulfillHelp={handleFulfillHelp}
              onCreateNote={() => setNoteDialog(true)}
              onRequestHelp={() => setHelpDialog(true)}
            />
          </TabsContent>

          <TabsContent value="pod">
            <PodManagement
              pod={pod}
              currentUserId={userId}
              onApproveMember={handleApproveMember}
              onRejectMember={handleRejectMember}
            />
          </TabsContent>

          <TabsContent value="character">
            <CharacterStats character={character} />
          </TabsContent>

            <TabsContent value="combat">
              {currentEnemy ? (
                <CombatArena
                  character={character}
                  enemy={currentEnemy}
                  playerTurn={playerTurn}
                  defending={defending}
                  combatLog={combatLog}
                  onAttack={playerAttack}
                  onDefend={playerDefend}
                  onUseItem={playerUseItem}
                  onFlee={playerFlee}
                />
              ) : (
                <div className="text-center py-16">
                  <Sword size={64} className="mx-auto mb-4 text-primary" weight="duotone" />
                  <h2 className="text-3xl font-bold mb-4">Ready for Battle?</h2>
                  <p className="text-muted-foreground body-text mb-8 max-w-md mx-auto">
                    Test your strength against the creatures of the realm
                  </p>
                  <Button onClick={startCombat} size="lg">
                    <Sword className="mr-2" />
                    Find Enemy
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </TooltipProvider>
      </div>

      {createTaskDialog && (
        <CreateTaskDialog
          open={createTaskDialog.open}
          onOpenChange={(open) => setCreateTaskDialog(open ? createTaskDialog : null)}
          onCreateTask={handleCreateTask}
          taskType={createTaskDialog.type}
        />
      )}

      <FutureSelfNoteDialog
        open={noteDialog}
        onOpenChange={setNoteDialog}
        onCreateNote={handleCreateNote}
      />

      <HelpRequestDialog
        open={helpDialog}
        onOpenChange={setHelpDialog}
        onCreateRequest={handleCreateHelpRequest}
      />

      <Toaster position="top-center" />
    </div>
  )
}

function App() {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <AuthScreen />
  }

  return <GameApp />
}

export default function AppWithAuth() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  )
}
