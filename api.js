const express = require('express');
const router = express.Router();
const db = require('../db/store');

// Current user
router.get('/me', (req, res) => {
  res.json({ user: db.getCurrentUser() });
});

// Repositories
router.get('/repos', (req, res) => {
  res.json(db.getRepos());
});

router.post('/repos', (req, res) => {
  const { name, description, language } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const repo = db.createRepo({ name, description, language });
  res.status(201).json(repo);
});

router.get('/repos/:id', (req, res) => {
  const repo = db.getRepo(req.params.id);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  res.json(repo);
});

// Pull Requests
router.get('/repos/:repoId/pulls', (req, res) => {
  const { status } = req.query;
  let prs = db.getPRs(req.params.repoId);
  if (status) prs = prs.filter(p => p.status === status);
  res.json(prs);
});

router.post('/repos/:repoId/pulls', (req, res) => {
  const { title, description, baseBranch, headBranch, files } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const pr = db.createPR({
    repoId: req.params.repoId,
    title, description, baseBranch, headBranch, files: files || []
  });
  res.status(201).json(pr);
});

router.get('/pulls/:id', (req, res) => {
  const pr = db.getPR(req.params.id);
  if (!pr) return res.status(404).json({ error: 'Not found' });
  res.json(pr);
});

router.patch('/pulls/:id', (req, res) => {
  const { status } = req.body;
  if (!['open', 'merged', 'closed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const pr = db.updatePRStatus(req.params.id, status);
  if (!pr) return res.status(404).json({ error: 'Not found' });
  res.json(pr);
});

// Comments
router.get('/pulls/:prId/comments', (req, res) => {
  res.json(db.getComments(req.params.prId));
});

router.post('/pulls/:prId/comments', (req, res) => {
  const { body, filename, line, type } = req.body;
  if (!body) return res.status(400).json({ error: 'Body required' });
  const comment = db.addComment({
    prId: req.params.prId,
    body, filename, line, type
  });
  res.status(201).json(comment);
});

// All PRs (dashboard)
router.get('/pulls', (req, res) => {
  const prs = db.getAllPRs();
  res.json(prs);
});

module.exports = router;
