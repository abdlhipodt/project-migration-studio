// Domain vocabulary shared by forms, dashboards and (later) the database schema.
// Keep the ids stable: they are what the backend will store.

export const GOVERNORATES = [
  "أمانة العاصمة",
  "صنعاء",
  "عدن",
  "تعز",
  "الحديدة",
  "إب",
  "ذمار",
  "حضرموت",
  "المهرة",
  "شبوة",
  "أبين",
  "لحج",
  "الضالع",
  "البيضاء",
  "مأرب",
  "الجوف",
  "صعدة",
  "عمران",
  "حجة",
  "المحويت",
  "ريمة",
  "أرخبيل سقطرى",
] as const;

export const EDUCATION_LEVELS = [
  "أقل من الثانوية",
  "ثانوية عامة",
  "دبلوم",
  "بكالوريوس",
  "ماجستير",
  "دكتوراه",
] as const;

export const EXPERIENCE_RANGES = [
  "بدون خبرة",
  "أقل من سنة",
  "من سنة إلى 3 سنوات",
  "من 3 إلى 5 سنوات",
  "من 5 إلى 10 سنوات",
  "أكثر من 10 سنوات",
] as const;

export const WORK_TYPES = ["دوام كامل", "دوام جزئي", "عقد مؤقت", "تدريب", "عمل حر"] as const;
export const WORK_PLACES = ["حضوري", "عن بُعد", "مختلط"] as const;
export const RELOCATION_OPTIONS = ["نعم", "لا", "حسب الفرصة"] as const;

/** Private document kinds. `id` is stored; `upload` names the file rules in file-optimization. */
export const DOCUMENT_KINDS = [
  { id: "cv", label: "السيرة الذاتية", upload: "cv", single: true },
  { id: "certificate", label: "الشهادات العلمية", upload: "certificate", single: false },
  {
    id: "training_certificate",
    label: "شهادات الدورات التدريبية",
    upload: "certificate",
    single: false,
  },
  { id: "avatar", label: "الصورة الشخصية", upload: "avatar", single: true },
] as const;

export type DocumentKindId = (typeof DOCUMENT_KINDS)[number]["id"];

export const ORGANIZATION_TYPES = [
  "شركة خاصة",
  "جهة حكومية",
  "منظمة غير ربحية",
  "منشأة صغيرة أو ناشئة",
  "أخرى",
] as const;

export const URGENCY_LEVELS = ["عاجل", "خلال شهر", "غير مستعجل"] as const;

export const CANDIDATE_STATUSES = [
  { id: "new", label: "تسجيل جديد" },
  { id: "under_review", label: "قيد المراجعة" },
  { id: "needs_info", label: "يحتاج معلومات إضافية" },
  { id: "verified", label: "موثّق" },
  { id: "suitable", label: "مرشح مناسب" },
  { id: "referred", label: "أُحيل إلى صاحب عمل" },
  { id: "interview_scheduled", label: "مقابلة مجدولة" },
  { id: "interview_completed", label: "اكتملت المقابلة" },
  { id: "hired", label: "تم التوظيف" },
  { id: "not_selected", label: "لم يقع عليه الاختيار" },
  { id: "closed", label: "مغلق" },
] as const;

export const REQUEST_STATUSES = [
  { id: "new", label: "طلب جديد" },
  { id: "under_review", label: "قيد المراجعة" },
  { id: "searching", label: "جارٍ البحث عن مرشحين" },
  { id: "referred", label: "أُحيل مرشحون" },
  { id: "completed", label: "مكتمل" },
  { id: "closed", label: "مغلق" },
] as const;

export type CandidateStatusId = (typeof CANDIDATE_STATUSES)[number]["id"];
export type RequestStatusId = (typeof REQUEST_STATUSES)[number]["id"];
