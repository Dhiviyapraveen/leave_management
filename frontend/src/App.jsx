import React, { useEffect, useState } from "react";
import AppLayout from "./components/AppLayout";
import AuthPage from "./pages/AuthPage";
import AdminPage from "./pages/AdminPage";
import EmployeePage from "./pages/EmployeePage";
import ManagerPage from "./pages/ManagerPage";
import {
  emptyAdminSetupForm,
  emptyCreateUserForm,
  emptyLeaveForm,
  emptyLoginForm
} from "./constants/forms";
import { apiRequest } from "./services/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("leave_token") || "");
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);
  const [team, setTeam] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loginForm, setLoginForm] = useState(emptyLoginForm);
  const [adminSetupForm, setAdminSetupForm] = useState(emptyAdminSetupForm);
  const [createUserForm, setCreateUserForm] = useState(emptyCreateUserForm);
  const [assignManager, setAssignManager] = useState({});
  const [leaveForm, setLeaveForm] = useState(emptyLeaveForm);
  const [authMode, setAuthMode] = useState("login");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isAuthenticated = Boolean(token && currentUser);

  let dashboardTitle = "Leave Management";

  if (currentUser?.role === "admin") {
    dashboardTitle = "Admin Control Center";
  } else if (currentUser?.role === "manager") {
    dashboardTitle = "Manager Review Board";
  } else if (currentUser?.role === "employee") {
    dashboardTitle = "Employee Leave Desk";
  }

  useEffect(() => {
    if (!token) {
      setCurrentUser(null);
      return;
    }

    loadDashboard(token);
  }, [token]);

  const updateMessage = (type, message) => {
    if (type === "error") {
      setError(message);
      setSuccess("");
      return;
    }

    setSuccess(message);
    setError("");
  };

  const loadDashboard = async (authToken = token) => {
    try {
      setIsLoading(true);
      setError("");

      const me = await apiRequest("/auth/me", {}, authToken);
      setCurrentUser(me);

      if (me.role === "admin") {
        const [usersData, managersData, leavesData] = await Promise.all([
          apiRequest("/auth/users", {}, authToken),
          apiRequest("/auth/managers", {}, authToken),
          apiRequest("/leave", {}, authToken)
        ]);

        setUsers(usersData);
        setManagers(managersData);
        setLeaves(leavesData);
        setTeam([]);
      } else if (me.role === "manager") {
        const [teamData, leavesData] = await Promise.all([
          apiRequest("/auth/my-team", {}, authToken),
          apiRequest("/leave", {}, authToken)
        ]);

        setTeam(teamData);
        setLeaves(leavesData);
        setUsers([]);
        setManagers([]);
      } else {
        const leavesData = await apiRequest("/leave", {}, authToken);

        setLeaves(leavesData);
        setUsers([]);
        setManagers([]);
        setTeam([]);
      }
    } catch (requestError) {
      localStorage.removeItem("leave_token");
      setToken("");
      setCurrentUser(null);
      updateMessage("error", requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      setIsLoading(true);
      const data = await apiRequest(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(loginForm)
        },
        ""
      );

      localStorage.setItem("leave_token", data.token);
      setToken(data.token);
      setLoginForm(emptyLoginForm);
      updateMessage("success", "Login successful");
    } catch (requestError) {
      updateMessage("error", requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminSetup = async (event) => {
    event.preventDefault();

    try {
      setIsLoading(true);
      const data = await apiRequest(
        "/auth/register-admin",
        {
          method: "POST",
          body: JSON.stringify(adminSetupForm)
        },
        ""
      );

      localStorage.setItem("leave_token", data.token);
      setToken(data.token);
      setAdminSetupForm(emptyAdminSetupForm);
      updateMessage("success", "Admin account created");
    } catch (requestError) {
      updateMessage("error", requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();

    try {
      setIsLoading(true);
      const payload = {
        ...createUserForm,
        managerId:
          createUserForm.role === "employee" ? createUserForm.managerId : undefined
      };

      await apiRequest("/auth/users", {
        method: "POST",
        body: JSON.stringify(payload)
      }, token);

      setCreateUserForm(emptyCreateUserForm);
      updateMessage("success", "User created successfully");
      await loadDashboard();
    } catch (requestError) {
      updateMessage("error", requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssignManager = async (employeeId, currentManagerId = "") => {
    try {
      setIsLoading(true);
      const managerId = assignManager[employeeId] || currentManagerId;

      if (!managerId) {
        updateMessage("error", "Please select a manager first");
        return;
      }

      await apiRequest(
        `/auth/users/${employeeId}/manager`,
        {
          method: "PATCH",
          body: JSON.stringify({ managerId })
        },
        token
      );

      updateMessage("success", "Manager assigned successfully");
      await loadDashboard();
    } catch (requestError) {
      updateMessage("error", requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyLeave = async (event) => {
    event.preventDefault();

    try {
      setIsLoading(true);

      await apiRequest(
        "/leave",
        {
          method: "POST",
          body: JSON.stringify(leaveForm)
        },
        token
      );

      setLeaveForm(emptyLeaveForm);
      updateMessage("success", "Leave request submitted");
      await loadDashboard();
    } catch (requestError) {
      updateMessage("error", requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLeaveStatus = async (leaveId, status) => {
    try {
      setIsLoading(true);

      await apiRequest(
        `/leave/${leaveId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status })
        },
        token
      );

      updateMessage("success", `Leave ${status}`);
      await loadDashboard();
    } catch (requestError) {
      updateMessage("error", requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelLeave = async (leaveId) => {
    try {
      setIsLoading(true);

      await apiRequest(
        `/leave/${leaveId}/cancel`,
        {
          method: "PATCH"
        },
        token
      );

      updateMessage("success", "Leave cancelled");
      await loadDashboard();
    } catch (requestError) {
      updateMessage("error", requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("leave_token");
    setToken("");
    setCurrentUser(null);
    setUsers([]);
    setManagers([]);
    setTeam([]);
    setLeaves([]);
    setError("");
    setSuccess("");
  };

  return (
    <AppLayout
      title={dashboardTitle}
      currentUser={currentUser}
      isAuthenticated={isAuthenticated}
      error={error}
      success={success}
      onLogout={logout}
    >
      {!isAuthenticated ? (
        <AuthPage
          authMode={authMode}
          isLoading={isLoading}
          loginForm={loginForm}
          adminSetupForm={adminSetupForm}
          setAuthMode={setAuthMode}
          setLoginForm={setLoginForm}
          setAdminSetupForm={setAdminSetupForm}
          onLogin={handleLogin}
          onAdminSetup={handleAdminSetup}
        />
      ) : null}

      {currentUser?.role === "admin" ? (
        <AdminPage
          isLoading={isLoading}
          createUserForm={createUserForm}
          managers={managers}
          users={users}
          leaves={leaves}
          assignManager={assignManager}
          setCreateUserForm={setCreateUserForm}
          setAssignManager={setAssignManager}
          onCreateUser={handleCreateUser}
          onAssignManager={handleAssignManager}
          onApproveLeave={(leaveId) => handleLeaveStatus(leaveId, "approved")}
          onRejectLeave={(leaveId) => handleLeaveStatus(leaveId, "rejected")}
          currentUser={currentUser}
        />
      ) : null}

      {currentUser?.role === "manager" ? (
        <ManagerPage
          team={team}
          leaves={leaves}
          currentUser={currentUser}
          onApproveLeave={(leaveId) => handleLeaveStatus(leaveId, "approved")}
          onRejectLeave={(leaveId) => handleLeaveStatus(leaveId, "rejected")}
        />
      ) : null}

      {currentUser?.role === "employee" ? (
        <EmployeePage
          currentUser={currentUser}
          leaveForm={leaveForm}
          setLeaveForm={setLeaveForm}
          leaves={leaves}
          isLoading={isLoading}
          onApplyLeave={handleApplyLeave}
          onCancelLeave={handleCancelLeave}
        />
      ) : null}
    </AppLayout>
  );
}

export default App;
