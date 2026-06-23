export type AiFeedback = {
  source: "mock" | "openai";
  summary: string;
  missingVariables: string[];
  pricedInChallenge: string;
  wrongWayTest: string;
  clearerExpression: string;
  nextAction: string;
};

type CoachRequest = {
  task: string;
  payload: unknown;
  mock: AiFeedback;
};

const systemPrompt = `
You are the AI Coach layer for Market Sense OS, a market sense training dashboard.
Keep feedback concise, structured, and actionable.
Always identify missing market variables, challenge whether the view is already priced in,
ask what price or data would prove the user wrong, and suggest a clearer market expression.
Return only valid JSON matching the requested schema.
`;

export async function coachResponse({ task, payload, mock }: CoachRequest): Promise<AiFeedback> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return mock;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
        input: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: JSON.stringify({
              task,
              payload,
              schema: {
                source: "openai",
                summary: "string",
                missingVariables: ["string", "string"],
                pricedInChallenge: "string",
                wrongWayTest: "string",
                clearerExpression: "string",
                nextAction: "string"
              }
            })
          }
        ],
        text: {
          format: {
            type: "json_object"
          }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed with ${response.status}`);
    }

    const data = await response.json();
    const outputText = data.output_text ?? data.output?.[0]?.content?.[0]?.text;
    if (!outputText) {
      throw new Error("OpenAI response did not include text output.");
    }

    const parsed = JSON.parse(outputText) as Partial<AiFeedback>;
    return {
      source: "openai",
      summary: parsed.summary ?? mock.summary,
      missingVariables: parsed.missingVariables?.length ? parsed.missingVariables : mock.missingVariables,
      pricedInChallenge: parsed.pricedInChallenge ?? mock.pricedInChallenge,
      wrongWayTest: parsed.wrongWayTest ?? mock.wrongWayTest,
      clearerExpression: parsed.clearerExpression ?? mock.clearerExpression,
      nextAction: parsed.nextAction ?? mock.nextAction
    };
  } catch (error) {
    console.error(error);
    return mock;
  }
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
