export const ROLE_OPTIONS = [
  { value: "ibu", label: "Ibu" },
  { value: "kader", label: "Kader" },
  { value: "bidan", label: "Bidan" },
  { value: "faskes", label: "Faskes/Posyandu" },
  { value: "admin", label: "Admin" },
] as const;

export const roleLabel = (role: string) => ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;
