import { GoogleGenAI, Type } from "@google/genai";
import { MAX_AUDIO_BYTES } from "@/lib/types";

const SYSTEM =
  "Audio is a doctor–patient consultation in mixed Kazakh and Russian. Transcribe verbatim. " +
  "Fill fields in Kazakh using ONLY what was said. Never invent diagnoses, drugs, doses or findings. " +
  "If something was not discussed write 'Айтылмады'. " +
  "patient_memo_kk is a short patient memo in Kazakh, patient_memo_ru is the same memo in Russian; both only from what the doctor said.";

const FIELDS = [
  "transcript",
  "complaints",
  "anamnesis",
  "examination",
  "preliminary_conclusion",
  "recommendations",
  "patient_memo_kk",
  "patient_memo_ru",
] as const;

const schema = {
  type: Type.OBJECT,
  properties: Object.fromEntries(FIELDS.map((f) => [f, { type: Type.STRING }])),
  required: [...FIELDS],
  propertyOrdering: [...FIELDS],
};

function err(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model) {
    return err("Сервер бапталмаған: GEMINI_API_KEY немесе GEMINI_MODEL жоқ.", 500);
  }

  let file: File;
  try {
    const form = await request.formData();
    const f = form.get("audio");
    if (!(f instanceof File)) return err("Аудио файл табылмады.", 400);
    file = f;
  } catch {
    return err("Сұранысты оқу мүмкін болмады. Файл тым үлкен болуы мүмкін (макс. 4 МБ).", 400);
  }

  if (file.size === 0) return err("Аудио бос. Қайта жазып көріңіз.", 400);
  if (file.size > MAX_AUDIO_BYTES) {
    return err("Аудио файл тым үлкен (макс. 4 МБ). Қысқарақ жазба жүктеңіз.", 413);
  }

  const mimeType = (file.type || "audio/webm").split(";")[0];

  try {
    const ai = new GoogleGenAI({ apiKey });
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const res = await ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType, data: base64 } },
            { text: "Process this consultation recording." },
          ],
        },
      ],
      config: {
        systemInstruction: SYSTEM,
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.2,
      },
    });

    const text = res.text;
    if (!text) return err("Нәтиже бос. Аудиода сөз естілмеген болуы мүмкін.", 422);
    const data = JSON.parse(text) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const f of FIELDS) {
      out[f] = typeof data[f] === "string" && data[f].trim() ? (data[f] as string) : "Айтылмады";
    }
    if (out.transcript === "Айтылмады") {
      return err("Нәтиже бос. Аудиода сөз естілмеген болуы мүмкін.", 422);
    }
    return Response.json(out);
  } catch (e) {
    // Never log the key; log only the error message.
    console.error("Gemini error:", e instanceof Error ? e.message.replaceAll(apiKey, "***") : "unknown");
    return err("ЖИ сервисінде қате шықты. Сәлден соң қайталап көріңіз.", 502);
  }
}
