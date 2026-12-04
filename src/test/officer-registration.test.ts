import { describe, expect, it } from "vitest";
import { officerRegistrationSchema } from "@/lib/officer-registration";

const validRegistration = {
  service_number: "CJTS-2026-1247",
  full_name: "Mariam Bello",
  rank: "Field Officer II",
  state_command: "Lagos",
  lga_unit: "Ikeja Tactical Unit",
  unit_wing: "Tactical Field",
  email: "mariam.bello@example.org",
  phone: "+234 801 234 5678",
  enlistment_date: new Date().toISOString().slice(0, 10),
  nin_number: "",
  emergency_contact: "",
  guarantor: "",
};

describe("officer registration validation", () => {
  it("accepts complete service and contact details without an optional NIN", () => {
    expect(officerRegistrationSchema.safeParse(validRegistration).success).toBe(true);
  });

  it("rejects an NIN that is not exactly 11 digits", () => {
    expect(
      officerRegistrationSchema.safeParse({ ...validRegistration, nin_number: "1234567890" }).success,
    ).toBe(false);
  });

  it("rejects an enlistment date in the future", () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    expect(
      officerRegistrationSchema.safeParse({ ...validRegistration, enlistment_date: tomorrow }).success,
    ).toBe(false);
  });
});