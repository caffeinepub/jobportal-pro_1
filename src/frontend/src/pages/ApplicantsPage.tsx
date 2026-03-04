import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { EmptyState } from "../components/EmptyState";
import { ApplicationStatusBadge } from "../components/ApplicationStatusBadge";
import {
  useGetAllJobs,
  useGetApplicationsByJob,
  useUpdateApplicationStatus,
} from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSearch } from "@tanstack/react-router";
import { Users, Loader2, CheckCircle, XCircle, User } from "lucide-react";
import { UserType, Status__1 } from "../backend.d";
import { useState, useMemo } from "react";
import { formatDateTime } from "../utils/formatters";
import { toast } from "sonner";

function ApplicantsContent() {
  const { identity } = useInternetIdentity();
  const { data: allJobs } = useGetAllJobs();
  const searchParams = useSearch({ from: "/employer/applicants" });
  const updateStatusMutation = useUpdateApplicationStatus();

  const myJobs = useMemo(() => {
    if (!allJobs || !identity) return [];
    const myPrincipal = identity.getPrincipal().toString();
    return allJobs.filter((job) => job.employerId.toString() === myPrincipal);
  }, [allJobs, identity]);

  const [selectedJobId, setSelectedJobId] = useState<string>(
    (searchParams as any)?.jobId || myJobs[0]?.jobId || ""
  );

  const { data: applications, isLoading } =
    useGetApplicationsByJob(selectedJobId);

  const handleUpdateStatus = async (appId: string, status: Status__1) => {
    try {
      await updateStatusMutation.mutateAsync({ appId, status });
      toast.success(`Application ${status}`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    }
  };

  const selectedJob = myJobs.find((job) => job.jobId === selectedJobId);

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <DashboardSidebar userType={"employer" as UserType} />

      <main className="flex-1 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-bold mb-2">Applicants</h1>
              <p className="text-muted-foreground">
                Review and manage job applications
              </p>
            </div>

            {myJobs.length > 0 && (
              <Select value={selectedJobId} onValueChange={setSelectedJobId}>
                <SelectTrigger className="w-[300px]">
                  <SelectValue placeholder="Select a job" />
                </SelectTrigger>
                <SelectContent>
                  {myJobs.map((job) => (
                    <SelectItem key={job.jobId} value={job.jobId}>
                      {job.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : applications && applications.length > 0 ? (
            <div className="space-y-4">
              {applications.map((app) => (
                <Card key={app.applicantId.toString()}>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="p-3 rounded-lg bg-primary/10">
                            <User className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-medium mb-1">
                              Applicant ID: {app.applicantId.toString().slice(0, 10)}...
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Applied on {formatDateTime(app.appliedAt)}
                            </p>
                          </div>
                        </div>
                        <ApplicationStatusBadge status={app.status} />
                      </div>

                      <div className="pt-4 border-t">
                        <p className="text-sm font-medium mb-2">Cover Letter</p>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {app.coverLetter}
                        </p>
                      </div>

                      {app.status === "pending" && (
                        <div className="flex gap-2 pt-4 border-t">
                          <Button
                            size="sm"
                            onClick={() =>
                              handleUpdateStatus(
                                `${app.jobId}-${app.applicantId.toString()}`,
                                "accepted" as Status__1
                              )
                            }
                            disabled={updateStatusMutation.isPending}
                            className="flex-1"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleUpdateStatus(
                                `${app.jobId}-${app.applicantId.toString()}`,
                                "rejected" as Status__1
                              )
                            }
                            disabled={updateStatusMutation.isPending}
                            className="flex-1 text-destructive hover:text-destructive"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Users className="h-10 w-10 text-muted-foreground" />}
              title="No applications yet"
              description="When candidates apply to this job, you'll see them here"
            />
          )}
        </div>
      </main>
    </div>
  );
}

export function ApplicantsPage() {
  return (
    <ProtectedRoute requireUserType={"employer" as UserType}>
      <ApplicantsContent />
    </ProtectedRoute>
  );
}
