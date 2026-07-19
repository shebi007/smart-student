export enum UserRole {
  TEACHER = 'teacher',
  ADMINISTRATOR = 'administrator',
}

export enum AuthEvent {
  LOGIN = 'login',
  LOGOUT = 'logout',
  FAILED = 'failed_login',
  LOCKED = 'account_locked',
}

export enum MarkType {
  QUIZ = 'quiz',
  ASSIGNMENT = 'assignment',
  MIDTERM = 'midterm',
  FINAL = 'final',
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
}

export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}
