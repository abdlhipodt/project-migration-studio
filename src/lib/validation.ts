// Field validation shared by every form. Messages are shown to visitors, so they are Arabic.

export type FieldRule = {
  required?: boolean;
  kind?: "phone" | "email" | "birthDate" | "count";
  minLength?: number;
  maxLength?: number;
};

export const MESSAGES = {
  required: "هذا الحقل مطلوب.",
  phone: "أدخل رقم هاتف صحيحًا، مثال: 777123456 أو ‎+967777123456.",
  email: "أدخل بريدًا إلكترونيًا صحيحًا، مثال: name@example.com.",
  birthDate: "أدخل تاريخ ميلاد صحيحًا.",
  count: "أدخل عددًا صحيحًا أكبر من صفر.",
  password: "كلمة المرور يجب أن تكون ثمانية أحرف على الأقل.",
  tooLong: "النص أطول من الحد المسموح.",
} as const;

export function isValidPhone(value: string) {
  return /^\+?\d{9,15}$/.test(value.replace(/[\s-]/g, ""));
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export function isValidBirthDate(value: string, today = new Date()) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date.getFullYear() >= 1930 && date.getTime() < today.getTime();
}

/** Returns the message for one field, or undefined when the value is acceptable. */
export function validateField(raw: string, rule: FieldRule | undefined): string | undefined {
  const value = raw.trim();
  if (!value) return rule?.required ? MESSAGES.required : undefined;
  if (!rule) return undefined;
  if (rule.minLength && value.length < rule.minLength) return MESSAGES.password;
  if (rule.maxLength && value.length > rule.maxLength) return MESSAGES.tooLong;
  if (rule.kind === "phone" && !isValidPhone(value)) return MESSAGES.phone;
  if (rule.kind === "email" && !isValidEmail(value)) return MESSAGES.email;
  if (rule.kind === "birthDate" && !isValidBirthDate(value)) return MESSAGES.birthDate;
  if (rule.kind === "count" && !(/^\d+$/.test(value) && Number(value) > 0)) return MESSAGES.count;
  return undefined;
}

/** Validates the named fields and returns only the ones that failed. */
export function validateFields<K extends string>(
  values: Record<K, string>,
  rules: Partial<Record<K, FieldRule>>,
  names: readonly K[],
): Partial<Record<K, string>> {
  const errors: Partial<Record<K, string>> = {};
  for (const name of names) {
    const message = validateField(values[name] ?? "", rules[name]);
    if (message) errors[name] = message;
  }
  return errors;
}
