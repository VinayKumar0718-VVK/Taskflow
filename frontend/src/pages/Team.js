import React, { useEffect, useState } from "react";
import { userService, taskService } from "../services/taskService";

const Team = () => {
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [userList, taskList] = await Promise.all([
          userService.getAllUsers(),
          taskService.getAllTasks(),
        ]);
        setUsers(userList);
        setTasks(taskList);
      } catch (err) {
        console.error("Failed to load team data", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const taskCountFor = (userId) =>
    tasks.filter((t) => t.assignedToId === userId).length;

  const doneCountFor = (userId) =>
    tasks.filter((t) => t.assignedToId === userId && t.status === "DONE").length;

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="spinner" />
        Loading team...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">People</div>
          <div className="page-title">Team</div>
          <div className="page-subtitle">
            {users.length} member{users.length !== 1 ? "s" : ""} with access to this workspace
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 16,
        }}
      >
        {users.map((u) => {
          const initials = u.fullName
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
          const total = taskCountFor(u.id);
          const done = doneCountFor(u.id);

          return (
            <div
              key={u.id}
              style={{
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: "var(--radius-md)",
                padding: "20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: "50%",
                    background: "var(--teal-500)",
                    color: "var(--white)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: 15,
                    flexShrink: 0,
                  }}
                >
                  {initials}
                </div>
                <div style={{ overflow: "hidden" }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{u.fullName}</div>
                  <div style={{ fontSize: 12, color: "var(--ink-400)" }}>{u.email}</div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span
                  className="priority-badge"
                  style={{
                    background: u.role === "ADMIN" ? "var(--amber-100)" : "var(--paper-200)",
                    color: u.role === "ADMIN" ? "var(--amber-600)" : "var(--ink-400)",
                  }}
                >
                  {u.role}
                </span>
                <span style={{ color: "var(--ink-400)" }}>
                  {done}/{total} tasks done
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Team;
