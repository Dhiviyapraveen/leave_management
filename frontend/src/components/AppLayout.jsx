import React from "react";

function AppLayout({
  title,
  currentUser,
  isAuthenticated,
  error,
  success,
  onLogout,
  children
}) {
  return (
    <div className="app-shell">
      <div className="backdrop" />
      <main className="page">
        <section className="hero-card">
          <p className="eyebrow">Role-Based Leave Management</p>
          <div className="hero-top">
            <div>
              <h1>{title}</h1>
              <p className="hero-copy">
                Admin creates managers and employees, assigns reporting lines,
                managers review team leave requests, and employees can apply for
                or cancel leave.
              </p>
            </div>
            {isAuthenticated ? (
              <button className="secondary-button" onClick={onLogout}>
                Logout
              </button>
            ) : null}
          </div>

          {currentUser ? (
            <div className="status-bar">
              <span>{currentUser.name}</span>
              <span className="pill">{currentUser.role}</span>
              <span>{currentUser.email}</span>
            </div>
          ) : null}

          {error ? <p className="message error">{error}</p> : null}
          {success ? <p className="message success">{success}</p> : null}
        </section>

        {children}
      </main>
    </div>
  );
}

export default AppLayout;
