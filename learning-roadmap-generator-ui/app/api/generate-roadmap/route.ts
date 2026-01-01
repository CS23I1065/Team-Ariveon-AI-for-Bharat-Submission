import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { topic, level, duration, goal } = body

    // Validate required fields
    if (!topic || !level) {
      return NextResponse.json({ error: "Topic and level are required" }, { status: 400 })
    }

    // Get the external API URL from environment variable
    //const externalApiUrl = process.env.EXTERNAL_API_URL
    const externalApiUrl = "http://localhost:5678/webhook/gen-ds"
    if (!externalApiUrl) {
      // If no external API is configured, return a mock response for development
      console.log("[v0] No EXTERNAL_API_URL configured, returning mock data")

      const mockRoadmap = generateMockRoadmap(topic, level, duration || 8)
      return NextResponse.json({ roadmap: mockRoadmap })
    }

    // Call the external API
    const response = await fetch(externalApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ topic, level, duration, goal }),
    })

    if (!response.ok) {
      throw new Error(`External API returned ${response.status}`)
    }

    const data = await response.json()

// If n8n returns an array, wrap it
    if (Array.isArray(data)) {
      console.log("FINAL DATA SENT TO UI:", data)

      return NextResponse.json({ roadmap: data })
    }

    // If already wrapped, pass through
    console.log("FINAL DATA SENT TO UI:", data)

    return NextResponse.json(data)

  } catch (error) {
    console.error("[v0] Error generating roadmap:", error)
    return NextResponse.json({ error: "Failed to generate roadmap" }, { status: 500 })
  }
}

// Mock data generator for development/demo purposes
function generateMockRoadmap(topic: string, level: string, weeks: number) {
  const difficulties: Array<"Easy" | "Medium" | "Hard"> = ["Easy", "Medium", "Hard"]
  const roadmap = []

  for (let i = 1; i <= Math.min(weeks, 12); i++) {
    roadmap.push({
      week: i,
      title: `${topic} - Week ${i} Focus`,
      concepts: [`Core concept ${i} for ${topic}`, `${level} level technique ${i}`, `Practical application ${i}`],
      outcomes: [`Understand fundamental principles`, `Build hands-on projects`, `Apply knowledge to real scenarios`],
      difficulty: difficulties[Math.floor(Math.random() * difficulties.length)],
    })
  }

  return roadmap
}
