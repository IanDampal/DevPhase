export interface PasswordRule {
  id: string
  label: string
  test: (password: string) => boolean
}

// The rules listed on the Change Password screen.
export const PASSWORD_RULES: PasswordRule[] = [
  { id: 'length', label: '8+ characters', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'An uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { id: 'number', label: 'A number', test: (p) => /\d/.test(p) },
]

export const meetsAllRules = (password: string) => PASSWORD_RULES.every((r) => r.test(password))
