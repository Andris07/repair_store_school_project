const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS = /^\+?[0-9\s\-()]+$/;

const text = (value) => String(value ?? ``).trim();

export const rules =
{
  name(value)
  {
    const name = text(value);
    if (name === ``) return `Add meg a nevedet.`;
    if (name.length < 3) return `A név legalább 3 karakter legyen.`;
    return true;
  },

  email(value)
  {
    const email = text(value);
    if (email === ``) return `Add meg az e-mail címedet.`;
    if (!EMAIL.test(email)) return `Adj meg érvényes telefonszámot, pl. peter@example.com`;
    return true;
  },

  // optional field: unchecked => empty: fine, checked => empty: not fine
  phone(value)
  {
    const phone = text(value);
    if (phone === ``) return true;
    const digits = (phone.match(/\d/g) ?? []).length;
    if (!PHONE_CHARS.test(phone) || digits < 7 || digits > 15) return `Adj meg érvényes telefonszámot, pl. +36 30 123 4567.`;
    return true;
  },

  // login only checks if the input is empty or not, password rules are already applied when registering
  loginPassword(value)
  {
    return String(value ?? ``) === `` ? `Add meg a jelszavadat.` : true;
  },

  newPassword(value)
  {
    const password = String(value ?? ``);
    if (password === ``) return `Adj meg egy jelszót.`;
    if (password.length < 8) return `A jelszó legalább 8 karakter legyen.`;
    if (!/\p{L}/u.test(password) || !/\d/.test(password)) return `A jelszó tartalmazzon betűt és számot is.`;
    return true;
  },

  passwordConfirm(value, values)
  {
    if (String(value ?? ``) === ``) return `Erősítsd meg a jelszót.`;
    if (value !== values.password) return `A két jelszó nem egyezik.`;
    return true;
  }
}

export const loginSchema =
{
  email: rules.email,
  password: rules.loginPassword
}

export const registerSchema =
{
  name: rules.name,
  email: rules.email,
  phone: rules.phone,
  password: rules.newPassword,
  passwordConfirm: rules.passwordConfirm
}

const PLATE = /^[A-Za-z0-9][A-Za-z0-9\- ]{3,8}[A-Za-z0-9]$/;

export const vehicleRules =
{
  plate(value)
  {
    const plate = text(value);
    if (plate === ``) return `Add meg a rendszámot.`;
    if (!PLATE.test(plate)) return `Érvénytelen rendszám, pl. ABC-123.`;
    return true;
  },

  make(value)
  {
    return text(value) === `` ? `Add meg a gyártót.` : true;
  },

  model(value)
  {
    return text(value) === `` ? `Add meg a típust.` : true;
  },

  // optional field
  year(value)
  {
    const raw = text(value);
    if (raw === ``) return true;
    const year = Number(raw);
    const max = new Date().getFullYear() + 1;
    if (!Number.isInteger(year) || year < 1950 || year > max) return `Adj meg érvényes évjáratot (1950 és ${max} között).`;
    return true;
  }
}

export const vehicleSchema =
{
  plate: vehicleRules.plate,
  make: vehicleRules.make,
  model: vehicleRules.model,
  year: vehicleRules.year
}

export const serviceSchema =
{
  name(value)
  {
    return text(value).length < 3 ? `A név legalább 3 karakter legyen.` : true;
  },

  price(value)
  {
    if (text(value) === ``) return `Add meg az árat.`;
    const price = Number(text(value));
    if (!Number.isInteger(price) || price <= 0) return `Az ár pozitív egész szám legyen (Ft).`;
    return true;
  },

  // optional field
  duration_minutes(value)
  {
    if (text(value) === ``) return true;
    const minutes = Number(text(value));
    if (!Number.isInteger(minutes) || minutes < 15 || minutes > 600) return `Az időtartam 15 és 600 perc között legyen.`;
    return true;
  }
}

export const profileSchema =
{
  name: rules.name,
  email: rules.email,
  phone: rules.phone
}

export const passwordSchema =
{
  currentPassword: rules.loginPassword,
  password: rules.newPassword,
  passwordConfirm: rules.passwordConfirm
}

export const repairSchema =
{
  appointmentId(value)
  {
    return value === null || value === undefined || value === `` ? `Válassz egy foglalást.` : true;
  },

  employeeId(value)
  {
    return value === null || value === undefined || value === `` ? `Válassz egy dolgozót.` : true;
  },

  description(value)
  {
    const description = text(value);
    if (description === ``) return `Írd le a javítandó feladatokat.`;
    if (description.length < 5) return `A leírás legalább 5 karakter legyen.`;
    return true;
  }
}

export function validate(values, schema)
{
  const errors = {};

  for (const [field, rule] of Object.entries(schema))
  {
    const result = rule(values[field], values);
    if (result !== true) errors[field] = result;
  }

  return errors;
}
