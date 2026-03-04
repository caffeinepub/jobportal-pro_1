import type {
  EmploymentType,
  ExperienceLevel,
  Status,
  Status__1,
  UserType,
} from "../backend.d";

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  fullTime: "Full Time",
  partTime: "Part Time",
  contract: "Contract",
  internship: "Internship",
};

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  entry: "Entry Level",
  mid: "Mid Level",
  senior: "Senior Level",
  executive: "Executive",
};

export const JOB_STATUS_LABELS: Record<Status, string> = {
  open: "Open",
  closed: "Closed",
  paused: "Paused",
};

export const APPLICATION_STATUS_LABELS: Record<Status__1, string> = {
  pending: "Pending",
  reviewed: "Reviewed",
  accepted: "Accepted",
  rejected: "Rejected",
};

export const USER_TYPE_LABELS: Record<UserType, string> = {
  jobSeeker: "Job Seeker",
  employer: "Employer",
};
