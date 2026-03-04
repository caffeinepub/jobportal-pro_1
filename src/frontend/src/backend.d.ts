import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Job {
    status: Status;
    experienceLevel: ExperienceLevel;
    title: string;
    jobId: string;
    description: string;
    deadline: Time;
    employmentType: EmploymentType;
    employerId: Principal;
    salaryMax: bigint;
    salaryMin: bigint;
    requiredSkills: Array<string>;
    location: string;
}
export interface Application {
    status: Status__1;
    appliedAt: Time;
    applicantId: Principal;
    jobId: string;
    coverLetter: string;
}
export interface UserProfile {
    bio: string;
    userType: UserType;
    name: string;
    resumeFileId: string;
    email: string;
    companyName: string;
    phone: string;
    skills: Array<string>;
    location: string;
    companyDescription: string;
}
export enum EmploymentType {
    internship = "internship",
    contract = "contract",
    partTime = "partTime",
    fullTime = "fullTime"
}
export enum ExperienceLevel {
    mid = "mid",
    senior = "senior",
    entry = "entry",
    executive = "executive"
}
export enum Status {
    closed = "closed",
    open = "open",
    paused = "paused"
}
export enum Status__1 {
    pending = "pending",
    rejected = "rejected",
    reviewed = "reviewed",
    accepted = "accepted"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum UserType {
    employer = "employer",
    jobSeeker = "jobSeeker"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkIfApplied(jobId: string): Promise<boolean>;
    createJob(job: Job): Promise<string>;
    createUserProfile(profile: UserProfile): Promise<void>;
    deleteJob(jobId: string): Promise<void>;
    deleteUser(user: Principal): Promise<void>;
    filterJobs(location: string | null, employmentType: EmploymentType | null): Promise<Array<Job>>;
    getAllJobs(): Promise<Array<Job>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getApplicationCountForUser(user: Principal): Promise<bigint>;
    getApplicationsByJob(jobId: string): Promise<Array<Application>>;
    getApplicationsByUser(user: Principal): Promise<Array<Application>>;
    getCallerUserProfile(): Promise<UserProfile>;
    getCallerUserRole(): Promise<UserRole>;
    getJob(jobId: string): Promise<Job>;
    getPostedJobsCountForEmployer(employer: Principal): Promise<bigint>;
    getSavedJobs(user: Principal): Promise<Array<string>>;
    getSavedJobsCountForUser(user: Principal): Promise<bigint>;
    getTotalApplicantsForEmployer(employer: Principal): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile>;
    isCallerAdmin(): Promise<boolean>;
    removeSavedJob(jobId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveJob(jobId: string): Promise<void>;
    searchJobsByTitle(keyword: string): Promise<Array<Job>>;
    submitApplication(application: Application): Promise<void>;
    updateApplicationStatus(appId: string, status: Status__1): Promise<void>;
    updateJob(jobId: string, job: Job): Promise<void>;
    updateUserProfile(profile: UserProfile): Promise<void>;
}
