import React from "react";
import LeaveList from "../components/LeaveList";

function EmployeePage({
  currentUser,
  leaveForm,
  setLeaveForm,
  leaves,
  isLoading,
  onApplyLeave,
  onCancelLeave
}) {
  return (
    <section className="dashboard-grid">
      <div className="panel">
        <h2>Apply Leave</h2>
        <div className="balance-banner">
          <span>WFH: {currentUser.leaveBalance?.wfh}</span>
          <span>Casual: {currentUser.leaveBalance?.casual}</span>
          <span>Sick: {currentUser.leaveBalance?.sick}</span>
        </div>
        <form className="form-grid" onSubmit={onApplyLeave}>
          <label>
            Leave Type
            <select
              value={leaveForm.type}
              onChange={(event) =>
                setLeaveForm((current) => ({
                  ...current,
                  type: event.target.value
                }))
              }
            >
              <option value="casual">Casual</option>
              <option value="sick">Sick</option>
              <option value="wfh">WFH</option>
            </select>
          </label>
          <label>
            From Date
            <input
              type="date"
              value={leaveForm.fromDate}
              onChange={(event) =>
                setLeaveForm((current) => ({
                  ...current,
                  fromDate: event.target.value
                }))
              }
              required
            />
          </label>
          <label>
            To Date
            <input
              type="date"
              value={leaveForm.toDate}
              onChange={(event) =>
                setLeaveForm((current) => ({
                  ...current,
                  toDate: event.target.value
                }))
              }
              required
            />
          </label>
          <label>
            Reason
            <textarea
              rows="4"
              value={leaveForm.reason}
              onChange={(event) =>
                setLeaveForm((current) => ({
                  ...current,
                  reason: event.target.value
                }))
              }
            />
          </label>
          <button className="primary-button" type="submit" disabled={isLoading}>
            {isLoading ? "Submitting..." : "Apply Leave"}
          </button>
        </form>
      </div>

      <div className="panel wide">
        <h2>My Leave Requests</h2>
        <LeaveList currentUser={currentUser} leaves={leaves} onCancel={onCancelLeave} />
      </div>
    </section>
  );
}

export default EmployeePage;
