import { useState } from "react";

import { ChoiceField, TextAreaField } from "@/components/form/fields";
import { cta } from "@/components/site/cta";

const OUTCOMES = ["مناسب", "يحتاج مقابلة ثانية", "غير مناسب"] as const;

/** Employer feedback after an interview. Disabled until a candidate has been referred. */
export function InterviewFeedbackForm() {
  const [outcome, setOutcome] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <fieldset disabled className="space-y-6 opacity-60">
        <legend className="sr-only">ملاحظات المقابلة</legend>
        <ChoiceField
          label="نتيجة المقابلة"
          required
          value={outcome}
          onChange={setOutcome}
          options={OUTCOMES}
        />
        <TextAreaField label="ملاحظات" value={notes} onChange={setNotes} rows={4} />
        <button type="submit" className={cta("primary", "md")}>
          إرسال الملاحظات
        </button>
      </fieldset>
      <p className="mt-4 text-sm text-muted-foreground">
        يُفعَّل هذا النموذج لكل مرشح يُحال إلى جهتكم بعد إجراء المقابلة.
      </p>
    </form>
  );
}
