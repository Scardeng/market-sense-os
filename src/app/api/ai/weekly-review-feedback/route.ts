import { coachResponse, jsonError } from "@/lib/aiCoach";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  if (!payload) {
    return jsonError("Missing weekly review payload.");
  }

  const feedback = await coachResponse({
    task: "Generate weekly review feedback for a market sense training routine.",
    payload,
    mock: {
      source: "mock",
      summary: "The week shows good activity tracking; the next improvement is sharper falsification and cleaner trade expression.",
      missingVariables: ["Weakest asset class by repetition count", "Most common reverse-risk gap", "Follow-through on reviewed trades"],
      pricedInChallenge: "Review whether your strongest views were genuine variants from consensus or just restatements of market price action.",
      wrongWayTest: "For next week, every trade or view should include the data or price action that would change your mind.",
      clearerExpression: "Make each review item read as: observation, market implication, action for next week.",
      nextAction: "Pick one weak area and attach it to a daily drill for the next five sessions."
    }
  });

  return Response.json({ feedback });
}
