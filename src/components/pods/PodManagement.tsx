import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Users, Copy, Check, X, Crown } from '@phosphor-icons/react'
import { Pod, PodInviteRequest } from '@/lib/types'
import { toast } from 'sonner'
import { useState } from 'react'

interface PodManagementProps {
  pod: Pod
  currentUserId: string
  onApproveMember: (userId: string) => void
  onRejectMember: (userId: string) => void
}

export function PodManagement({ pod, currentUserId, onApproveMember, onRejectMember }: PodManagementProps) {
  const [showInviteDialog, setShowInviteDialog] = useState(false)
  const isOwner = (pod.members || []).find(m => m.userId === currentUserId)?.role === 'owner'
  const hasPendingRequests = (pod.pendingRequests || []).length > 0

  const copyInviteCode = () => {
    navigator.clipboard.writeText(pod.inviteCode)
    toast.success('Invite code copied to clipboard!')
  }

  return (
    <>
      <Card className="p-6 bg-card border-2 border-border">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold mb-1">{pod.name}</h2>
            <p className="text-sm text-muted-foreground">
              {(pod.members || []).filter(m => m.approved).length} {(pod.members || []).filter(m => m.approved).length === 1 ? 'member' : 'members'}
            </p>
          </div>
          <Button onClick={() => setShowInviteDialog(true)} variant="outline">
            <Users className="mr-2" />
            Invite
          </Button>
        </div>

        {hasPendingRequests && isOwner && (
          <div className="mb-6 p-4 bg-accent/10 border border-accent/30 rounded-lg">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Users size={20} />
              Pending Requests ({(pod.pendingRequests || []).length})
            </h3>
            <div className="space-y-2">
              {(pod.pendingRequests || []).map((request) => (
                <div key={request.userId} className="flex items-center justify-between p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{request.userName.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{request.userName}</p>
                      <p className="text-xs text-muted-foreground">
                        Requested {new Date(request.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => onApproveMember(request.userId)}
                      size="sm"
                      variant="default"
                    >
                      <Check className="mr-1" size={16} />
                      Approve
                    </Button>
                    <Button
                      onClick={() => onRejectMember(request.userId)}
                      size="sm"
                      variant="destructive"
                    >
                      <X className="mr-1" size={16} />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h3 className="font-semibold mb-3">Members</h3>
          {(pod.members || [])
            .filter(m => m.approved)
            .map((member) => (
              <div key={member.userId} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{member.userName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium flex items-center gap-2">
                      {member.userName}
                      {member.role === 'owner' && (
                        <Crown size={16} weight="fill" className="text-primary" />
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Joined {new Date(member.joinedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Badge variant={member.userId === currentUserId ? 'default' : 'secondary'}>
                  {member.userId === currentUserId ? 'You' : member.role}
                </Badge>
              </div>
            ))}
        </div>
      </Card>

      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite to {pod.name}</DialogTitle>
            <DialogDescription>
              Share this code with others to invite them to your pod
              {pod.requiresApproval && ' (they will need approval to join)'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-6 bg-muted/30 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-2">Invite Code</p>
              <p className="text-4xl font-bold tracking-widest stat-number mb-4">
                {pod.inviteCode}
              </p>
              <Button onClick={copyInviteCode} variant="outline" className="w-full">
                <Copy className="mr-2" />
                Copy Code
              </Button>
            </div>

            {pod.requiresApproval && (
              <div className="p-4 bg-accent/10 border border-accent/30 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Approval Required:</strong> New members will need to be approved before they can access the pod.
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setShowInviteDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
