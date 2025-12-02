const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const headers = {
  "Content-Type": "application/json",
};

export const fetchTasks = async (params = {}) => {
  const url = new URL(`${API_BASE_URL}/api/tasks`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.append(key, value);
    }
  });

  const res = await fetch(url, { method: "GET" });
  if (!res.ok) throw new Error("Failed to fetch tasks");
  return res.json();
};

export const createTask = async (task) => {
  const res = await fetch(`${API_BASE_URL}/api/tasks`, {
    method: "POST",
    headers,
    body: JSON.stringify(task),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || "Failed to create task");
  }
  return res.json();
};

export const updateTask = async (id, task) => {
  const res = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(task),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || "Failed to update task");
  }
  return res.json();
};

export const updateTaskStatus = async (id, status) => {
  const res = await fetch(`${API_BASE_URL}/api/tasks/${id}/status`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || "Failed to update task status");
  }
  return res.json();
};

export const deleteTask = async (id) => {
  const res = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || "Failed to delete task");
  }
  return res.json();
};

export const parseVoice = async (transcript) => {
  const res = await fetch(`${API_BASE_URL}/api/voice/parse`, {
    method: "POST",
    headers,
    body: JSON.stringify({ transcript }),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || "Failed to parse voice input");
  }
  return res.json();
};
