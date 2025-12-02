import { useEffect, useState } from "react";
import {
  fetchTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from "./api";

import Header from "./components/Header";
import FiltersBar from "./components/FiltersBar";
import TaskForm from "./components/TaskForm";
import TaskBoard from "./components/TaskBoard";
import TaskList from "./components/TaskList";
import VoiceTaskModal from "./components/VoiceTaskModal";
import ToastContainer from "./components/ToastContainer";
import ConfirmModal from "./components/ConfirmModal";

import "./styles.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [viewMode, setViewMode] = useState("board");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = (type, message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const requestDeleteTask = (id) => {
    setConfirmDeleteId(id);
  };

  const loadTasks = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchTasks({
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        search: search || undefined,
      });
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load tasks");
      showToast("error", err.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [statusFilter, priorityFilter, search]);

  const handleCreateOrUpdateTask = async (payload, id) => {
    try {
      if (id) {
        await updateTask(id, payload);
        showToast("success", "Task updated successfully");
      } else {
        await createTask(payload);
        showToast("success", "Task created successfully");
      }
      setShowTaskForm(false);
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      console.error(err);
      showToast("error", err.message || "Failed to save task");
    }
  };

  const executeDeleteTask = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteTask(confirmDeleteId);
      showToast("success", "Task deleted successfully");
      await loadTasks();
    } catch (err) {
      console.error(err);
      showToast("error", err.message || "Failed to delete task");
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateTaskStatus(id, status);
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      showToast("success", "Task moved successfully");
    } catch (err) {
      console.error(err);
      showToast("error", err.message || "Failed to update status");
      await loadTasks();
    }
  };

  const handleVoiceCreateTask = async (payload) => {
    try {
      await createTask(payload);
      showToast("success", "Task created from voice successfully");
      setShowVoiceModal(false);
      await loadTasks();
    } catch (err) {
      console.error(err);
      showToast("error", err.message || "Failed to create task");
    }
  };

  const filteredTasks = tasks;

  return (
    <div className="app">
      <Header
        onAddTaskClick={() => {
          setEditingTask(null);
          setShowTaskForm(true);
        }}
        onVoiceTaskClick={() => setShowVoiceModal(true)}
      />

      <FiltersBar
        viewMode={viewMode}
        setViewMode={setViewMode}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        search={search}
        setSearch={setSearch}
      />

      {loading && <div className="info">Loading tasks...</div>}
      {error && <div className="alert error">{error}</div>}

      {!loading && !error && (
        <>
          {viewMode === "board" ? (
            <TaskBoard
              tasks={filteredTasks}
              onEdit={(task) => {
                setEditingTask(task);
                setShowTaskForm(true);
              }}
              onDelete={requestDeleteTask}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <TaskList
              tasks={filteredTasks}
              onEdit={(task) => {
                setEditingTask(task);
                setShowTaskForm(true);
              }}
              onDelete={requestDeleteTask}
            />
          )}
        </>
      )}

      {showTaskForm && (
        <TaskForm
          initialTask={editingTask}
          onSave={handleCreateOrUpdateTask}
          onCancel={() => {
            setShowTaskForm(false);
            setEditingTask(null);
          }}
        />
      )}

      {showVoiceModal && (
        <VoiceTaskModal
          onClose={() => setShowVoiceModal(false)}
          onCreateTask={handleVoiceCreateTask}
        />
      )}
      {confirmDeleteId && (
        <ConfirmModal
          message="This action cannot be undone. Do you want to delete this task?"
          onCancel={() => setConfirmDeleteId(null)}
          onConfirm={executeDeleteTask}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
