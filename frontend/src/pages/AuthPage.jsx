import React from "react";

function AuthPage({
  authMode,
  isLoading,
  loginForm,
  adminSetupForm,
  setAuthMode,
  setLoginForm,
  setAdminSetupForm,
  onLogin,
  onAdminSetup
}) {
  return (
    <section className="auth-grid">
      <div className="panel">
        <div className="panel-header">
          <button
            className={authMode === "login" ? "tab active" : "tab"}
            onClick={() => setAuthMode("login")}
          >
            Login
          </button>
          <button
            className={authMode === "setup" ? "tab active" : "tab"}
            onClick={() => setAuthMode("setup")}
          >
            Setup Admin
          </button>
        </div>

        {authMode === "login" ? (
          <form className="form-grid" onSubmit={onLogin}>
            <label>
              Email
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) =>
                  setLoginForm((current) => ({
                    ...current,
                    email: event.target.value
                  }))
                }
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((current) => ({
                    ...current,
                    password: event.target.value
                  }))
                }
                required
              />
            </label>
            <button className="primary-button" type="submit" disabled={isLoading}>
              {isLoading ? "Working..." : "Login"}
            </button>
          </form>
        ) : (
          <form className="form-grid" onSubmit={onAdminSetup}>
            <label>
              Admin Name
              <input
                value={adminSetupForm.name}
                onChange={(event) =>
                  setAdminSetupForm((current) => ({
                    ...current,
                    name: event.target.value
                  }))
                }
                required
              />
            </label>
            <label>
              Admin Email
              <input
                type="email"
                value={adminSetupForm.email}
                onChange={(event) =>
                  setAdminSetupForm((current) => ({
                    ...current,
                    email: event.target.value
                  }))
                }
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={adminSetupForm.password}
                onChange={(event) =>
                  setAdminSetupForm((current) => ({
                    ...current,
                    password: event.target.value
                  }))
                }
                required
              />
            </label>
            <button className="primary-button" type="submit" disabled={isLoading}>
              {isLoading ? "Working..." : "Create First Admin"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default AuthPage;
