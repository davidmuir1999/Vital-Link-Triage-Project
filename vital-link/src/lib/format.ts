// UK clinical formatting, independent of the viewer's browser locale.
const LOCALE = "en-GB";

export function formatDate(value: Date | string) {
  return new Date(value).toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(value: Date | string) {
  return new Date(value).toLocaleTimeString(LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateTime(value: Date | string) {
  return new Date(value).toLocaleString(LOCALE, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "4857773456" → "485 777 3456" (standard NHS number grouping). */
export function formatNhsNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 10) return value;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function ageInYears(dob: Date | string, now = new Date()) {
  const birth = new Date(dob);
  let age = now.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** "Okafor, Margaret": the clinical convention for patient lists. */
export function patientName(p: { firstName: string; lastName: string }) {
  return `${p.lastName}, ${p.firstName}`;
}

export function roleLabel(role: string | undefined) {
  if (!role) return "Staff";
  return role
    .toLowerCase()
    .split("_")
    .map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}
