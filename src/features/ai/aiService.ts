export interface AIExplanation {
  intuition: string;
  behavior: string;
  variables: string;
  realWorld: string;
}

function buildPrompt(
  raw: string,
  variables: string[],
  expression: string,
): string {
  const variableSection = variables.length
    ? `Variables: ${variables.join(", ")}`
    : "No free variables (only x)";

  return `
Equation: ${raw}
Normalized: ${expression}
${variableSection}

Return ONLY valid JSON in this exact format:

{
  "intuition": "",
  "behavior": "",
  "variables": "",
  "realWorld": ""
}
`.trim();
}

const EMPTY_RESPONSE: AIExplanation = {
  intuition: "",
  behavior: "",
  variables: "",
  realWorld: "",
};

export async function explainEquation(
  raw: string,
  variables: string[],
  expression: string,
): Promise<AIExplanation> {
  try {
    const apiBase = import.meta.env.VITE_API_BASE_URL?.trim() || "";

    if (!apiBase) {
      console.warn("[AI] VITE_API_BASE_URL is not configured.");

      return {
        ...EMPTY_RESPONSE,
        intuition:
          "AI service is not configured. Set VITE_API_BASE_URL in your environment variables.",
      };
    }

    const response = await fetch(`${apiBase}/api/explain`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: buildPrompt(raw, variables, expression),
      }),
    });

    if (!response.ok) {
      let errorMessage = `API Error: ${response.status}`;

      try {
        const errorData = await response.json();
        errorMessage = errorData?.error || errorData?.message || errorMessage;
      } catch {
        // ignore json parse errors
      }

      throw new Error(errorMessage);
    }

    const data = await response.json();

    console.log("[AI] Response:", data);

    return {
      intuition: data?.intuition ?? "",
      behavior: data?.behavior ?? "",
      variables: data?.variables ?? "",
      realWorld: data?.realWorld ?? "",
    };
  } catch (error) {
    console.error("[AI] Explanation failed:", error);

    return {
      ...EMPTY_RESPONSE,
      intuition:
        "Unable to generate an AI explanation right now. Please check that the backend server is running and correctly configured.",
    };
  }
}
