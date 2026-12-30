import { COUNTRIES, MAX_NAME, MAX_REGISTRATION } from "@/lib/demo-data";

// Shared by the /screen form and POST /api/screenings, so both say the same thing.

export type ScreeningForm = { name: string; country: string; registrationNumber: string };
export type FieldErrors = Partial<Record<keyof ScreeningForm, string>>;

export function validateScreening(form: ScreeningForm): FieldErrors {
  const errors: FieldErrors = {};
  const name = form.name.trim();
  if (!name) errors.name = "Enter the company name";
  else if (name.length > MAX_NAME) errors.name = `Company name can be up to ${MAX_NAME} characters`;
  if (!COUNTRIES.includes(form.country)) errors.country = "Choose a country";
  if (form.registrationNumber.trim().length > MAX_REGISTRATION)
    errors.registrationNumber = `Registration number can be up to ${MAX_REGISTRATION} characters`;
  return errors;
}

export function readForm(body: unknown): ScreeningForm {
  const o = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return { name: str(o.name), country: str(o.country), registrationNumber: str(o.registrationNumber) };
}
