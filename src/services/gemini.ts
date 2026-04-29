import { GoogleGenAI } from "@google/genai";
import { IOTag, LogicResult, LoopTask } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateLogic(
  description: string,
  availableTags: IOTag[]
): Promise<LogicResult> {
  const tagsContext = availableTags.map(t => `- ${t.tag} (${t.type}): ${t.description}`).join('\n');

  const prompt = `
    You are a Senior RTU/PLC Logic Designer and SCADA Engineer with 20 years of experience in Oil & Gas and Power industries.
    Based on the following process description and I/O list, generate a production-ready logic design.

    PROCESS DESCRIPTION:
    "${description}"

    AVAILABLE I/O TAGS:
    ${tagsContext}

    GENERATE:
    1. A detailed structured pseudocode block (using professional PLC-style syntax).
    2. A list of critical safety interlocks (Permissives and Trips).
    3. Suggested alarm hierarchy (Critical, Warning, Event).
    4. A concise engineering summary explaining the control philosophy.
    5. A Cause & Effect (C&E) array mapping.

    FORMAT YOUR RESPONSE AS VALID JSON with these keys:
    {
      "pseudocode": string,
      "interlocks": string[],
      "alarms": string[],
      "explanation": string,
      "caeMatrix": [{ "cause": string, "effect": string, "condition": string }]
    }
    STRICTLY return ONLY the JSON. No conversational text.
  `;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    const text = response.text;
    // Clean potential markdown code blocks
    const cleanJson = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate logic via AI");
  }
}

export async function validateIOTags(tags: IOTag[]) {
  const prompt = `
    Analyze this RTU I/O List for errors like duplicate tags, missing descriptions, or suspicious scaling (min/max).
    I/O LIST:
    ${JSON.stringify(tags, null, 2)}

    GENERATE a list of issues in JSON format:
    [{ "severity": "error" | "warning", "message": string, "target": string, "category": "Configuration" | "Safety" | "Logic" }]
  `;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    const text = response.text;
    const cleanJson = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    return [];
  }
}

export async function generateLoopTasks(tags: IOTag[]): Promise<LoopTask[]> {
  const prompt = `
    As an Instrumentation & Control (I&C) Commissioning Engineer, generate a detailed Loop Check Procedure for each tag in this list.
    Provide:
    1. The exact expected value for testing (e.g., "Set calibrator to 12mA").
    2. The allowed engineering tolerance (e.g., "+/- 0.5% of span").
    3. A brief step-by-step test procedure.

    I/O LIST:
    ${JSON.stringify(tags, null, 2)}

    GENERATE a list in JSON format:
    [{ "tag": string, "expectedValue": string, "tolerance": string, "testProcedure": string }]
    STRICTLY return ONLY the JSON.
  `;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    const text = response.text;
    const cleanJson = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Gemini API Error (Loop Tasks):", error);
    return [];
  }
}
