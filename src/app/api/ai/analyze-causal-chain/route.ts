import { coachResponse, jsonError } from "@/lib/aiCoach";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  if (!payload) {
    return jsonError("Missing causal chain payload.");
  }

  const feedback = await coachResponse({
    task: "Analyze this causal chain.",
    payload,
    mock: {
      source: "mock",
      summary: "The chain has a useful direction, but it needs tighter links from event to variable to asset reaction.",
      missingVariables: ["Policy reaction function", "Positioning and consensus expectations", "Time horizon for the asset move"],
      pricedInChallenge: "Separate what is new in the headline from what the market already expected before the move.",
      wrongWayTest: "Name the price level, data print, or cross-asset signal that would invalidate this chain.",
      clearerExpression: "Express the idea as: event changes variable, variable reprices asset, trade works if consensus is behind.",
      nextAction: "Add one sentence on what is already priced and one reverse-risk trigger."
    }
  });

  return Response.json({ feedback });
}
