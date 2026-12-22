import {
  EXPERIENCE_RANGES,
  GOVERNORATES,
  ORGANIZATION_TYPES,
  URGENCY_LEVELS,
  WORK_PLACES,
} from "@/lib/domain";
import type { FieldRule } from "@/lib/validation";

import { ChoiceField, FieldGrid, SelectField, TextAreaField, TextField } from "./fields";
import { SteppedForm, useSteppedForm } from "./SteppedForm";

const STEPS = ["الجهة والتواصل", "الوظيفة المطلوبة", "ظروف العمل"] as const;

const INITIAL = {
  orgName: "",
  orgType: "",
  contactName: "",
  phone: "",
  email: "",
  location: "",
  jobTitle: "",
  count: "",
  description: "",
  qualifications: "",
  experience: "",
  skills: "",
  workLocation: "",
  workPlace: "",
  hours: "",
  salary: "",
  startDate: "",
  urgency: "",
  notes: "",
};

type Key = keyof typeof INITIAL;

// Only what JISR needs to call back is required; everything else may not apply to a request.
const RULES: Partial<Record<Key, FieldRule>> = {
  orgName: { required: true, maxLength: 160 },
  contactName: { required: true, maxLength: 120 },
  phone: { required: true, kind: "phone" },
  email: { kind: "email" },
  jobTitle: { required: true, maxLength: 160 },
  count: { kind: "count" },
  description: { maxLength: 2000 },
  qualifications: { maxLength: 1000 },
  skills: { maxLength: 600 },
  notes: { maxLength: 1000 },
};

const STEP_FIELDS: readonly (readonly Key[])[] = [
  ["orgName", "orgType", "contactName", "phone", "email", "location"],
  ["jobTitle", "count", "description", "qualifications", "experience", "skills"],
  ["workLocation", "workPlace", "hours", "salary", "startDate", "urgency", "notes"],
];

export function StaffRequestForm() {
  const { field, step, controls } = useSteppedForm(INITIAL, RULES, STEP_FIELDS, {
    draftId: "staff-request",
  });

  return (
    <SteppedForm
      steps={STEPS}
      controls={controls}
      submitLabel="إنهاء الطلب"
      doneTitle="اكتملت خطوات الطلب"
      doneText="جميع الحقول المطلوبة مستوفاة. عند تفعيل الإرسال سيصل طلبكم إلى فريق جسر لمراجعته والتواصل معكم."
      draftPrompt="وجدنا بيانات طلب غير مكتملة، هل تريد استكمالها؟"
      resumeLabel="استكمال الطلب"
      freshLabel="بدء طلب جديد"
    >
      {step === 0 ? (
        <FieldGrid>
          <TextField
            label="اسم الجهة"
            {...field("orgName")}
            autoComplete="organization"
            className="sm:col-span-2"
          />
          <SelectField
            label="نوع الجهة"
            {...field("orgType")}
            options={ORGANIZATION_TYPES}
            placeholder="اختر النوع"
          />
          <SelectField
            label="موقع الجهة"
            {...field("location")}
            options={GOVERNORATES}
            placeholder="اختر المحافظة"
          />
          <TextField
            label="اسم مسؤول التواصل"
            {...field("contactName")}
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
        </FieldGrid>
      ) : null}

      {step === 1 ? (
        <FieldGrid>
          <TextField label="المسمى الوظيفي" {...field("jobTitle")} />
          <TextField
            label="عدد الموظفين المطلوب"
            {...field("count")}
            inputMode="numeric"
            ltr
            placeholder="1"
          />
          <TextAreaField
            label="وصف الوظيفة"
            {...field("description")}
            rows={4}
            hint="المهام الأساسية وطبيعة العمل."
            className="sm:col-span-2"
          />
          <TextAreaField
            label="المؤهلات المطلوبة"
            {...field("qualifications")}
            rows={3}
            className="sm:col-span-2"
          />
          <SelectField
            label="الخبرة المطلوبة"
            {...field("experience")}
            options={EXPERIENCE_RANGES}
            placeholder="اختر المدة"
          />
          <TextField
            label="المهارات المطلوبة"
            {...field("skills")}
            hint="افصل بين المهارات بفاصلة."
          />
        </FieldGrid>
      ) : null}

      {step === 2 ? (
        <div className="space-y-7">
          <FieldGrid>
            <TextField
              label="مكان العمل"
              {...field("workLocation")}
              hint="المحافظة والمدينة أو الفرع."
            />
            <TextField label="ساعات العمل" {...field("hours")} placeholder="مثال: 8 ص – 4 م" />
            <TextField
              label="الراتب أو المزايا"
              {...field("salary")}
              hint="يمكن ذكر نطاق تقريبي أو تركه فارغًا."
            />
            <TextField label="تاريخ البدء المتوقع" {...field("startDate")} type="date" />
          </FieldGrid>
          <ChoiceField label="طبيعة الحضور" {...field("workPlace")} options={WORK_PLACES} />
          <ChoiceField label="مدى الاستعجال" {...field("urgency")} options={URGENCY_LEVELS} />
          <TextAreaField label="ملاحظات إضافية" {...field("notes")} rows={4} />
        </div>
      ) : null}
    </SteppedForm>
  );
}
