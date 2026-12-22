import { Link } from "@tanstack/react-router";

import {
  EDUCATION_LEVELS,
  EXPERIENCE_RANGES,
  GOVERNORATES,
  RELOCATION_OPTIONS,
  WORK_PLACES,
  WORK_TYPES,
} from "@/lib/domain";
import type { FieldRule } from "@/lib/validation";

import { ChoiceField, FieldGrid, SelectField, TextAreaField, TextField } from "./fields";
import { FileUploadField } from "./FileUploadField";
import { SteppedForm, useSteppedForm } from "./SteppedForm";

const STEPS = [
  "البيانات الأساسية",
  "التعليم",
  "الخبرة والمهارات",
  "تفضيلات العمل",
  "المستندات",
] as const;

const INITIAL = {
  fullName: "",
  phone: "",
  email: "",
  birthDate: "",
  governorate: "",
  city: "",
  educationLevel: "",
  specialization: "",
  institution: "",
  qualification: "",
  experience: "",
  skills: "",
  fields: "",
  bio: "",
  workType: "",
  workPlace: "",
  salary: "",
  relocation: "",
};

type Key = keyof typeof INITIAL;

const DRAFT_ID = "seeker-registration";

const RULES: Partial<Record<Key, FieldRule>> = {
  fullName: { required: true, maxLength: 120 },
  phone: { required: true, kind: "phone" },
  email: { kind: "email" },
  birthDate: { required: true, kind: "birthDate" },
  governorate: { required: true },
  city: { required: true, maxLength: 80 },
  educationLevel: { required: true },
  experience: { required: true },
  skills: { required: true, maxLength: 600 },
  fields: { required: true, maxLength: 300 },
  bio: { maxLength: 1000 },
};

const STEP_FIELDS: readonly (readonly Key[])[] = [
  ["fullName", "phone", "email", "birthDate", "governorate", "city"],
  ["educationLevel", "specialization", "institution", "qualification"],
  ["experience", "skills", "fields", "bio"],
  ["workType", "workPlace", "salary", "relocation"],
  [],
];

