import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { useCandidateProfile } from "@/components/dashboard/useSeekerData";
import { cta } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage } from "@/lib/auth";

import {
  EDUCATION_LEVELS,
  EXPERIENCE_RANGES,
  GOVERNORATES,
  RELOCATION_OPTIONS,
  WORK_PLACES,
  WORK_TYPES,
} from "@/lib/domain";
import { profileCompletion } from "@/lib/seeker-data";
import {
  REGISTRATION_DRAFT_ID,
  REGISTRATION_SLOTS,
  uploadPendingDraftDocuments,
  type PendingDocument,
  type RegistrationSlot,
} from "@/lib/seeker-documents";
import {
  RegistrationError,
  saveRegistrationForAccount,
  signUpSeeker,
} from "@/lib/seeker-registration";
import { isValidEmail, MESSAGES, type FieldRule } from "@/lib/validation";

import { ChoiceField, FieldGrid, SelectField, TextAreaField, TextField } from "./fields";
import { FileUploadField, type PreparedFile } from "./FileUploadField";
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

const DRAFT_ID = REGISTRATION_DRAFT_ID;

const MIN_PASSWORD_LENGTH = 8;
const UPLOAD_ERROR =
  "حُفظت بياناتك في حسابك، لكن تعذر رفع المستندات. ملفاتك ما زالت محفوظة على هذا الجهاز، أعد المحاولة.";
