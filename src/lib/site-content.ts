// Single source for the site's navigation and contact details.
export const PHONE_DISPLAY = "+967 776 439 793";
export const PHONE_E164 = "+967776439793";
export const TEL_HREF = `tel:${PHONE_E164}`;

export function whatsappHref(message: string) {
  return `https://wa.me/${PHONE_E164.replace("+", "")}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_HREF = whatsappHref("مرحبًا، أود التواصل مع جسر.");

/** Sections of the homepage, in header order. */
export const NAV_ITEMS = [
  { label: "الرئيسية", hash: "top" },
  { label: "عن جسر", hash: "about" },
  { label: "خدماتنا", hash: "services" },
  { label: "للباحثين عن عمل", hash: "seekers" },
  { label: "للشركات", hash: "employers" },
  { label: "تواصل معنا", hash: "contact" },
] as const;

/** Shown on forms that keep a draft on the device but cannot be sent yet. */
export const DRAFT_NOTICE =
  "الإرسال لم يُفعَّل بعد: ما تكتبه يُحفظ تلقائيًا كمسودة على هذا الجهاز فقط ولا يصل إلى جسر. المسودة ليست نسخة احتياطية مضمونة، وقد تُفقد إذا مُسحت بيانات المتصفح.";

/** For a stepped form that really sends: the draft exists only until the form is finished. */
export const SENDING_DRAFT_NOTICE =
  "ما تكتبه يُحفظ تلقائيًا كمسودة على هذا الجهاز إلى أن تنهي التسجيل. المسودة ليست نسخة احتياطية مضمونة، وقد تُفقد إذا مُسحت بيانات المتصفح.";

/** Shown wherever a form or account screen is not connected to a backend yet. */
export const NOT_SAVED_NOTICE =
  "هذه الواجهة في مرحلة الإعداد: لم يُفعَّل الحفظ والإرسال بعد، لذلك لن تُحفظ البيانات التي تدخلها ولن تُرسل.";