export function SeekerRegistrationForm() {
  const { field, step, controls } = useSteppedForm(INITIAL, RULES, STEP_FIELDS, {
    draftId: DRAFT_ID,
  });

  return (
    <SteppedForm
      steps={STEPS}
      controls={controls}
      submitLabel="إنهاء التسجيل"
      doneTitle="اكتملت خطوات التسجيل"
      doneText="جميع الحقول المطلوبة مستوفاة. عند تفعيل الحسابات سيُنشأ ملفك المهني الخاص من هذه الخطوات نفسها."
      draftPrompt="وجدنا بيانات تسجيل غير مكتملة، هل تريد استكمالها؟"
      resumeLabel="استكمال التسجيل"
      freshLabel="بدء تسجيل جديد"
    >
      {step === 0 ? (
        <FieldGrid>
          <TextField
            label="الاسم الكامل"
            {...field("fullName")}
            autoComplete="name"
            className="sm:col-span-2"
          />
          <TextField
            label="رقم الهاتف"
            {...field("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            ltr
            placeholder="777123456"
            hint="يُستخدم للتواصل معك عند وجود فرصة مناسبة."
          />
          <TextField
            label="البريد الإلكتروني"
            {...field("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            ltr
            placeholder="name@example.com"
          />
          <TextField
            label="تاريخ الميلاد"
            {...field("birthDate")}
            type="date"
            autoComplete="bday"
            className="sm:col-span-2 sm:max-w-xs"
          />
          <SelectField
            label="المحافظة"
            {...field("governorate")}
            options={GOVERNORATES}
            placeholder="اختر المحافظة"
          />
          <TextField label="المدينة أو المديرية" {...field("city")} />
        </FieldGrid>
      ) : null}

      {step === 1 ? (
        <FieldGrid>
          <SelectField
            label="المستوى التعليمي"
            {...field("educationLevel")}
            options={EDUCATION_LEVELS}
            placeholder="اختر المستوى"
          />
          <TextField label="التخصص" {...field("specialization")} placeholder="مثال: محاسبة" />
          <TextField label="الجامعة أو المعهد" {...field("institution")} />
          <TextField
            label="المؤهل العلمي"
            {...field("qualification")}
            hint="اسم الشهادة أو المؤهل كما ورد في وثيقتك."
          />
        </FieldGrid>
      ) : null}

      {step === 2 ? (
        <FieldGrid>
          <SelectField
            label="سنوات الخبرة"
            {...field("experience")}
            options={EXPERIENCE_RANGES}
            placeholder="اختر المدة"
            className="sm:col-span-2 sm:max-w-xs"
          />
          <TextAreaField
            label="المهارات"
            {...field("skills")}
            rows={3}
            hint="افصل بين المهارات بفاصلة."
            className="sm:col-span-2"
          />
          <TextAreaField
            label="المجالات المهنية المطلوبة"
            {...field("fields")}
            rows={2}
            hint="المجالات التي ترغب في العمل فيها."
            className="sm:col-span-2"
          />
          <TextAreaField
            label="نبذة مهنية"
            {...field("bio")}
            rows={5}
            hint="بضعة أسطر عن خبرتك وما تبحث عنه."
            className="sm:col-span-2"
          />
        </FieldGrid>
      ) : null}

      {step === 3 ? (
        <div className="space-y-7">
          <ChoiceField label="نوع العمل المفضل" {...field("workType")} options={WORK_TYPES} />
          <ChoiceField label="مكان العمل المفضل" {...field("workPlace")} options={WORK_PLACES} />
          <ChoiceField
            label="الاستعداد للانتقال إلى محافظة أخرى"
            {...field("relocation")}
            options={RELOCATION_OPTIONS}
          />
          <TextField
            label="الراتب المتوقع"
            {...field("salary")}
            hint="اذكر المبلغ والعملة إن رغبت."
            className="sm:max-w-sm"
          />
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-9">
          <p className="text-muted-foreground">
            مستنداتك خاصة: لا تُنشر ولا تُتاح عبر روابط عامة. تُجهَّز الملفات على جهازك، وتُصغَّر
            الصور تلقائيًا دون المساس بوضوح الشهادات. تُحفظ الملفات مع المسودة على هذا الجهاز، ويظهر
            تنبيه بجانب أي ملف يتعذر حفظه لتعيد اختياره.
          </p>
          <FileUploadField
            kind="cv"
            draft={{ formId: DRAFT_ID, slot: "cv" }}
            label="السيرة الذاتية"
            hint="ملف PDF واحد. لا يُعدَّل ملف PDF حفاظًا على سلامته."
          />
          <FileUploadField
            kind="certificate"
            draft={{ formId: DRAFT_ID, slot: "certificates" }}
            label="الشهادات العلمية"
            hint="صور أو ملفات PDF. يمكنك اختيار أكثر من ملف."
            multiple
          />
          <FileUploadField
            kind="certificate"
            draft={{ formId: DRAFT_ID, slot: "training" }}
            label="شهادات الدورات التدريبية"
            hint="صور أو ملفات PDF. يمكنك اختيار أكثر من ملف."
            multiple
          />
          <FileUploadField
            kind="avatar"
            draft={{ formId: DRAFT_ID, slot: "avatar" }}
            label="الصورة الشخصية"
            hint="صورة واحدة واضحة للوجه. تُحوَّل إلى صيغة WebP بحجم مناسب."
          />
          <p className="text-sm text-muted-foreground">
            بإنهاء التسجيل فإنك تقرّ بالاطلاع على{" "}
            <Link to="/privacy" className="link-underline pb-0.5 font-medium text-blue">
              سياسة الخصوصية
            </Link>{" "}
            و
            <Link to="/terms" className="link-underline pb-0.5 font-medium text-blue">
              شروط الاستخدام
            </Link>
            .
          </p>
        </div>
      ) : null}
    </SteppedForm>
  );
}
