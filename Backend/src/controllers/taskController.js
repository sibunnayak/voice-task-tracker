import { Task } from "../models/task.js";
import { Op } from "sequelize";
import logger from "../config/logger.js";

export const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    logger.info("Creating task", {
      body: { title, status, priority, dueDate },
    });

    if (!title) {
      logger.warn("Create task failed: title missing");
      return res.status(400).json({ message: "Title is required" });
    }

    const task = await Task.create({
      title,
      description: description || null,
      status: status || "todo",
      priority: priority || "medium",
      dueDate: dueDate ? new Date(dueDate) : null,
    });
    logger.info("Task created successfully", { taskId: task.id });
    res.status(201).json(task);
  } catch (err) {
    logger.error("Error in createTask", {
      error: err.message,
      stack: err.stack,
    });
    next(err);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const { status, priority, dueFrom, dueTo, search } = req.query;
    logger.info("Fetching tasks", {
      query: { status, priority, dueFrom, dueTo, search },
    });
    const where = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;

    if (dueFrom || dueTo) {
      where.dueDate = {};
      if (dueFrom) where.dueDate[Op.gte] = new Date(dueFrom);
      if (dueTo) where.dueDate[Op.lte] = new Date(dueTo);
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const tasks = await Task.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });
    logger.info("Tasks fetched", {
      count: tasks.length,
    });
    res.json(tasks);
  } catch (err) {
    logger.error("Error in getTasks", {
      error: err.message,
      stack: err.stack,
    });
    next(err);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    logger.info("Fetching task by id", { id });
    const task = await Task.findByPk(id);

    if (!task) {
      logger.warn("Task not found", { id });
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (err) {
    logger.error("Error in getTaskById", {
      error: err.message,
      stack: err.stack,
      params: req.params,
    });
    next(err);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, dueDate } = req.body;
    logger.info("Updating task", {
      id,
      body: { title, status, priority, dueDate },
    });
    const task = await Task.findByPk(id);
    if (!task) {
      logger.warn("Update failed: task not found", { id });
      return res.status(404).json({ message: "Task not found" });
    }

    if (!title) {
      logger.warn("Update failed: title missing", { id });
      return res.status(400).json({ message: "Title is required" });
    }

    task.title = title;
    task.description = description ?? task.description;
    task.status = status ?? task.status;
    task.priority = priority ?? task.priority;
    task.dueDate = dueDate ? new Date(dueDate) : null;

    await task.save();
    logger.info("Task updated successfully", { id: task.id });
    res.json(task);
  } catch (err) {
    logger.error("Error in updateTask", {
      error: err.message,
      stack: err.stack,
      params: req.params,
    });
    next(err);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    logger.info("Updating task status", { id, status });

    if (!status) {
      logger.warn("Update status failed: status missing", { id });
      return res.status(400).json({ message: "Status is required" });
    }

    const task = await Task.findByPk(id);
    if (!task) {
      logger.warn("Update status failed: task not found", { id });
      return res.status(404).json({ message: "Task not found" });
    }

    task.status = status;
    await task.save();
    logger.info("Task status updated successfully", { id, status });

    res.json(task);
  } catch (err) {
    logger.error("Error in updateTaskStatus", {
      error: err.message,
      stack: err.stack,
      params: req.params,
    });
    next(err);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    logger.info("Deleting task", { id });
    const task = await Task.findByPk(id);
    if (!task) {
      logger.warn("Delete failed: task not found", { id });
      return res.status(404).json({ message: "Task not found" });
    }

    await task.destroy();
    logger.info("Task deleted successfully", { id });
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    logger.error("Error in deleteTask", {
      error: err.message,
      stack: err.stack,
      params: req.params,
    });
    next(err);
  }
};
