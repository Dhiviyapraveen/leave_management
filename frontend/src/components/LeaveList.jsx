import React from "react";

function LeaveList({ currentUser, leaves, onApprove, onReject, onCancel }) {
  if (!leaves.length) {
    return <p className="empty-state">No leave requests yet.</p>;
  }

  return (
    <div className="table-list">
      {leaves.map((leave) => {
        const canReview =
          (currentUser.role === "manager" || currentUser.role === "admin") &&
          leave.status === "pending";
        const canCancel =
          currentUser.role === "employee" &&
          ["pending", "approved"].includes(leave.status);

        return (
          <div className="record" key={leave._id}>
            <div>
              <strong>
                {leave.employeeId?.name || "Employee"} | {leave.type}
              </strong>
              <p>
                {formatDate(leave.fromDate)} to {formatDate(leave.toDate)} |{" "}
                {leave.days} day(s)
              </p>
              <p>Manager: {leave.managerId?.name || "Not assigned"}</p>
              {leave.reason ? <p>Reason: {leave.reason}</p> : null}
            </div>

            <div className="inline-actions stacked">
              <span className={`pill status-${leave.status}`}>{leave.status}</span>
              {canReview ? (
                <>
                  <button className="primary-button" onClick={() => onApprove(leave._id)}>
                    Approve
                  </button>
                  <button className="secondary-button" onClick={() => onReject(leave._id)}>
                    Reject
                  </button>
                </>
              ) : null}
              {canCancel ? (
                <button className="secondary-button" onClick={() => onCancel(leave._id)}>
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function formatDate(value) {
  return new Date(value).toLocaleDateString();
}

export default LeaveList;
