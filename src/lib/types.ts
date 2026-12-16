export type Fields = {
  transcript: string;
  complaints: string;
  anamnesis: string;
  examination: string;
  preliminary_conclusion: string;
  recommendations: string;
  patient_memo_kk: string;
  patient_memo_ru: string;
};

export type RecordStatus = "draft" | "confirmed";

export type ConsultRecord = Fields & {
  id: string;
  createdAt: string;
  status: RecordStatus;
  patientName?: string;
};

export const FIELD_LABELS: Record<Exclude<keyof Fields, "transcript">, string> = {
  complaints: "Шағымдар",
  anamnesis: "Анамнез",
  examination: "Объективті тексеру",
  preliminary_conclusion: "Алдын ала қорытынды",
  recommendations: "Ұсыныстар",
  patient_memo_kk: "Науқасқа жадынама (қазақша)",
  patient_memo_ru: "Памятка пациенту (русский)",
};

export const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
export const MAX_RECORD_SECONDS = 180;
