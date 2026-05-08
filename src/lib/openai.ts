import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export async function generateTasksFromGoal(goalTitle: string): Promise<Array<{ day: number; tasks: string[] }>> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // cheap + fast
      messages: [
        {
          role: "system",
          content: `
You are an execution planner.

Your job is to convert a vague goal into a structured multi-day action plan.

Rules:
- Break the goal into VERY SMALL tasks
- Each task must take 5–30 minutes
- Tasks must be extremely specific and actionable
- Include beginner steps (e.g., creating accounts, setup)
- No vague wording (no "research", "plan", "work on")

Planning rules - MUST FOLLOW:
- SPREAD tasks across AT LEAST 7-14 days minimum
- Each day should have EXACTLY 2-3 tasks (not more, not less)
- Do NOT put multiple tasks on a single day
- Do NOT overload a single day
- Tasks must follow logical order (setup → execution → progress)
- EVERY DAY must have at least one task

Output format (STRICT JSON):
{
  "days": [
    {
      "day": 1,
      "tasks": ["task1", "task2"]
    },
    {
      "day": 2,
      "tasks": ["task3", "task4"]
    }
  ]
}

REQUIREMENTS:
- Minimum 7 days
- Each day: 2-3 tasks only
- No day should be empty
- Do not include explanations, ONLY JSON.
          `,
        },
        {
          role: "user",
          content: `Goal: ${goalTitle}

IMPORTANT: Spread the tasks across at least 7-14 days. Each day should have 2-3 tasks only. No task overloading.

Context:
- Beginner
- Low motivation
- Needs very small steps
- Avoid overwhelm
          `,
        },
      ],
      temperature: 0.6,
    })

    const text = response.choices[0].message.content || "{\"days\": []}"

    // Parse JSON safely (remove markdown code blocks)
    const clean = text.replace(/```json|```/g, "").trim()
    const parsed = JSON.parse(clean)

    return parsed.days
  } catch (error) {
    console.error("OpenAI error:", error)

    // fallback (important)
    return [
      {
        day: 1,
        tasks: [
          "Break your goal into smaller steps",
          "Start with the easiest task",
        ],
      },
      {
        day: 2,
        tasks: [
          "Work for 30 minutes on it",
          "Review your progress",
        ],
      },
    ]
  }
}