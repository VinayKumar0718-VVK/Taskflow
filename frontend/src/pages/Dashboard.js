import React, { useEffect, useState } from "react";
import { taskService } from "../services/taskService";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [mySummary, setMySummary] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [overall, mine, tasks] = await Promise.all([
          taskService.getSummary(false),
          taskService.getSummary(true),
          taskService.getMyTasks(),
        ]);
        setSummary(overall);
        setMySummary(mine);
        setRecentTasks(tasks.slice(0, 6));
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <div className="loading-screen"><span className="spinner" />Loading dashboard...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Overview</div>
          <div className="page-title">Welcome back, {user?.fullName?.split(" ")[0]}</div>
          <div className="page-subtitle">Here's what's happening across your team's work</div>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card total">
          <div className="summary-card-label">Total Tasks</div>
          <div className="summary-card-value">{summary?.totalTasks ?? 0}</div>
        </div>
        <div className="summary-card todo">
          <div className="summary-card-label">To Do</div>
          <div className="summary-card-value">{summary?.todoCount ?? 0}</div>
        </div>
        <div className="summary-card progress">
          <div className="summary-card-label">In Progress</div>
          <div className="summary-card-value">{summary?.inProgressCount ?? 0}</div>
        </div>
        <div className="summary-card done">
          <div className="summary-card-label">Completed</div>
          <div className="summary-card-value">{summary?.doneCount ?? 0}</div>
        </div>
      </div>

      <div style={{ background: "var(--white)", border: "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: "20px 22px", marginBottom: 24 }}>
        <div style={{ fontWeight: 600, marginBottom: 14 }}>Your tasks ({mySummary?.totalTasks ?? 0} assigned)</div>
        {recentTasks.length === 0 ? (
          <div className="empty-column">No tasks assigned to you yet.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recentTasks.map((t) => (
              <div
                key={t.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 14px",
                  background: "var(--paper-200)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{t.title}</div>
                  <div style={{ fontSize: 12, color: "var(--ink-400)" }}>
                    {t.status.replace("_", " ")}
                    {t.dueDate ? ` · Due ${new Date(t.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : ""}
                  </div>
                </div>
                <span className={`priority-badge priority-${t.priority}`}>{t.priority}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
