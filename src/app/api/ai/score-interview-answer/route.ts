import { coachResponse, jsonError } from "@/lib/aiCoach";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  if (!payload) {
    return jsonError("Missing interview answer payload.");
  }

  const feedback = await coachResponse({
    task: "Score this market interview answer.",
    payload,
    mock: {
      source: "mock",
      summary: "The answer is directionally useful, but it should lead with a cleaner headline and tighter evidence.",
      missingVariables: ["Starting market levels", "Main counterargument", "Asset-specific implication"],
      pricedInChallenge: "Make clear what the market already knows versus the insight you are adding.",
      wrongWayTest: "Say what data point or market move would make you change your answer.",
      clearerExpression: "Use a three-part structure: headline view, evidence, implication with risk.",
      nextAction: "Rewrite the opening in one sentence before adding details."
    }
  });

  return Response.json({ feedback });
}
