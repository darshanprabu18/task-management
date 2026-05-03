import Task from '../models/Task.js';
import { emitTaskEvent } from '../utils/realtime.js';

function userRoomId(user) {
  return user._id.toString();
}

/**
 * List tasks for the authenticated user. Optional query: status, search.
 */
export async function getTasks(req, res, next) {
  try {
    const filter = { user: req.user._id };
    const { status, search } = req.query;

    if (status === 'pending' || status === 'completed') {
      filter.status = status;
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
}

/**
 * Create a task for the authenticated user.
 */
export async function createTask(req, res, next) {
  try {
    const { title, description, status, dueDate } = req.body;
    if (!title || !dueDate) {
      return res.status(400).json({ message: 'Title and dueDate are required' });
    }
    const task = await Task.create({
      title,
      description: description ?? '',
      status: status === 'completed' ? 'completed' : 'pending',
      dueDate,
      user: req.user._id,
    });
    emitTaskEvent(userRoomId(req.user), 'task:created', task.toObject());
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

/**
 * Update a task if it belongs to the user.
 */
export async function updateTask(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    const { title, description, status, dueDate } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) {
      task.status = status === 'completed' ? 'completed' : 'pending';
    }
    if (dueDate !== undefined) task.dueDate = dueDate;
    await task.save();
    emitTaskEvent(userRoomId(req.user), 'task:updated', task.toObject());
    res.json(task);
  } catch (err) {
    next(err);
  }
}

/**
 * Delete a task if it belongs to the user.
 */
export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    emitTaskEvent(userRoomId(req.user), 'task:deleted', { id: task._id.toString() });
    res.json({ message: 'Task removed', id: task._id });
  } catch (err) {
    next(err);
  }
}
