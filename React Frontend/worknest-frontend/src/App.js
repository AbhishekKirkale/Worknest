import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/Login";
import DashboardLayout from "./layout/DashboardLayout";
import DashboardHome from "./pages/Dashboard";
import CreateUserPage from "./pages/CreateUserPage";
import RegisterUser from "./pages/RegisterUser";
import UsersPage from "./pages/UsersPage";
import WorkspaceListPage from "./pages/WorkspaceListPage";
import CreateWorkspacePage from "./pages/CreateWorkspacePage";
import CreateTask from "./pages/CreateTask";
import TasksPage from "./pages/TasksPage";
import WorkspaceProjects from "./pages/WorkspaceProjects";
import CreateCompany from "./pages/CreateCompany";
import CompanyList from "./pages/CompanyList";
import ProtectedRoute from "./auth/ProtectedRoute";
import RoleRoute from "./auth/RoleRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Login */}
        <Route path="/login" element={<LoginPage />} />

        {/* Dashboard Layout (Protected) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard Home */}
          <Route index element={<DashboardHome />} />

          {/* Company Routes */}
          <Route path="create-company" element={<CreateCompany />} />
          <Route path="companies" element={<CompanyList />} />

          {/* User Routes */}
          <Route path="create-user" element={<CreateUserPage />} />
          <Route path="users" element={<UsersPage />} />

          {/* Workspace Routes */}
          <Route path="workspaces" element={<WorkspaceListPage />} />
          <Route path="workspaces/create" element={<CreateWorkspacePage />} />

          {/* Task Routes */}
          <Route path="tasks" element={<TasksPage />} />
          <Route path="tasks/create" element={<CreateTask />} />

          {/* 🔥 IMPORTANT — Workspace inside Dashboard */}
          <Route path="workspace/:id" element={<WorkspaceProjects />} />

        </Route>

        {/* Register (Role Based) */}
        <Route
          path="/register"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={["SUPER_ADMIN", "ADMIN"]}>
                <RegisterUser />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;