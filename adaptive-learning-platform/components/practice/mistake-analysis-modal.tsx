"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2, Brain } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface MistakeAnalysis {
    id: number
    mistake_type: 'conceptual' | 'misunderstanding' | 'careless' | 'knowledge_gap'
    diagnosis: string
    revision_focus: string
}

interface MistakeAnalysisModalProps {
    isOpen: boolean
    onClose: () => void
    onRemediate: () => void
    analysis: MistakeAnalysis[]
    score: number
    total: number
}

export function MistakeAnalysisModal({
    isOpen,
    onClose,
    onRemediate,
    analysis,
    score,
    total,
}: MistakeAnalysisModalProps) {
    const percentage = Math.round((score / total) * 100)

    const getMistakeColor = (type: string) => {
        switch (type) {
            case 'conceptual': return 'text-destructive border-destructive/20 bg-destructive/10'
            case 'knowledge_gap': return 'text-orange-500 border-orange-500/20 bg-orange-500/10'
            case 'misunderstanding': return 'text-amber-500 border-amber-500/20 bg-amber-500/10'
            case 'careless': return 'text-blue-500 border-blue-500/20 bg-blue-500/10'
            default: return 'text-muted-foreground'
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] max-h-[85vh] flex flex-col p-0">
                <DialogHeader className="px-6 pt-6 pb-2">
                    <div className="flex items-center gap-4 mb-2">
                        <div className={cn(
                            "h-12 w-12 rounded-full flex items-center justify-center font-black text-lg border-4",
                            percentage >= 70 ? "border-green-500 text-green-600 bg-green-50" : "border-destructive text-destructive bg-destructive/5"
                        )}>
                            {percentage}%
                        </div>
                        <div>
                            <DialogTitle className="text-xl">Practice Results</DialogTitle>
                            <DialogDescription>
                                You scored {score} out of {total}. {percentage < 70 ? "Let's review where you can improve." : "Great job!"}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <ScrollArea className="flex-1 overflow-y-auto px-6">
                    <div className="space-y-6 py-4 pr-4">
                        {analysis.length > 0 ? (
                            <div className="space-y-4">
                                <h4 className="text-sm font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
                                    <Brain className="h-4 w-4" />
                                    Mistake Analysis
                                </h4>
                                {analysis.map((mistake) => (
                                    <div key={mistake.id} className="p-4 rounded-xl border bg-card/50 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <Badge variant="outline" className={cn("capitalize font-bold", getMistakeColor(mistake.mistake_type))}>
                                                {mistake.mistake_type.replace('_', ' ')}
                                            </Badge>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium leading-relaxed">{mistake.diagnosis}</p>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs font-bold text-primary bg-primary/5 p-2 rounded-lg">
                                            <BookOpen className="h-3 w-3" />
                                            Focus: {mistake.revision_focus}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                                <CheckCircle2 className="h-12 w-12 text-green-500" />
                                <p className="font-bold">No significant mistakes found!</p>
                                <p className="text-sm text-muted-foreground">You demonstrated a solid understanding of the concepts.</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                <DialogFooter className="gap-2 sm:gap-0 px-6 pb-6 pt-4 border-t">
                    <Button variant="ghost" onClick={onClose}>
                        Continue Learning
                    </Button>
                    {percentage < 70 && (
                        <Button onClick={onRemediate} className="gradient-primary font-bold">
                            <AlertTriangle className="mr-2 h-4 w-4" />
                            Start Remediation
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
