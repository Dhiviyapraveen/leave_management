import React from "react";
import LeaveList from "../components/LeaveList";

function AdminPage({
  isLoading,
  createUserForm,
  managers,
  users,
  leaves,
  assignManager,
  setCreateUserForm,
  setAssignManager,
  onCreateUser,
  onAssignManager,
  onApproveLeave,
  onRejectLeave,
  currentUser
}) {
  return (
    <section className="dashboard-grid">
      <div className="panel">
        <h2>Create Manager or Employee</h2>
        <form className="form-grid" onSubmit={onCreateUser}>
          <label>
            Name
            <input
              value={createUserForm.name}
              onChange={(event) =>
                setCreateUserForm((current) => ({
                  ...current,
                  name: event.target.value
                }))
              }
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={createUserForm.email}
              onChange={(event) =>
                setCreateUserForm((current) => ({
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
              value={createUserForm.password}
              onChange={(event) =>
                setCreateUserForm((current) => ({
                  ...current,
                  password: event.target.value
                }))
              }
              required
            />
          </label>
          <label>
            Role
            <select
              value={createUserForm.role}
              onChange={(event) =>
                setCreateUserForm((current) => ({
                  ...current,
                  role: event.target.value,
                  managerId: event.target.value === "employee" ? current.managerId : ""
                }))
              }
            >
              <option value="manager">Manager</option>
              <option value="employee">Employee</option>
            </select>
          </label>
          {createUserForm.role === "employee" ? (
            <label>
              Assign Manager
              <select
                value={createUserForm.managerId}
                onChange={(event) =>
                  setCreateUserForm((current) => ({
                    ...current,
                    managerId: event.target.value
                  }))
                }
                required
              >
                <option value="">Select manager</option>
                {managers.map((manager) => (
                  <option key={manager._id} value={manager._id}>
                    {manager.name} ({manager.email})
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <button className="primary-button" type="submit" disabled={isLoading}>
            {isLoading ? "Saving..." : "Create User"}
          </button>
        </form>
      </div>

      <div className="panel">
        <h2>Users and Manager Assignment</h2>
        <div className="table-list">
          {users.map((user) => (
            <div className="record" key={user._id}>
              <div>
                <strong>{user.name}</strong>
                <p>{user.email}</p>
                <p>
                  {user.role}
                  {user.managerId?.name ? ` | Manager: ${user.managerId.name}` : ""}
                </p>
              </div>
              {user.role === "employee" ? (
                <div className="inline-actions">
                  <select
                    value={assignManager[user._id] || user.managerId?._id || ""}
                    onChange={(event) =>
                      setAssignManager((current) => ({
                        ...current,
                        [user._id]: event.target.value
                      }))
                    }
                  >
                    <option value="">Select manager</option>
                    {managers.map((manager) => (
                      <option key={manager._id} value={manager._id}>
                        {manager.name}
                      </option>
                    ))}
                  </select>
                  <button
                    className="secondary-button"
                    onClick={() => onAssignManager(user._id, user.managerId?._id)}
                    disabled={isLoading || !(assignManager[user._id] || user.managerId?._id)}
                  >
                    Assign
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className="panel wide">
        <h2>All Leave Requests</h2>
        <LeaveList
          currentUser={currentUser}
          leaves={leaves}
          onApprove={onApproveLeave}
          onReject={onRejectLeave}
        />
      </div>
    </section>
  );
}

export default AdminPage;
