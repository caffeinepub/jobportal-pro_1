import { Button } from "@/components/ui/button";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { JobCard } from "../components/JobCard";
import { EmptyState } from "../components/EmptyState";
import {
  useGetSavedJobs,
  useGetAllJobs,
  useGetCallerUserProfile,
} from "../hooks/useQueries";
import { Link } from "@tanstack/react-router";
import { Heart, Loader2 } from "lucide-react";
import { UserType } from "../backend.d";
import { useMemo } from "react";

function SavedJobsContent() {
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: savedJobIds, isLoading: savedLoading } = useGetSavedJobs();
  const { data: allJobs, isLoading: jobsLoading } = useGetAllJobs();

  const savedJobs = useMemo(() => {
    if (!savedJobIds || !allJobs) return [];
    return allJobs.filter((job) => savedJobIds.includes(job.jobId));
  }, [savedJobIds, allJobs]);

  const isLoading = savedLoading || jobsLoading;

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)]">
        <DashboardSidebar userType={"jobSeeker" as UserType} />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <DashboardSidebar userType={"jobSeeker" as UserType} />

      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div>
            <h1 className="font-serif text-3xl font-bold mb-2">Saved Jobs</h1>
            <p className="text-muted-foreground">
              {savedJobs.length} saved job{savedJobs.length !== 1 ? "s" : ""}
            </p>
          </div>

          {savedJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedJobs.map((job) => (
                <JobCard key={job.jobId} job={job} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Heart className="h-10 w-10 text-muted-foreground" />}
              title="No saved jobs"
              description="Save jobs you're interested in to review them later"
              action={
                <Link to="/jobs">
                  <Button>Browse Jobs</Button>
                </Link>
              }
            />
          )}
        </div>
      </main>
    </div>
  );
}

export function SavedJobsPage() {
  return (
    <ProtectedRoute requireUserType={"jobSeeker" as UserType}>
      <SavedJobsContent />
    </ProtectedRoute>
  );
}
