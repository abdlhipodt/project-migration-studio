import { useState } from "react";

import { FieldGrid, SelectField, TextField } from "@/components/form/fields";
import {
  CANDIDATE_STATUSES,
  EDUCATION_LEVELS,
  EXPERIENCE_RANGES,
  GOVERNORATES,
} from "@/lib/domain";

const EMPTY = {
  query: "",
  status: "",
  governorate: "",
  education: "",
  specialization: "",
  experience: "",
  skills: "",
  field: "",
};

/** Search and filters for the staff-only candidate list. Never rendered for employers. */
export function CandidateFilters() {
  const [filters, setFilters] = useState(EMPTY);
  const bind = (name: keyof typeof EMPTY) => ({
    value: filters[name],
    onChange: (value: string) => setFilters((previous) => ({ ...previous, [name]: value })),
    hideMarker: true,
  });
  const active = Object.values(filters).filter(Boolean).length;

  return (
    <form role="search" onSubmit={(event) => event.preventDefault()}>
      <FieldGrid className="lg:grid-cols-4">
        <TextField
          label="بحث"
          {...bind("query")}
          placeholder="الاسم أو رقم الهاتف"
          className="sm:col-span-2"
        />
        <SelectField
          label="الحالة"
          {...bind("status")}
          options={CANDIDATE_STATUSES.map((status) => status.label)}
          placeholder="كل الحالات"
        />
        <SelectField
          label="المحافظة"
          {...bind("governorate")}
          options={GOVERNORATES}
          placeholder="كل المحافظات"
        />
        <SelectField
          label="المستوى التعليمي"
          {...bind("education")}
          options={EDUCATION_LEVELS}
          placeholder="كل المستويات"
        />
        <TextField label="التخصص" {...bind("specialization")} />
        <SelectField
          label="الخبرة"
          {...bind("experience")}
          options={EXPERIENCE_RANGES}
          placeholder="كل المدد"
        />
        <TextField label="المهارات" {...bind("skills")} />
        <TextField label="المجال المهني" {...bind("field")} className="sm:col-span-2" />
      </FieldGrid>
      <p className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span>
          عوامل التصفية المفعّلة: <span className="font-semibold text-navy">{active}</span>
        </span>
        {active ? (
          <button
            type="button"
            onClick={() => setFilters(EMPTY)}
            className="link-underline pb-0.5 font-medium text-blue"
          >
            مسح التصفية
          </button>
        ) : null}
      </p>
    </form>
  );
}
