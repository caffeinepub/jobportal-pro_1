import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JobCard } from "../components/JobCard";
import { JobCardSkeleton } from "../components/JobCardSkeleton";
import { EmptyState } from "../components/EmptyState";
import { useGetAllJobs } from "../hooks/useQueries";
import { Search, Briefcase, SlidersHorizontal } from "lucide-react";
import { EmploymentType } from "../backend.d";
import { EMPLOYMENT_TYPE_LABELS } from "../utils/enums";
import { useSearch } from "@tanstack/react-router";

export function JobListingsPage() {
  const { data: allJobs, isLoading } = useGetAllJobs();
  const searchParams = useSearch({ from: "/jobs" });
  
  const [searchQuery, setSearchQuery] = useState((searchParams as any)?.q || "");
  const [locationFilter, setLocationFilter] = useState("");
  const [employmentTypeFilter, setEmploymentTypeFilter] =
    useState<EmploymentType | "all">("all");

  const filteredJobs = useMemo(() => {
    if (!allJobs) return [];

    let filtered = allJobs.filter((job) => job.status === "open");

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(query) ||
          job.description.toLowerCase().includes(query) ||
          job.location.toLowerCase().includes(query) ||
          job.requiredSkills.some((skill) =>
            skill.toLowerCase().includes(query)
          )
      );
    }

    // Location filter
    if (locationFilter.trim()) {
      const location = locationFilter.toLowerCase();
      filtered = filtered.filter((job) =>
        job.location.toLowerCase().includes(location)
      );
    }

    // Employment type filter
    if (employmentTypeFilter !== "all") {
      filtered = filtered.filter(
        (job) => job.employmentType === employmentTypeFilter
      );
    }

    return filtered;
  }, [allJobs, searchQuery, locationFilter, employmentTypeFilter]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setLocationFilter("");
    setEmploymentTypeFilter("all");
  };

  const hasActiveFilters =
    searchQuery.trim() || locationFilter.trim() || employmentTypeFilter !== "all";

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="bg-gradient-to-br from-primary/5 via-accent/5 to-background border-b">
        <div className="container py-12">
          <h1 className="font-serif text-4xl font-bold mb-2">Browse Jobs</h1>
          <p className="text-muted-foreground">
            Discover {filteredJobs.length} open positions
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:w-64 space-y-6">
            <div className="sticky top-20">
              <div className="flex items-center gap-2 mb-4">
                <SlidersHorizontal className="h-5 w-5 text-primary" />
                <h2 className="font-serif text-lg font-semibold">Filters</h2>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Job title or skill..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Location</label>
                  <Input
                    placeholder="City or remote"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Employment Type</label>
                  <Select
                    value={employmentTypeFilter}
                    onValueChange={(value) =>
                      setEmploymentTypeFilter(value as EmploymentType | "all")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {Object.entries(EMPLOYMENT_TYPE_LABELS).map(
                        ([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleClearFilters}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </aside>

          {/* Job Listings */}
          <main className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <JobCardSkeleton key={i} />
                ))}
              </div>
            ) : filteredJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredJobs.map((job) => (
                  <JobCard key={job.jobId} job={job} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Briefcase className="h-10 w-10 text-muted-foreground" />}
                title={
                  hasActiveFilters ? "No jobs match your filters" : "No jobs available"
                }
                description={
                  hasActiveFilters
                    ? "Try adjusting your search criteria"
                    : "Check back soon for new opportunities"
                }
                action={
                  hasActiveFilters ? (
                    <Button onClick={handleClearFilters}>Clear Filters</Button>
                  ) : undefined
                }
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
