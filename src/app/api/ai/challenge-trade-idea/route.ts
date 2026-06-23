import { coachResponse, jsonError } from "@/lib/aiCoach";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  if (!payload) {
    return jsonError("Missing trade idea payload.");
  }

  const feedback = await coachResponse({
    task: "Challenge this trade idea.",
    payload,
    mock: {
      source: "mock",
      summary: "The trade has a thesis, but the priced-in assumption and invalidation point need sharper definition.",
      missingVariables: ["Consensus positioning", "Catalyst timing", "Expected volatility or drawdown tolerance"],
      pricedInChallenge: "Ask why the catalyst is not already embedded in the entry price and current risk premium.",
      wrongWayTest: "Define the exact price, spread, yield, or data surprise that would prove the thesis wrong.",
      clearerExpression: "State the trade as a clean risk/reward: long or short asset, catalyst, target, stop, and why now.",
      nextAction: "Rewrite the thesis in one sentence and add a measurable invalidation trigger."
    }
  });

  return Response.json({ feedback });
}
