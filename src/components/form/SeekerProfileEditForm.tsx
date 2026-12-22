import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Panel } from "@/components/dashboard/DashboardShell";
import { cta } from "@/components/site/cta";
import { Notice } from "@/components/site/PageShell";
import { authErrorMessage } from "@/lib/auth";
import { EDUCATION_LEVELS, EXPERIENCE_RANGES, GOVERNORATES } from "@/lib/domain";
import {
  PROFILE_FIELDS,
  PROFILE_FORM_RULES,
  profileToForm,
  updateCandidateProfile,
  type CandidateProfile,
  type ProfileFormValues,
} from "@/lib/seeker-data";
import { validateFields } from "@/lib/validation";

import { FieldGrid, SelectField, TextAreaField, TextField } from "./fields";

const SAVE_ERROR = "تعذر حفظ التعديلات. لم يتغير ملفك، حاول مرة أخرى.";
const NOT_FOUND_ERROR = "لا يوجد ملف مهني مرتبط بحسابك لتعديله. تواصل معنا لاستكمال إعداد الحساب.";
const FIX_ERRORS = "راجع الحقول المشار إليها ثم أعد الحفظ.";

/** Keeps a saved value that is not in the standard list selectable, so it is never lost on save. */
function withSaved(options: readonly string[], saved: string) {
  return saved && !options.includes(saved) ? [saved, ...options] : options;
}

/** Edits the signed-in seeker's existing candidate_profiles row; it never creates one. */
export function SeekerProfileEditForm({
  userId,
  profile,
}: {
  userId: string;
  profile: CandidateProfile;
}) {
  const queryClient = useQueryClient();
  const [saved] = useState(() => profileToForm(profile));
  const [values, setValues] = useState(saved);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileFormValues, string>>>({});
  const [done, setDone] = useState(false);

  const save = useMutation({
    mutationFn: (next: ProfileFormValues) => updateCandidateProfile(userId, next),
    onSuccess: async (row) => {
      // Show the saved row at once, then re-read it so the profile page and dashboard agree.
      queryClient.setQueryData(["candidate-profile", userId], row);
      setValues(profileToForm(row));
      setDone(true);
      await queryClient.invalidateQueries({ queryKey: ["candidate-profile", userId] });
    },
  });

  const field = (name: keyof ProfileFormValues) => ({
    value: values[name],
    required: Boolean(PROFILE_FORM_RULES[name]?.required),
    error: errors[name],
    onChange: (value: string) => {
      setValues((current) => ({ ...current, [name]: value }));
      setErrors((current) => {
        const { [name]: _removed, ...rest } = current;
        return rest;
      });
      setDone(false);
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (save.isPending) return;
    const found = validateFields(values, PROFILE_FORM_RULES, PROFILE_FIELDS);
    setErrors(found);
    setDone(false);
    save.reset();
    if (Object.keys(found).length > 0) return;
    save.mutate(values);
  };

  const hasErrors = Object.keys(errors).length > 0;
  const saveError = save.error
    ? save.error.message === "PROFILE_NOT_FOUND"
      ? NOT_FOUND_ERROR
      : authErrorMessage(save.error, SAVE_ERROR)
    : null;

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Panel title="البيانات الشخصية">
        <FieldGrid>
          <TextField label="تاريخ الميلاد" type="date" ltr {...field("birth_date")} />
          <SelectField
            label="المحافظة"
            options={withSaved(GOVERNORATES, saved.governorate)}
            {...field("governorate")}
          />
          <TextField label="المدينة أو المديرية" {...field("city")} />
        </FieldGrid>
      </Panel>

      <Panel title="التعليم">
        <FieldGrid>
          <SelectField
            label="المستوى التعليمي"
            options={withSaved(EDUCATION_LEVELS, saved.education)}
            {...field("education")}
          />
          <TextField label="التخصص" placeholder="مثال: محاسبة" {...field("specialization")} />
        </FieldGrid>
      </Panel>

      <Panel title="الخبرة وتفضيلات العمل">
        <FieldGrid>
          <SelectField
            label="الخبرة"
            options={withSaved(EXPERIENCE_RANGES, saved.experience)}
            {...field("experience")}
          />
          <TextField label="المجال المهني المطلوب" {...field("desired_field")} />
          <TextField label="مكان العمل المطلوب" {...field("desired_location")} />
          <TextAreaField
            label="المهارات"
            hint="افصل بين المهارات بفاصلة، مثال: محاسبة، إكسل، خدمة العملاء."
            rows={3}
            className="sm:col-span-2"
            {...field("skills")}
          />
          <TextAreaField label="نبذة مهنية" rows={5} className="sm:col-span-2" {...field("bio")} />
        </FieldGrid>
      </Panel>

      <div className="border-t border-navy/20 pt-6">
        {hasErrors ? (
          <p role="alert" className="mb-4 text-sm font-medium text-destructive">
            {FIX_ERRORS}
          </p>
        ) : null}
        {saveError ? (
          <p
            role="alert"
            className="mb-4 border-s-2 border-destructive bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-destructive"
          >
            {saveError}
          </p>
        ) : null}
        {done ? (
          <div role="status" className="mb-4">
            <Notice>تم حفظ التعديلات في ملفك المهني بنجاح.</Notice>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={save.isPending}
            className={`${cta("primary", "lg")} disabled:opacity-60`}
          >
            {save.isPending ? "جارٍ الحفظ…" : "حفظ التعديلات"}
          </button>
          <Link to="/seeker/profile" className={cta("outline", "lg")}>
            {done ? "عرض الملف المهني" : "إلغاء"}
          </Link>
        </div>
      </div>
    </form>
  );
}
