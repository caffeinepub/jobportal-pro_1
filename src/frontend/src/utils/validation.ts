export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  // Simple validation for phone numbers
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/;
  return phoneRegex.test(phone);
}

export function isValidSalaryRange(min: number, max: number): boolean {
  return min > 0 && max > 0 && min <= max;
}

export function isValidDeadline(deadline: Date): boolean {
  return deadline > new Date();
}
