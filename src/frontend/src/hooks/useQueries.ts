import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";
import type {
  UserProfile,
  Job,
  Application,
  UserRole,
  EmploymentType,
  Status__1,
} from "../backend.d";
import { Principal } from "@dfinity/principal";

// ============= User Profile Queries =============

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      try {
        return await actor.getCallerUserProfile();
      } catch (error) {
        // Return null if no profile exists
        return null;
      }
    },
    enabled: !!actor && !!identity && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetCallerUserRole() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<UserRole>({
    queryKey: ["currentUserRole"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !!identity && !actorFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !!identity && !actorFetching,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useUpdateUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ============= Job Queries =============

export function useGetAllJobs() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Job[]>({
    queryKey: ["jobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllJobs();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetJob(jobId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Job | null>({
    queryKey: ["job", jobId],
    queryFn: async () => {
      if (!actor || !jobId) return null;
      try {
        return await actor.getJob(jobId);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !!jobId && !actorFetching,
  });
}

export function useSearchJobsByTitle(keyword: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Job[]>({
    queryKey: ["jobs", "search", keyword],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchJobsByTitle(keyword);
    },
    enabled: !!actor && !actorFetching && keyword.length > 0,
  });
}

export function useFilterJobs(
  location: string | null,
  employmentType: EmploymentType | null
) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Job[]>({
    queryKey: ["jobs", "filter", location, employmentType],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterJobs(location, employmentType);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (job: Job) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createJob(job);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["employerStats"] });
    },
  });
}

export function useUpdateJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobId, job }: { jobId: string; job: Job }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateJob(jobId, job);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

export function useDeleteJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteJob(jobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["employerStats"] });
    },
  });
}

// ============= Application Queries =============

export function useCheckIfApplied(jobId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<boolean>({
    queryKey: ["application", "check", jobId],
    queryFn: async () => {
      if (!actor || !jobId) return false;
      return actor.checkIfApplied(jobId);
    },
    enabled: !!actor && !!identity && !!jobId && !actorFetching,
  });
}

export function useGetApplicationsByUser(userId?: Principal) {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Application[]>({
    queryKey: ["applications", "user", userId?.toString()],
    queryFn: async () => {
      if (!actor) return [];
      const user = userId || identity?.getPrincipal();
      if (!user) return [];
      return actor.getApplicationsByUser(user);
    },
    enabled: !!actor && (!!userId || !!identity) && !actorFetching,
  });
}

export function useGetApplicationsByJob(jobId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Application[]>({
    queryKey: ["applications", "job", jobId],
    queryFn: async () => {
      if (!actor || !jobId) return [];
      return actor.getApplicationsByJob(jobId);
    },
    enabled: !!actor && !!jobId && !actorFetching,
  });
}

export function useSubmitApplication() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (application: Application) => {
      if (!actor) throw new Error("Actor not available");
      return actor.submitApplication(application);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["application", "check"] });
      queryClient.invalidateQueries({ queryKey: ["jobSeekerStats"] });
      queryClient.invalidateQueries({ queryKey: ["employerStats"] });
    },
  });
}

export function useUpdateApplicationStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      appId,
      status,
    }: {
      appId: string;
      status: Status__1;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateApplicationStatus(appId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["employerStats"] });
    },
  });
}

// ============= Saved Jobs Queries =============

export function useGetSavedJobs() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<string[]>({
    queryKey: ["savedJobs"],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getSavedJobs(identity.getPrincipal());
    },
    enabled: !!actor && !!identity && !actorFetching,
  });
}

export function useSaveJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveJob(jobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedJobs"] });
      queryClient.invalidateQueries({ queryKey: ["jobSeekerStats"] });
    },
  });
}

export function useRemoveSavedJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.removeSavedJob(jobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedJobs"] });
      queryClient.invalidateQueries({ queryKey: ["jobSeekerStats"] });
    },
  });
}

// ============= Statistics Queries =============

export function useGetJobSeekerStats() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery({
    queryKey: ["jobSeekerStats"],
    queryFn: async () => {
      if (!actor || !identity) return { applications: 0n, savedJobs: 0n };
      const [applications, savedJobs] = await Promise.all([
        actor.getApplicationCountForUser(identity.getPrincipal()),
        actor.getSavedJobsCountForUser(identity.getPrincipal()),
      ]);
      return { applications, savedJobs };
    },
    enabled: !!actor && !!identity && !actorFetching,
  });
}

export function useGetEmployerStats() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery({
    queryKey: ["employerStats"],
    queryFn: async () => {
      if (!actor || !identity)
        return { postedJobs: 0n, totalApplicants: 0n, pendingApplications: 0n };
      const employer = identity.getPrincipal();
      const [postedJobs, totalApplicants] = await Promise.all([
        actor.getPostedJobsCountForEmployer(employer),
        actor.getTotalApplicantsForEmployer(employer),
      ]);
      // Get pending applications count
      const allApplications = await actor.getApplicationsByUser(employer);
      const pendingApplications = BigInt(
        allApplications.filter((app) => app.status === "pending").length
      );
      return { postedJobs, totalApplicants, pendingApplications };
    },
    enabled: !!actor && !!identity && !actorFetching,
  });
}

export function useGetAdminStats() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      if (!actor) return { totalUsers: 0, totalJobs: 0, totalApplications: 0 };
      const [users, jobs] = await Promise.all([
        actor.getAllUsers(),
        actor.getAllJobs(),
      ]);
      return {
        totalUsers: users.length,
        totalJobs: jobs.length,
        totalApplications: 0, // Would need backend support
      };
    },
    enabled: !!actor && !actorFetching,
  });
}

// ============= Admin Queries =============

export function useGetAllUsers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile[]>({
    queryKey: ["users", "all"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useDeleteUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: Principal) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteUser(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
    },
  });
}
