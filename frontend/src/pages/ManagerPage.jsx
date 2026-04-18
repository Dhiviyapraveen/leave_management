import React from "react";
import LeaveList from "../components/LeaveList";

function ManagerPage({ team, leaves, currentUser, onApproveLeave, onRejectLeave }) {
  return (
    <section className="dashboard-grid">
      <div className="panel">
        <h2>My Team</h2>
        <div className="table-list">
          {team.map((member) => (
            <div className="record" key={member._id}>
              <div>
                <strong>{member.name}</strong>
                <p>{member.email}</p>
              </div>
              <div className="balance-block">
                <span>WFH: {member.leaveBalance?.wfh}</span>
                <span>Casual: {member.leaveBalance?.casual}</span>
                <span>Sick: {member.leaveBalance?.sick}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel wide">
        <h2>Team Leave Decisions</h2>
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

export default ManagerPage;
