import React, { useEffect, useState, useCallback } from "react";
import { taskService, userService } from "../services/taskService";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import { IconPlus } from "../components/Icons";

const COLUMNS = [
  { key: "TODO", label: "To Do", dotClass: "dot-todo" },
  { key: "IN_PROGRESS", label: "In Progress", dotClass: "dot-progress" },
  { key: "DONE", label: "Done", dotClass: "dot-done" },
];

const Board = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all | mine
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taskList, userList] = await Promise.all([
        filter === "mine" ? taskService.getMyTasks() : taskService.getAllTasks(),
        userService.getAllUsers(),
      ]);
      setTasks(taskList);
      setUsers(userList);
    } catch (err) {
      setError("Could not load tasks. Please check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = async (e, status) => {
    e.preventDefault();
    if (!draggedTask || draggedTask.status === status) {
      setDraggedTask(null);
      return;
    }
    const updated = tasks.map((t) =>
      t.id === draggedTask.id ? { ...t, status } : t
    );
    setTasks(updated);
    setDraggedTask(null);

    try {
      await taskService.updateStatus(draggedTask.id, status);
    } catch (err) {
      setError("Could not update task status.");
      loadData();
    }
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSave = async (formData) => {
    if (editingTask) {
      await taskService.updateTask(editingTask.id, formData);
    } else {
      await taskService.createTask(formData);
    }
    await loadData();
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await taskService.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      setError("Could not delete task.");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Workspace</div>
          <div className="page-title">Task Board</div>
          <div className="page-subtitle">Drag cards between columns to update their status</div>
        </div>
        <button className="btn btn-accent" onClick={openCreateModal}>
          <IconPlus />
          New task
        </button>
      </div>

      <div className="toolbar">
        <div className="toggle-group">
          <button
            className={`toggle-btn${filter === "all" ? " active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All tasks
          </button>
          <button
            className={`toggle-btn${filter === "mine" ? " active" : ""}`}
            onClick={() => setFilter("mine")}
          >
            Assigned to me
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="loading-screen"><span className="spinner" />Loading board...</div>
      ) : (
        <div className="board">
          {COLUMNS.map((col) => {
            const columnTasks = tasks.filter((t) => t.status === col.key);
            return (
              <div
                key={col.key}
                className="board-column"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, col.key)}
              >
                <div className="board-column-header">
                  <div className="board-column-title">
                    <span className={`board-column-dot ${col.dotClass}`} />
                    {col.label}
                  </div>
                  <span className="board-column-count">{columnTasks.length}</span>
                </div>

                {columnTasks.length === 0 ? (
                  <div className="empty-column">Drop a task here</div>
                ) : (
                  columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={openEditModal}
                      onDelete={handleDelete}
                      onDragStart={handleDragStart}
                      isDragging={draggedTask?.id === task.id}
                    />
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        task={editingTask}
        users={users}
      />
    </div>
  );
};

export default Board;
