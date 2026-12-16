const router = require('express').Router();
const auth = require('../middleware/auth');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');

// Create a project
router.post('/', auth, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ msg: 'Project name is required' });
    const project = await Project.create({
      name,
      description,
      owner: req.userId,
      members: [req.userId]
    });
    res.status(201).json(project);
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

// Get all projects I am a member of
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({ members: req.userId }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

// Get one project with members
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('members', 'username email');
    if (!project) return res.status(404).json({ msg: 'Project not found' });
    if (!project.members.some(m => m._id.toString() === req.userId))
      return res.status(403).json({ msg: 'Not a member of this project' });
    res.json(project);
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

// Add a member by email (owner only)
router.put('/:id/members', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ msg: 'Project not found' });
    if (project.owner.toString() !== req.userId)
      return res.status(403).json({ msg: 'Only the owner can add members' });
    const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
    if (!user) return res.status(404).json({ msg: 'No user with this email' });
    await Project.findByIdAndUpdate(project._id, { $addToSet: { members: user._id } });
    res.json({ msg: 'Member added' });
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

// Delete a project and its tasks (owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ msg: 'Project not found' });
    if (project.owner.toString() !== req.userId)
      return res.status(403).json({ msg: 'Only the owner can delete the project' });
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ msg: 'Project deleted' });
  } catch (e) {
    res.status(500).json({ msg: e.message });
  }
});

module.exports = router;