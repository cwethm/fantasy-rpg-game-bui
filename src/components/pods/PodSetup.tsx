import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Users, Plus, SignIn } from '@phosphor-icons/react'
import { Pod } from '@/lib/types'
import { createPod } from '@/lib/podUtils'

interface PodSetupProps {
  userId: string
  userName: string
  onPodCreated: (pod: Pod) => void
  onPodJoined: (inviteCode: string) => void
}

export function PodSetup({ userId, userName, onPodCreated, onPodJoined }: PodSetupProps) {
  const [podName, setPodName] = useState('')
  const [requiresApproval, setRequiresApproval] = useState(false)
  const [inviteCode, setInviteCode] = useState('')

  const handleCreatePod = () => {
    if (!podName.trim()) return
    
    const newPod = createPod(podName.trim(), userId, userName, requiresApproval)
    onPodCreated(newPod)
  }

  const handleJoinPod = () => {
    if (inviteCode.trim().length !== 6) return
    onPodJoined(inviteCode.trim().toUpperCase())
  }

  return (
    <div className="min-h-screen fantasy-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-8 bg-card border-2 border-border">
        <div className="text-center mb-8">
          <Users size={64} className="mx-auto mb-4 text-primary" weight="duotone" />
          <h1 className="text-4xl font-bold mb-2">Join a Pod</h1>
          <p className="text-muted-foreground body-text">
            Create a new pod or join an existing one to begin your quest together
          </p>
        </div>

        <Tabs defaultValue="create" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="create">Create Pod</TabsTrigger>
            <TabsTrigger value="join">Join Pod</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6 mt-6">
            <div className="space-y-2">
              <Label htmlFor="pod-name">Pod Name</Label>
              <Input
                id="pod-name"
                placeholder="Enter your pod name..."
                value={podName}
                onChange={(e) => setPodName(e.target.value)}
                maxLength={50}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="approval-mode">Require Approval</Label>
                <p className="text-sm text-muted-foreground">
                  Members must be approved before joining
                </p>
              </div>
              <Switch
                id="approval-mode"
                checked={requiresApproval}
                onCheckedChange={setRequiresApproval}
              />
            </div>

            <Button
              onClick={handleCreatePod}
              disabled={!podName.trim()}
              className="w-full"
              size="lg"
            >
              <Plus className="mr-2" />
              Create Pod
            </Button>
          </TabsContent>

          <TabsContent value="join" className="space-y-6 mt-6">
            <div className="space-y-2">
              <Label htmlFor="invite-code">Invite Code</Label>
              <Input
                id="invite-code"
                placeholder="Enter 6-character code..."
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="text-center text-2xl tracking-widest stat-number"
              />
              <p className="text-xs text-muted-foreground">
                Enter the invite code shared by your pod
              </p>
            </div>

            <Button
              onClick={handleJoinPod}
              disabled={inviteCode.length !== 6}
              className="w-full"
              size="lg"
            >
              <SignIn className="mr-2" />
              Join Pod
            </Button>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  )
}
