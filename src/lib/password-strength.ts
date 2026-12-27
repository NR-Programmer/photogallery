export type PasswordStrengthLevel = "empty" | "weak" | "medium" | "strong";

export type PasswordStrength = {
  level: PasswordStrengthLevel;
  score: 0 | 1 | 2 | 3;
  label: string;
  hint: string;
};

const LOWER_PATTERN = /[a-z]/;
const UPPER_PATTERN = /[A-Z]/;
const NUMBER_PATTERN = /\d/;
const SYMBOL_PATTERN = /[\p{P}\p{S}]/u;

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return {
      level: "empty",
      score: 0,
      label: "Belum diisi",
      hint: "Minimal 8 karakter. Cukup: 2 jenis karakter; Kuat: 3 jenis (huruf kecil/besar, angka, simbol).",
    };
  }

  const hasMinLength = password.length >= 8;
  const hasLower = LOWER_PATTERN.test(password);
  const hasUpper = UPPER_PATTERN.test(password);
  const hasNumber = NUMBER_PATTERN.test(password);
  const hasSymbol = SYMBOL_PATTERN.test(password);
  const hasLetter = hasLower || hasUpper;
  const characterTypes = [hasLower, hasUpper, hasNumber, hasSymbol].filter(
    Boolean,
  ).length;

  if (!hasMinLength) {
    return {
      level: "weak",
      score: 1,
      label: "Lemah",
      hint: "Kurang dari 8 karakter. Cukup: minimal 8 karakter dan 2 jenis karakter.",
    };
  }

  if (characterTypes <= 1) {
    let hint = "Tambahkan angka atau simbol untuk mencapai Cukup.";
    if (!hasLetter) {
      hint = hasSymbol
        ? "Tambahkan huruf atau angka untuk mencapai Cukup."
        : "Tambahkan huruf atau simbol untuk mencapai Cukup.";
    }

    return {
      level: "weak",
      score: 1,
      label: "Lemah",
      hint,
    };
  }

  if (characterTypes === 2) {
    const missingTypes = [
      !hasLower && "huruf kecil",
      !hasUpper && "huruf besar",
      !hasNumber && "angka",
      !hasSymbol && "simbol",
    ].filter((type): type is string => Boolean(type));

    return {
      level: "medium",
      score: 2,
      label: "Cukup",
      hint: `Tambahkan ${missingTypes.join(" atau ")} untuk mencapai Kuat.`,
    };
  }

  return {
    level: "strong",
    score: 3,
    label: "Kuat",
    hint: "Minimal 8 karakter dengan 3 jenis karakter.",
  };
}
