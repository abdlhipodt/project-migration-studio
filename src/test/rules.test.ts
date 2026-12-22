import { describe, expect, it } from "vitest";

import { draftKey, hasDraftContent, restoreDraft, submitThenClear } from "@/lib/drafts";
import { fitWithin, UPLOAD_RULES, validateUpload } from "@/lib/file-optimization";
import { isPreviewHostname } from "@/lib/preview-host";
import { MESSAGES, validateField, validateFields } from "@/lib/validation";

const KB = 1024;
const MB = 1024 * KB;

describe("upload rules", () => {
  it("targets 200 KB for profile images, 300 KB for certificates and 500 KB for CVs", () => {
    expect(UPLOAD_RULES.avatar.targetBytes).toBe(200 * KB);
    expect(UPLOAD_RULES.certificate.targetBytes).toBe(300 * KB);
    expect(UPLOAD_RULES.cv.targetBytes).toBe(500 * KB);
  });

  it("accepts a CV only as PDF", () => {
    expect(validateUpload("cv", { type: "application/pdf", size: 300 * KB })).toBeUndefined();
    expect(validateUpload("cv", { type: "image/png", size: 300 * KB })).toBeDefined();
  });

  it("rejects a profile image that is not an image, or is too large", () => {
    expect(validateUpload("avatar", { type: "application/pdf", size: KB })).toBeDefined();
    expect(validateUpload("avatar", { type: "image/jpeg", size: 11 * MB })).toBeDefined();
    expect(validateUpload("avatar", { type: "image/jpeg", size: 4 * MB })).toBeUndefined();
  });

  it("keeps certificates readable: higher quality floor than profile images, no extra shrinking", () => {
    expect(UPLOAD_RULES.certificate.minQuality).toBeGreaterThan(UPLOAD_RULES.avatar.minQuality);
    expect(UPLOAD_RULES.certificate.allowExtraDownscale).toBe(false);
  });

  it("resizes oversized images and never enlarges small ones", () => {
    expect(fitWithin(4000, 2000, 800)).toEqual({ width: 800, height: 400 });
    expect(fitWithin(600, 400, 800)).toEqual({ width: 600, height: 400 });
  });
});

describe("form validation", () => {
  it("requires required fields and lets optional ones stay empty", () => {
    expect(validateField("  ", { required: true })).toBe(MESSAGES.required);
    expect(validateField("", { kind: "email" })).toBeUndefined();
  });

  it("checks phone numbers and emails", () => {
    expect(validateField("+967 776 439 793", { required: true, kind: "phone" })).toBeUndefined();
    expect(validateField("12ab", { required: true, kind: "phone" })).toBe(MESSAGES.phone);
    expect(validateField("name@example", { kind: "email" })).toBe(MESSAGES.email);
  });

  it("requires at least eight characters for a new password", () => {
    expect(validateField("1234567", { required: true, minLength: 8 })).toBe(MESSAGES.password);
    expect(validateField("12345678", { required: true, minLength: 8 })).toBeUndefined();
  });

  it("reports only the fields that fail", () => {
    const errors = validateFields(
      { name: "", phone: "777123456" },
      { name: { required: true }, phone: { required: true, kind: "phone" } },
      ["name", "phone"],
    );
    expect(errors).toEqual({ name: MESSAGES.required });
  });
});

describe("staff screens stay off the published site", () => {
  it("recognises previews", () => {
    expect(isPreviewHostname("id-preview--201edaac-de91-4577-bd26-edcc4fdd5a38.lovable.app")).toBe(
      true,
    );
    expect(
      isPreviewHostname("id-preview-6--201edaac-de91-4577-bd26-edcc4fdd5a38.lovable.app"),
    ).toBe(true);
    expect(isPreviewHostname("localhost")).toBe(true);
  });

  it("treats published and custom hosts as public", () => {
    expect(isPreviewHostname("jisr.lovable.app")).toBe(false);
    expect(isPreviewHostname("www.jisr.com")).toBe(false);
    expect(isPreviewHostname("project--201edaac-de91-4577-bd26-edcc4fdd5a38.lovable.app")).toBe(
      false,
    );
  });
});

describe("form drafts", () => {
  it("offers to restore only when something was typed", () => {
    expect(hasDraftContent({ fullName: "", phone: "  " })).toBe(false);
    expect(hasDraftContent({ fullName: "", phone: "777123456" })).toBe(true);
  });

  it("restores saved values into the same fields and keeps the step reached", () => {
    const restored = restoreDraft(
      { fullName: "", city: "" },
      { values: { fullName: "اسم", unknown: "x", city: 5 }, step: 3 },
      5,
    );
    expect(restored).toEqual({ values: { fullName: "اسم", city: "" }, step: 3 });
    expect(restoreDraft({ a: "" }, { values: {}, step: 9 }, 3).step).toBe(2);
  });

  it("keeps each owner's draft separate", () => {
    expect(draftKey("seeker-registration", "user-1")).not.toBe(
      draftKey("seeker-registration", "user-2"),
    );
  });

  it("removes the draft only after the form was sent", async () => {
    let cleared = 0;
    const clear = async () => {
      cleared += 1;
    };
    expect(await submitThenClear(() => Promise.reject(new Error("offline")), clear)).toBe(false);
    expect(cleared).toBe(0);
    expect(await submitThenClear(() => Promise.resolve(), clear)).toBe(true);
    expect(cleared).toBe(1);
  });
});
