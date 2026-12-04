import { z } from "zod";
import { RANKS, STATE_NAMES, UNIT_WINGS } from "@/lib/ng";

export const officerRegistrationSchema = z.object({
  service_number: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9][A-Za-z0-9-]{2,23}$/, "Enter a valid service number."),
  full_name: z.string().trim().min(3, "Enter your full name.").max(200, "Name is too long."),
  rank: z.string().refine((value) => RANKS.includes(value), "Select a valid rank."),
  state_command: z.string().refine((value) => STATE_NAMES.includes(value), "Select a valid state command."),
  lga_unit: z.string().trim().min(2, "Enter your LGA or unit.").max(120, "LGA or unit is too long."),
  unit_wing: z.string().refine((value) => UNIT_WINGS.includes(value), "Select a valid unit wing."),
  email: z.string().trim().email("Enter a valid email address.").max(254, "Email address is too long."),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+() -]{7,20}$/, "Enter a valid phone number."),
  enlistment_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your enlistment date.")
    .refine((value) => {
      const selected = new Date(`${value}T00:00:00.000Z`);
      return (
        !Number.isNaN(selected.getTime()) &&
        selected.toISOString().slice(0, 10) === value &&
        selected <= new Date()
      );
    }, "Enlistment date cannot be in the future."),
  nin_number: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^[0-9]{11}$/.test(value), "NIN must contain exactly 11 digits."),
  emergency_contact: z.string().trim().max(200, "Emergency contact is too long.").optional(),
  guarantor: z.string().trim().max(200, "Guarantor details are too long.").optional(),
});

export type OfficerRegistrationInput = z.infer<typeof officerRegistrationSchema>;