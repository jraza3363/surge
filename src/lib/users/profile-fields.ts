export type RequiredProfileField = {
  path: string;
  label: string;
  optional?: boolean;
};

export const REQUIRED_PROFILE_FIELDS: RequiredProfileField[] = [
  { path: "firstName", label: "First name" },
  { path: "lastName", label: "Last name" },
  { path: "phone", label: "Phone" },
  { path: "companyName", label: "Company name" },
  { path: "companyAddress", label: "Company address" },
  { path: "city", label: "City" },
  { path: "state", label: "State" },
  { path: "zip", label: "ZIP", optional: true },
  { path: "linkedinURL", label: "LinkedIn URL", optional: true },
  { path: "biography", label: "Biography" },
  { path: "yearsExperience", label: "Years of experience" },
  { path: "bookingLink", label: "Booking link" },
  { path: "photos.imageUrl", label: "Profile photo", optional: true },
];

export function getNestedProfileValue(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => {
    if (acc === null || acc === undefined) {
      return undefined;
    }
    return acc[key];
  }, obj);
}

export function isProfileFieldMissing(value: unknown, path: string): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim().length === 0;
  }

  if (path === "bookingLink") {
    if (value instanceof Map) {
      return Array.from(value.values()).every(
        (entry) => typeof entry !== "string" || entry.trim().length === 0,
      );
    }
    if (typeof value === "object") {
      return Object.values(value as Record<string, unknown>).every(
        (entry) => typeof entry !== "string" || entry.trim().length === 0,
      );
    }
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (typeof value === "object") {
    return Object.keys(value as Record<string, unknown>).length === 0;
  }

  return false;
}

export function listMissingProfileFields(user: any): string[] {
  return REQUIRED_PROFILE_FIELDS.filter((field) => {
    const value = getNestedProfileValue(user, field.path);
    if (field.optional) {
      return false;
    }
    return isProfileFieldMissing(value, field.path);
  }).map((field) => field.label);
}

