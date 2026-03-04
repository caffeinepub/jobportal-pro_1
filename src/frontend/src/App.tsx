import { RouterProvider, createRouter, createRoute, createRootRoute } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ProfileSetupModal } from "./components/ProfileSetupModal";
import { useGetCallerUserProfile } from "./hooks/useQueries";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

// Import pages
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { JobListingsPage } from "./pages/JobListingsPage";
import { JobDetailsPage } from "./pages/JobDetailsPage";
import { JobSeekerDashboardPage } from "./pages/JobSeekerDashboardPage";
import { ProfilePage } from "./pages/ProfilePage";
import { MyApplicationsPage } from "./pages/MyApplicationsPage";
import { SavedJobsPage } from "./pages/SavedJobsPage";
import { EmployerDashboardPage } from "./pages/EmployerDashboardPage";
import { PostJobPage } from "./pages/PostJobPage";
import { ManageJobsPage } from "./pages/ManageJobsPage";
import { ApplicantsPage } from "./pages/ApplicantsPage";

// Root layout component
function RootLayout({ children }: { children: React.ReactNode }) {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();

  const showProfileSetup =
    identity && !isInitializing && !isLoading && isFetched && userProfile === null;

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <Toaster />
      <ProfileSetupModal open={showProfileSetup || false} />
    </ThemeProvider>
  );
}

// Define routes
const rootRoute = createRootRoute({
  component: () => {
    return (
      <RootLayout>
        <Outlet />
      </RootLayout>
    );
  },
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/register",
  component: RegisterPage,
});

const jobsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/jobs",
  component: JobListingsPage,
});

const jobDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/jobs/$jobId",
  component: JobDetailsPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: JobSeekerDashboardPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});

const myApplicationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/my-applications",
  component: MyApplicationsPage,
});

const savedJobsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/saved-jobs",
  component: SavedJobsPage,
});

const employerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/employer/dashboard",
  component: EmployerDashboardPage,
});

const postJobRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/employer/post-job",
  component: PostJobPage,
});

const manageJobsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/employer/jobs",
  component: ManageJobsPage,
});

const applicantsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/employer/applicants",
  component: ApplicantsPage,
});

// Create route tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  registerRoute,
  jobsRoute,
  jobDetailsRoute,
  dashboardRoute,
  profileRoute,
  myApplicationsRoute,
  savedJobsRoute,
  employerDashboardRoute,
  postJobRoute,
  manageJobsRoute,
  applicantsRoute,
]);

// Create router
const router = createRouter({ routeTree });

// Import Outlet after router is created
import { Outlet } from "@tanstack/react-router";

export default function App() {
  return <RouterProvider router={router} />;
}