const SUBMIT_ERROR = "تعذر إتمام التسجيل. بياناتك ما زالت محفوظة على هذا الجهاز، حاول مرة أخرى.";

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
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { status, user, profile, error: accountError, refresh } = useAuth();
  const savedProfile = useCandidateProfile();
  const signedIn = status === "signed_in";
  // The password stays in memory only; it is never part of the draft.
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  // Prepared files per upload field, including any the device draft could not keep.
  const prepared = useRef<Partial<Record<RegistrationSlot, { files: PreparedFile[]; busy: boolean }>>>(
    {},
  );
  const collect = (slot: RegistrationSlot) => (files: PreparedFile[], busy: boolean) => {
    prepared.current[slot] = { files, busy };
  };

  /** Sends the documents to the account's private storage. The draft keeps them until it succeeds. */
  const uploadDocuments = async (accountId: string) => {
    const extra: PendingDocument[] = [];
    for (const slot of Object.keys(REGISTRATION_SLOTS) as RegistrationSlot[]) {
      for (const file of prepared.current[slot]?.files ?? []) {
        extra.push({
          id: file.id,
          kind: REGISTRATION_SLOTS[slot],
          fileName: file.name,
          file: file.blob,
        });
      }
    }
    try {
      await uploadPendingDraftDocuments(accountId, extra);
    } catch {
      throw new RegistrationError(UPLOAD_ERROR);
    }
  };

  // A new account is created from the email, so it is required until someone is signed in.
  const rules = useMemo<Partial<Record<Key, FieldRule>>>(
    () => (signedIn ? RULES : { ...RULES, email: { required: true, kind: "email" } }),
    [signedIn],
  );

  const submit = async (values: Record<Key, string>) => {
    setSubmitError(null);
    setBusy(true);
    try {
      if (status === "loading") {
        throw new RegistrationError("ما زلنا نتحقق من حالة الدخول. انتظر لحظة ثم أعد المحاولة.");
      }
      if (Object.values(prepared.current).some((slot) => slot?.busy)) {
        throw new RegistrationError("ما زال تجهيز بعض الملفات جاريًا. انتظر اكتماله ثم أعد المحاولة.");
      }
      if (signedIn) {
        if (!user || !profile) {
          throw new RegistrationError(accountError ?? "تعذر قراءة بيانات الحساب. أعد المحاولة.");
        }
        await saveRegistrationForAccount(profile, values);
        await uploadDocuments(profile.id);
        await refresh();
        await navigate({ to: "/seeker" });
        void queryClient.invalidateQueries({ queryKey: ["candidate-profile", user.id] });
        return;
      }

      if (!isValidEmail(values.email.trim())) {
        throw new RegistrationError("أدخل بريدك الإلكتروني في الخطوة الأولى لإنشاء الحساب.");
      }
      if (password.length < MIN_PASSWORD_LENGTH) {
        setPasswordError(MESSAGES.password);
        throw new RegistrationError("اختر كلمة مرور من ثمانية أحرف على الأقل لإنشاء حسابك.");
      }
      const { hasSession } = await signUpSeeker(
        values,
        password,
        `${window.location.origin}/login`,
      );
      setPassword("");
      if (!hasSession) {
        setConfirmEmail(values.email.trim());
        setBusy(false);
        return "keep-draft";
      }
      const result = await refresh();
      if (!result.profile) {
        throw new RegistrationError(result.error ?? "تعذر تجهيز بيانات الحساب. أعد المحاولة.");
      }
      await saveRegistrationForAccount(result.profile, values);
      await uploadDocuments(result.profile.id);
      await navigate({ to: "/seeker" });
      return;
    } catch (cause) {
      setBusy(false);
      setSubmitError(
        cause instanceof RegistrationError ? cause.message : authErrorMessage(cause, SUBMIT_ERROR),
      );
      throw cause;
    }
  };

  const { field, step, controls } = useSteppedForm(INITIAL, rules, STEP_FIELDS, {
    draftId: DRAFT_ID,
    submit,
  });

  if (signedIn && profile && profile.account_type !== "job_seeker") {
    return (
      <div className="border-t-2 border-teal bg-card px-5 py-8 sm:px-10 sm:py-12">
        <h2 className="text-2xl leading-[1.5] font-medium text-navy">
          أنت مسجّل الدخول بحساب صاحب عمل
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground">
          هذا التسجيل مخصص للباحثين عن عمل، ونوع الحساب ثابت بعد إنشائه. للتسجيل كباحث عن عمل سجّل
          الخروج أولًا ثم أنشئ حسابًا ببريد إلكتروني آخر.
        </p>
        <Link to="/employer" className={`mt-8 ${cta("primary")}`}>
          الانتقال إلى لوحة حسابي
        </Link>
      </div>
    );
  }

  if (
    !busy &&
    !submitError &&
    signedIn &&
    savedProfile.data &&
    profileCompletion(savedProfile.data).filled > 0
  ) {
    return (
      <div className="border-t-2 border-teal bg-card px-5 py-8 sm:px-10 sm:py-12">
        <h2 className="text-2xl leading-[1.5] font-medium text-navy">لديك ملف مهني بالفعل</h2>
        <p className="mt-3 max-w-xl text-muted-foreground">
          لكل حساب ملف مهني واحد. يمكنك متابعة ملفك من لوحة الحساب أو تعديل بياناته.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link to="/seeker" className={cta("primary")}>
            لوحة المتابعة
          </Link>
          <Link to="/seeker/profile/edit" className={cta("outline")}>
            تعديل الملف المهني
          </Link>
        </div>
      </div>
    );
  }

  if (confirmEmail) {
    return (
      <div className="border-t-2 border-teal bg-card px-5 py-8 sm:px-10 sm:py-12">
        <h2 className="text-2xl leading-[1.5] font-medium text-navy">بقيت خطوة: تأكيد البريد</h2>
        <p className="mt-3 max-w-xl text-muted-foreground">
          إذا لم يكن البريد <span dir="ltr">{confirmEmail}</span> مسجلًا، فستصلك رسالة لتأكيد
          الحساب. افتحها ثم سجّل الدخول، وسيُنشأ ملفك المهني من البيانات التي أدخلتها وتنتقل إلى
          لوحة حسابك، وتُرفع مستنداتك المحفوظة على هذا الجهاز إلى حسابك الخاص عند دخولك منه. إذا
          كان لديك حساب بالفعل، استخدم تسجيل الدخول أو استعادة كلمة المرور.
        </p>
        <Notice className="mt-6">
          مسودتك ما زالت محفوظة على هذا الجهاز إلى أن تكتمل الخطوة.
        </Notice>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link to="/login" className={cta("primary")}>
            تسجيل الدخول
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmEmail(null);
              controls.restart();
            }}
            className={cta("outline")}
          >
            العودة إلى النموذج
          </button>
        </div>
      </div>
    );
  }

  return (
    <SteppedForm
      submitError={submitError}
      steps={STEPS}
      controls={controls}
      submitLabel="إنهاء التسجيل"
      doneTitle="تم حفظ تسجيلك"
      doneText="حُفظ ملفك المهني في حسابك. جارٍ الانتقال إلى لوحة حسابك."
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
          {signedIn ? null : (
            <TextField
              label="البريد الإلكتروني"
              {...field("email")}
              type="email"
              inputMode="email"
              autoComplete="email"
              ltr
              placeholder="name@example.com"
              hint="تسجّل به الدخول إلى حسابك."
            />
          )}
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
          <Notice>
            {signedIn
              ? "تُرفع المستندات إلى حسابك الخاص عند إنهاء التسجيل، ولا تُحذف من هذا الجهاز إلا بعد نجاح رفعها."
              : "تُرفع المستندات إلى حسابك الخاص بعد تأكيد بريدك وتسجيل الدخول من هذا الجهاز، وتبقى محفوظة عليه إلى أن يكتمل رفعها."}
          </Notice>
          <FileUploadField
            kind="cv"
            draft={{ formId: DRAFT_ID, slot: "cv" }}
            onFilesChange={collect("cv")}
            uploadsOnSubmit
            label="السيرة الذاتية"
            hint="ملف PDF واحد. لا يُعدَّل ملف PDF حفاظًا على سلامته."
          />
          <FileUploadField
            kind="certificate"
            draft={{ formId: DRAFT_ID, slot: "certificates" }}
            onFilesChange={collect("certificates")}
            uploadsOnSubmit
            label="الشهادات العلمية"
            hint="صور أو ملفات PDF. يمكنك اختيار أكثر من ملف."
            multiple
          />
          <FileUploadField
            kind="certificate"
            draft={{ formId: DRAFT_ID, slot: "training" }}
            onFilesChange={collect("training")}
            uploadsOnSubmit
            label="شهادات الدورات التدريبية"
            hint="صور أو ملفات PDF. يمكنك اختيار أكثر من ملف."
            multiple
          />
          <FileUploadField
            kind="avatar"
            draft={{ formId: DRAFT_ID, slot: "avatar" }}
            onFilesChange={collect("avatar")}
            uploadsOnSubmit
            label="الصورة الشخصية"
            hint="صورة واحدة واضحة للوجه. تُحوَّل إلى صيغة WebP بحجم مناسب."
          />
          {signedIn ? null : (
            <TextField
              label="كلمة المرور لحسابك الجديد"
              value={password}
              onChange={(value) => {
                setPassword(value);
                setPasswordError(undefined);
              }}
              error={passwordError}
              required
              type="password"
              autoComplete="new-password"
              ltr
              hint="ثمانية أحرف على الأقل. لا تُحفظ كلمة المرور في المسودة."
              className="sm:max-w-sm"
            />
          )}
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
