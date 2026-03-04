import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JobCard } from "../components/JobCard";
import { JobCardSkeleton } from "../components/JobCardSkeleton";
import { EmptyState } from "../components/EmptyState";
import { useGetAllJobs } from "../hooks/useQueries";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search, Briefcase, Users, Building2, TrendingUp } from "lucide-react";
import { useState } from "react";

export function HomePage() {
  const { data: jobs, isLoading } = useGetAllJobs();
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate({
        to: "/jobs",
        search: { q: searchQuery.trim() },
      });
    } else {
      navigate({ to: "/jobs" });
    }
  };

  const openJobs = jobs?.filter((job) => job.status === "open") || [];
  const featuredJobs = openJobs.slice(0, 6);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 via-accent/5 to-background border-b">
        <div className="container py-20 lg:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              Find Your Dream Career Today
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              Connect with top employers and discover opportunities that match
              your skills and ambitions.
            </p>

            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by job title, skills, or company..."
                  className="pl-10 h-12"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="h-12 px-8">
                Search Jobs
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-b bg-card/50">
        <div className="container py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <div className="font-serif text-3xl font-bold text-foreground">
                {openJobs.length}+
              </div>
              <div className="text-sm text-muted-foreground">Active Jobs</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 mb-3">
                <Building2 className="h-6 w-6 text-accent" />
              </div>
              <div className="font-serif text-3xl font-bold text-foreground">
                500+
              </div>
              <div className="text-sm text-muted-foreground">Companies</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success/10 mb-3">
                <Users className="h-6 w-6 text-success" />
              </div>
              <div className="font-serif text-3xl font-bold text-foreground">
                10K+
              </div>
              <div className="text-sm text-muted-foreground">Job Seekers</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-info/10 mb-3">
                <TrendingUp className="h-6 w-6 text-info" />
              </div>
              <div className="font-serif text-3xl font-bold text-foreground">
                95%
              </div>
              <div className="text-sm text-muted-foreground">
                Success Rate
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-16">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-serif text-3xl font-bold mb-2">
                Featured Jobs
              </h2>
              <p className="text-muted-foreground">
                Discover the latest opportunities from top companies
              </p>
            </div>
            <Link to="/jobs">
              <Button variant="outline">View All Jobs</Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : featuredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredJobs.map((job) => (
                <JobCard key={job.jobId} job={job} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Briefcase className="h-10 w-10 text-muted-foreground" />}
              title="No Jobs Available"
              description="Check back soon for new opportunities."
            />
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/5 to-background border-t">
        <div className="container py-16 md:py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Ready to Take the Next Step?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of professionals finding their perfect career match
              on CareerHub.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" className="min-w-[200px]">
                  Get Started
                </Button>
              </Link>
              <Link to="/jobs">
                <Button size="lg" variant="outline" className="min-w-[200px]">
                  Browse Jobs
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
