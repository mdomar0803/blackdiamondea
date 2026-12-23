const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u;
const EMAIL_PATTERN =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

function cleanSingleLine(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateLead(input) {
  const name = cleanSingleLine(input?.name);
  const email = cleanSingleLine(input?.email).toLowerCase();

  const errors = {};

  if (!name) {
    errors.name = "Please enter your full name.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (name.length > 80) {
    errors.name = "Name must be 80 characters or fewer.";
  } else if (!NAME_PATTERN.test(name)) {
    errors.name = "Please enter a valid name using letters only.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (email.length > 254) {
    errors.email = "Email address is too long.";
  } else {
    const [localPart, domain] = email.split("@");
    const invalidEmail =
      !EMAIL_PATTERN.test(email) ||
      !localPart ||
      !domain ||
      localPart.startsWith(".") ||
      localPart.endsWith(".") ||
      localPart.includes("..") ||
      domain.includes("..") ||
      domain.split(".").some((label) => !label || label.startsWith("-") || label.endsWith("-"));
    if (invalidEmail) {
      errors.email = "Please enter a valid email address.";
    }
  }

  const ok = Object.keys(errors).length === 0;
  return {
    ok,
    errors,
    lead: ok ? { name, email } : null,
  };
}
