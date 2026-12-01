import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { PublicLayout, PageLoading } from "@/components/site/PublicLayout";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Projects from "@/pages/Projects";
import ProjectDetail from "@/pages/ProjectDetail";
import Services from "@/pages/Services";
import Process from "@/pages/Process";
import Founder from "@/pages/Founder";
import Contact from "@/pages/Contact";
import Privacy from "@/pages/Privacy";
import NotFound from "@/pages/NotFound";
import { AuthProvider, RequireAdmin } from "@/admin/auth";

// The admin bundle is loaded only when someone opens /admin.
const AdminLayout = lazy(() => import("@/admin/AdminLayout"));
const Login = lazy(() => import("@/admin/pages/Login"));
const ResetPassword = lazy(() => import("@/admin/pages/Login").then((m) => ({ default: m.ResetPassword })));
const Dashboard = lazy(() => import("@/admin/pages/Dashboard"));
const ProjectsAdmin = lazy(() => import("@/admin/pages/ProjectsAdmin"));
const ProjectEditor = lazy(() => import("@/admin/pages/ProjectEditor"));
const MediaAdmin = lazy(() => import("@/admin/pages/MediaAdmin"));
const HomepageAdmin = lazy(() => import("@/admin/pages/HomepageAdmin"));
const SettingsAdmin = lazy(() => import("@/admin/pages/SettingsAdmin"));
const EnquiriesAdmin = lazy(() => import("@/admin/pages/EnquiriesAdmin"));
const content = () => import("@/admin/pages/ContentAdmin");
const PagesAdmin = lazy(() => content().then((m) => ({ default: m.PagesAdmin })));
const ServicesAdmin = lazy(() => content().then((m) => ({ default: m.ServicesAdmin })));
const TestimonialsAdmin = lazy(() => content().then((m) => ({ default: m.TestimonialsAdmin })));
const TeamAdmin = lazy(() => content().then((m) => ({ default: m.TeamAdmin })));
const AwardsAdmin = lazy(() => content().then((m) => ({ default: m.AwardsAdmin })));
const CategoriesAdmin = lazy(() => content().then((m) => ({ default: m.CategoriesAdmin })));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="projects" element={<Projects />} />
              <Route path="projects/:slug" element={<ProjectDetail />} />
              <Route path="services" element={<Services />} />
              <Route path="process" element={<Process />} />
              <Route path="founder" element={<Founder />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="admin/login" element={<Login />} />
            <Route path="admin/reset-password" element={<ResetPassword />} />
            <Route
              path="admin"
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="projects" element={<ProjectsAdmin />} />
              <Route path="projects/new" element={<ProjectEditor />} />
              <Route path="projects/:id" element={<ProjectEditor />} />
              <Route path="categories" element={<CategoriesAdmin />} />
              <Route path="media" element={<MediaAdmin />} />
              <Route path="homepage" element={<HomepageAdmin />} />
              <Route path="pages" element={<PagesAdmin />} />
              <Route path="services" element={<ServicesAdmin />} />
              <Route path="testimonials" element={<TestimonialsAdmin />} />
              <Route path="team" element={<TeamAdmin />} />
              <Route path="awards" element={<AwardsAdmin />} />
              <Route path="enquiries" element={<EnquiriesAdmin />} />
              <Route path="settings" element={<SettingsAdmin />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
