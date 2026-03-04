import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { EmptyState } from "../components/EmptyState";
import { useGetAllJobs, useDeleteJob } from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Link } from "@tanstack/react-router";
import { Briefcase, Loader2, Trash2, Eye, Users, MapPin } from "lucide-react";
import { UserType } from "../backend.d";
import { formatSalary, formatDate } from "../utils/formatters";
import { EMPLOYMENT_TYPE_LABELS } from "../utils/enums";
import { useState, useMemo } from "react";
import { toast } from "sonner";

function ManageJobsContent() {
  const { identity } = useInternetIdentity();
  const { data: allJobs, isLoading } = useGetAllJobs();
  const deleteJobMutation = useDeleteJob();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<string | null>(null);

  const myJobs = useMemo(() => {
    if (!allJobs || !identity) return [];
    const myPrincipal = identity.getPrincipal().toString();
    return allJobs.filter((job) => job.employerId.toString() === myPrincipal);
  }, [allJobs, identity]);

  const handleDeleteClick = (jobId: string) => {
    setJobToDelete(jobId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!jobToDelete) return;

    try {
      await deleteJobMutation.mutateAsync(jobToDelete);
      toast.success("Job deleted successfully");
      setDeleteDialogOpen(false);
      setJobToDelete(null);
    } catch (error) {
      console.error("Error deleting job:", error);
      toast.error("Failed to delete job");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)]">
        <DashboardSidebar userType={"employer" as UserType} />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <DashboardSidebar userType={"employer" as UserType} />

      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-3xl font-bold mb-2">
                Manage Jobs
              </h1>
              <p className="text-muted-foreground">
                {myJobs.length} job{myJobs.length !== 1 ? "s" : ""}
              </p>
            </div>
            <Link to="/employer/post-job">
              <Button>Post New Job</Button>
            </Link>
          </div>

          {myJobs.length > 0 ? (
            <div className="space-y-4">
              {myJobs.map((job) => (
                <Card key={job.jobId}>
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-3 rounded-lg bg-primary/10">
                          <Briefcase className="h-6 w-6 text-primary" />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start gap-3 mb-2">
                            <h3 className="font-serif text-lg font-semibold">
                              {job.title}
                            </h3>
                            <Badge
                              variant={
                                job.status === "open" ? "default" : "secondary"
                              }
                              className={
                                job.status === "open"
                                  ? "bg-success/20 text-success-foreground border-success/40"
                                  : ""
                              }
                            >
                              {job.status}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-2">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {job.location}
                            </div>
                            <div>
                              {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
                            </div>
                            <div>
                              {formatSalary(job.salaryMin, job.salaryMax)}
                            </div>
                            <div>Deadline: {formatDate(job.deadline)}</div>
                          </div>

                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {job.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 lg:flex-col lg:items-stretch">
                        <Link
                          to="/jobs/$jobId"
                          params={{ jobId: job.jobId }}
                          className="flex-1 lg:flex-none"
                        >
                          <Button variant="outline" size="sm" className="w-full">
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                        </Link>
                        <Link
                          to="/employer/applicants"
                          search={{ jobId: job.jobId }}
                          className="flex-1 lg:flex-none"
                        >
                          <Button variant="outline" size="sm" className="w-full">
                            <Users className="h-4 w-4 mr-2" />
                            Applicants
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteClick(job.jobId)}
                          className="text-destructive hover:text-destructive flex-1 lg:flex-none"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Briefcase className="h-10 w-10 text-muted-foreground" />}
              title="No jobs posted yet"
              description="Start hiring by posting your first job"
              action={
                <Link to="/employer/post-job">
                  <Button>Post Job</Button>
                </Link>
              }
            />
          )}
        </div>
      </main>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Job</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this job posting? This action
              cannot be undone and all applications will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function ManageJobsPage() {
  return (
    <ProtectedRoute requireUserType={"employer" as UserType}>
      <ManageJobsContent />
    </ProtectedRoute>
  );
}
