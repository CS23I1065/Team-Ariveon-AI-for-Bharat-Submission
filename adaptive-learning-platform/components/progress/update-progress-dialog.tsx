"use client"

import { useState } from "react"
import { progressApi, type UpdateProgressRequest } from "@/lib/api/progress"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Loader2, Edit3, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"

interface UpdateProgressDialogProps {
  subtopicId: string
  currentStatus?: string
  currentConfidence?: number
  onUpdate?: () => void
}

export function UpdateProgressDialog({
  subtopicId,
  currentStatus = "not_started",
  currentConfidence = 0,
  onUpdate,
}: UpdateProgressDialogProps) {
  const [open, setOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [status, setStatus] = useState(currentStatus)
  const [confidence, setConfidence] = useState([currentConfidence])

  const handleUpdate = async () => {
    try {
      setIsUpdating(true)
      const data: UpdateProgressRequest = {
        status: status as any,
        confidence_score: confidence[0],
      }
      await progressApi.updateSubtopicProgress(subtopicId, data)
      toast.success("Progress updated successfully!")
      setOpen(false)
      onUpdate?.()
    } catch (error) {
      console.error("Failed to update progress:", error)
      toast.error("Failed to update progress")
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit3 className="h-4 w-4 mr-2" />
          Update Progress
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Update Progress</DialogTitle>
          <DialogDescription>
            Manually update your progress for this subtopic
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not_started">Not Started</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="struggling">Struggling</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="confidence">Confidence Level</Label>
              <span className="text-2xl font-bold text-primary">
                {confidence[0]}%
              </span>
            </div>
            <Slider
              id="confidence"
              value={confidence}
              onValueChange={setConfidence}
              min={0}
              max={100}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Not Confident</span>
              <span>Very Confident</span>
            </div>
          </div>

          <div className="bg-muted p-3 rounded-lg text-sm">
            <p className="font-medium mb-2">Summary:</p>
            <ul className="space-y-1 text-muted-foreground">
              <li>
                • Status will be updated to:{" "}
                <span className="font-semibold text-foreground">
                  {status.replace("_", " ")}
                </span>
              </li>
              <li>
                • Confidence level:{" "}
                <span className="font-semibold text-foreground">
                  {confidence[0]}%
                </span>
              </li>
            </ul>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleUpdate} disabled={isUpdating}>
            {isUpdating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Update Progress
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
