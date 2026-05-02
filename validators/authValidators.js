const phoneRegex = /^\+998\d{9}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,32}$/;

const asString = (value) => (typeof value === "string" ? value.trim() : "");

export const validateRegisterBody = (body) => {
  const errors = [];
  const value = {
    firstName: asString(body.firstName || body.username),
    lastName: asString(body.lastName),
    phoneNumber: asString(body.phoneNumber),
    password: typeof body.password === "string" ? body.password : "",
  };

  if (body.username !== undefined) {
    value.username = asString(body.username);
  }

  if (body.email !== undefined) {
    value.email = asString(body.email).toLowerCase();
  }

  if (value.firstName.length < 2 || value.firstName.length > 60) {
    errors.push({
      field: "firstName",
      message: "First name must be 2-60 characters.",
    });
  }

  if (value.lastName && value.lastName.length > 60) {
    errors.push({
      field: "lastName",
      message: "Last name must be at most 60 characters.",
    });
  }

  if (!phoneRegex.test(value.phoneNumber)) {
    errors.push({
      field: "phoneNumber",
      message: "Phone number must be in +998901234567 format.",
    });
  }

  if (value.username && !usernameRegex.test(value.username)) {
    errors.push({
      field: "username",
      message:
        "Username must be 3-32 characters and contain only letters, numbers or underscore.",
    });
  }

  if (value.email && !emailRegex.test(value.email)) {
    errors.push({ field: "email", message: "Email must be valid." });
  }

  if (value.password.length < 6 || value.password.length > 72) {
    errors.push({
      field: "password",
      message: "Password must be 6-72 characters.",
    });
  }

  if (
    value.password &&
    (!/[A-Za-z]/.test(value.password) || !/[0-9]/.test(value.password))
  ) {
    errors.push({
      field: "password",
      message: "Password must contain at least one letter and one number.",
    });
  }

  if (body.role !== undefined) {
    value.role = asString(body.role).toLowerCase();
    if (!["admin", "user"].includes(value.role)) {
      errors.push({
        field: "role",
        message: "Role must be either admin or user.",
      });
    }
  }

  return { value, errors };
};

export const validateLoginBody = (body) => {
  const errors = [];
  const value = {
    phoneNumber: asString(body.phoneNumber),
    email: body.email === undefined ? undefined : asString(body.email).toLowerCase(),
    password: typeof body.password === "string" ? body.password : "",
  };

  if (!value.phoneNumber && !value.email) {
    errors.push({
      field: "phoneNumber",
      message: "Phone number is required.",
    });
  }

  if (value.phoneNumber && !phoneRegex.test(value.phoneNumber)) {
    errors.push({
      field: "phoneNumber",
      message: "Phone number must be in +998901234567 format.",
    });
  }

  if (value.email && !emailRegex.test(value.email)) {
    errors.push({ field: "email", message: "Email must be valid." });
  }

  if (!value.password) {
    errors.push({ field: "password", message: "Password is required." });
  }

  return { value, errors };
};

export const validateRefreshBody = (body) => {
  const refreshToken =
    typeof body.refreshToken === "string" ? body.refreshToken.trim() : "";

  return {
    value: { refreshToken },
    errors: refreshToken
      ? []
      : [
          {
            field: "refreshToken",
            message: "Refresh token is required.",
          },
        ],
  };
};
