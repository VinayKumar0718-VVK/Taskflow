import React from "react";
import { IconEdit, IconTrash } from "./Icons";

const TaskCard = ({ task, onEdit, onDelete, onDragStart, isDragging }) => {
  const initials = task.assignedToName
    ? task.assignedToName
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : null;

  return (
    <div
      className={`task-card${isDragging ? " dragging" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
    >
      <div className="task-card-top">
        <div className="task-card-title">{task.title}</div>
      </div>

      {task.description && (
        <div className="task-card-desc">{task.description}</div>
      )}

      <div className="task-card-meta">
        <span className={`priority-badge priority-${task.priority}`}>
          {task.priority}
        </span>

        {task.assignedToName && (
          <div className="task-card-assignee">
            <div className="assignee-avatar">{initials}</div>
          </div>
        )}
      </div>

      {task.dueDate && (
        <div style={{ marginTop: 8, fontSize: 12, color: "var(--ink-400)" }}>
          Due {new Date(task.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
        </div>
      )}

      <div className="task-card-actions">
        <button className="icon-btn" onClick={() => onEdit(task)} aria-label="Edit task">
          <IconEdit />
        </button>
        <button className="icon-btn danger" onClick={() => onDelete(task)} aria-label="Delete task">
          <IconTrash />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
