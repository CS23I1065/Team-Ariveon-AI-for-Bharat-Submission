"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"

interface OnboardingSpotlightProps {
  onComplete: () => void
  show: boolean
}

export function OnboardingSpotlight({ onComplete, show }: OnboardingSpotlightProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (show) {
      // Small delay for smooth entrance
      const timer = setTimeout(() => setIsVisible(true), 100)
      return () => clearTimeout(timer)
    } else {
      setIsVisible(false)
    }
  }, [show])

  if (!show) return null

  const handleOk = () => {
    setIsVisible(false)
    setTimeout(() => {
      onComplete()
    }, 300) // Wait for fade out animation
  }

  return (
    <div
      className={`fixed inset-0 z-40 transition-opacity duration-300 pointer-events-none ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Semi-transparent overlay that dims everything */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
        onClick={handleOk}
      />

      {/* Tooltip/Modal with instruction */}
      <div className="absolute top-[88px] right-8 max-w-sm pointer-events-auto">
        <div
          className={`bg-gradient-to-br from-primary/95 to-blue-600/95 backdrop-blur-md rounded-2xl shadow-2xl p-6 border-2 border-white/20 transform transition-all duration-500 ${
            isVisible ? "translate-y-0 scale-100" : "-translate-y-4 scale-95"
          }`}
        >
          {/* Decorative corner accent */}
          <div className="absolute -top-2 -left-2 h-8 w-8 bg-yellow-400 rounded-full blur-md animate-pulse" />
          
          <div className="relative">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 bg-white/20 rounded-lg shrink-0">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">
                  Welcome to Your Learning Journey! 🎯
                </h3>
                <p className="text-white/90 text-sm leading-relaxed">
                  Start by creating a new learning path. Click the <span className="font-bold">"Create New Path"</span> button above to explore how the platform generates personalized roadmaps just for you!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Button
                onClick={handleOk}
                size="lg"
                className="w-full bg-white text-primary hover:bg-white/90 font-bold shadow-lg h-11"
              >
                Got it! Let's explore
              </Button>
            </div>

            <p className="text-white/60 text-xs text-center mt-3">
              Click anywhere to dismiss
            </p>
          </div>

          {/* Arrow pointing to button */}
          <div className="absolute -top-3 right-12 w-6 h-6 bg-gradient-to-br from-primary to-blue-600 transform rotate-45 border-t-2 border-l-2 border-white/20" />
        </div>
      </div>
    </div>
  )
}
