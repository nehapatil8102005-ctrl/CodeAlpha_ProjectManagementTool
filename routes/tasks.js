const router = require('express').Router();
const auth = require('../middleware/auth');
const Project = require('../models/Project');
const Task = require('../models/Task');

// Check that the logged in user is a member of the project
async function isMember(projectId, userId) {
  const project = await Project.findById(projectId);
  if (!project) return null;
  return project.members.some(m => m.toString() === userId) ? project : false;
}

// Create a task in a project
router.post('/project/:projectId', auth, async (req, res) => {
  try {
    const project = await isMember(req.params.projectId, req.userId);
    if (project === null) return res.status(404).json({ msg: 'Project not found' });
    if (project === false) return res.status(403).json({ msg: 'Not a member of this project' });
    const { title, description, assignedTo } = req.body;
    if (!title) return res.status(400).json({ msg: 'Task title is required' });
    const task = await Task.create({
      project: project._id,
      title,
      description,
      assignedTo: assignedTo || null,
      createdBy: req.userId
    });
    res.status(201).json(task);
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

// Get all tasks of a project
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const project = await isMember(req.params.projectId, req.userId);
    if (project === null) return res.status(404).json({ msg: 'Project not found' });
    if (project === false) return res.status(403).json({ msg: 'Not a member of this project' });
    const tasks = await Task.find({ project: project._id })
      .sort({ createdAt: 1 })
      .populate('assignedTo', 'username')
      .populate('comments.author', 'username');
    res.json(tasks);
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

// Update a task (status, assignee, title, description)
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });
    if (!(await isMember(task.project, req.userId)))
      return res.status(403).json({ msg: 'Not a member of this project' });
    const { title, description, status, assignedTo } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
    await task.save();
    res.json(task);
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

// Delete a task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });
    if (!(await isMember(task.project, req.userId)))
      return res.status(403).json({ msg: 'Not a member of this project' });
    await task.deleteOne();
    res.json({ msg: 'Task deleted' });
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

// Add a comment to a task
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });
    if (!(await isMember(task.project, req.userId)))
      return res.status(403).json({ msg: 'Not a member of this project' });
    task.comments.push({ author: req.userId, text: req.body.text });
    await task.save();
    res.status(201).json({ msg: 'Comment added' });
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

module.exports = router;