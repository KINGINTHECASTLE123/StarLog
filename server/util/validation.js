const categories = ["planet", "moon", "star", "galaxy", "nebula"];

export function validateObservation(object, category) {
  if (typeof object !== "string" || !object.trim()) {
    return "Object is required";
  }

  if (!categories.includes(category)) {
    return "Choose a valid category";
  }

  return null;
}

export function validateEmailAndPassword(email, password) {
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password.trim()
  ) {
    return "Email and password are required";
  }

  return null;
}
