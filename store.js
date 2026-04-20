const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

const defaultData = {
  repositories: [
    {
      id: 'repo-1',
      name: 'awesome-api',
      owner: 'alice',
      description: 'A blazing fast REST API framework',
      language: 'JavaScript',
      stars: 142,
      forks: 23,
      createdAt: new Date('2024-01-10').toISOString()
    },
    {
      id: 'repo-2',
      name: 'data-pipeline',
      owner: 'bob',
      description: 'ETL pipeline for large-scale data processing',
      language: 'Python',
      stars: 89,
      forks: 11,
      createdAt: new Date('2024-03-05').toISOString()
    },
    {
      id: 'repo-3',
      name: 'ui-components',
      owner: 'carol',
      description: 'Reusable React component library',
      language: 'TypeScript',
      stars: 315,
      forks: 54,
      createdAt: new Date('2023-11-20').toISOString()
    }
  ],
  pullRequests: [
    {
      id: 'pr-1',
      repoId: 'repo-1',
      number: 1,
      title: 'feat: add rate limiting middleware',
      description: 'Implements token bucket algorithm for API rate limiting. Adds configurable limits per route.',
      author: 'dave',
      status: 'open',
      baseBranch: 'main',
      headBranch: 'feature/rate-limiting',
      createdAt: new Date('2024-06-01').toISOString(),
      updatedAt: new Date('2024-06-01').toISOString(),
      files: [
        {
          filename: 'middleware/rateLimiter.js',
          status: 'added',
          additions: 45,
          deletions: 0,
          patch: `+const tokenBuckets = new Map();
+
+function rateLimiter(options = {}) {
+  const {
+    windowMs = 60000,
+    maxRequests = 100,
+    message = 'Too many requests'
+  } = options;
+
+  return (req, res, next) => {
+    const key = req.ip;
+    const now = Date.now();
+
+    if (!tokenBuckets.has(key)) {
+      tokenBuckets.set(key, { tokens: maxRequests, lastRefill: now });
+    }
+
+    const bucket = tokenBuckets.get(key);
+    const timePassed = now - bucket.lastRefill;
+    const refillAmount = Math.floor(timePassed / windowMs * maxRequests);
+
+    bucket.tokens = Math.min(maxRequests, bucket.tokens + refillAmount);
+    bucket.lastRefill = now;
+
+    if (bucket.tokens <= 0) {
+      return res.status(429).json({ error: message });
+    }
+
+    bucket.tokens -= 1;
+    res.setHeader('X-RateLimit-Remaining', bucket.tokens);
+    next();
+  };
+}
+
+module.exports = rateLimiter;`
        },
        {
          filename: 'app.js',
          status: 'modified',
          additions: 3,
          deletions: 1,
          patch: ` const express = require('express');
+const rateLimiter = require('./middleware/rateLimiter');
 const app = express();
 
-app.use(express.json());
+app.use(express.json());
+app.use('/api', rateLimiter({ windowMs: 60000, maxRequests: 100 }));`
        }
      ]
    },
    {
      id: 'pr-2',
      repoId: 'repo-1',
      number: 2,
      title: 'fix: handle null values in response serializer',
      description: 'Fixes a bug where null values in nested objects caused serialization to throw an unhandled exception.',
      author: 'eve',
      status: 'open',
      baseBranch: 'main',
      headBranch: 'fix/null-serializer',
      createdAt: new Date('2024-06-05').toISOString(),
      updatedAt: new Date('2024-06-06').toISOString(),
      files: [
        {
          filename: 'utils/serializer.js',
          status: 'modified',
          additions: 8,
          deletions: 3,
          patch: ` function serialize(obj, depth = 0) {
-  if (depth > 10) throw new Error('Max depth exceeded');
-  return Object.entries(obj).reduce((acc, [k, v]) => {
-    acc[k] = typeof v === 'object' ? serialize(v, depth + 1) : v;
+  if (obj === null || obj === undefined) return obj;
+  if (depth > 10) throw new Error('Max depth exceeded');
+  if (typeof obj !== 'object') return obj;
+
+  return Object.entries(obj).reduce((acc, [k, v]) => {
+    acc[k] = (v !== null && typeof v === 'object')
+      ? serialize(v, depth + 1)
+      : v;
     return acc;
   }, {});
 }`
        }
      ]
    },
    {
      id: 'pr-3',
      repoId: 'repo-3',
      number: 1,
      title: 'feat: new Button variants and sizes',
      description: 'Adds `ghost` and `danger` variants plus `xs` and `xl` size options to the Button component.',
      author: 'frank',
      status: 'merged',
      baseBranch: 'main',
      headBranch: 'feature/button-variants',
      createdAt: new Date('2024-05-20').toISOString(),
      updatedAt: new Date('2024-05-22').toISOString(),
      files: []
    }
  ],
  comments: [
    {
      id: 'cmt-1',
      prId: 'pr-1',
      author: 'alice',
      body: 'This looks great! One question — should we also emit an event when rate limit is hit, for monitoring purposes?',
      filename: null,
      line: null,
      type: 'pr_comment',
      createdAt: new Date('2024-06-02').toISOString()
    },
    {
      id: 'cmt-2',
      prId: 'pr-1',
      author: 'alice',
      body: 'Consider extracting the bucket cleanup into a periodic timer to avoid memory leaks when `tokenBuckets` grows indefinitely.',
      filename: 'middleware/rateLimiter.js',
      line: 5,
      type: 'review_comment',
      createdAt: new Date('2024-06-02').toISOString()
    }
  ],
  users: ['alice', 'bob', 'carol', 'dave', 'eve', 'frank', 'grace'],
  currentUser: 'alice'
};

let store;

function loadStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      store = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } else {
      store = JSON.parse(JSON.stringify(defaultData));
      saveStore();
    }
  } catch (e) {
    store = JSON.parse(JSON.stringify(defaultData));
  }
}

function saveStore() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
  } catch (e) {}
}

loadStore();

module.exports = {
  getRepos: () => store.repositories,
  getRepo: (id) => store.repositories.find(r => r.id === id),
  
  getPRs: (repoId) => store.pullRequests.filter(pr => pr.repoId === repoId),
  getPR: (id) => store.pullRequests.find(pr => pr.id === id),
  getAllPRs: () => store.pullRequests,
  
  createPR: (data) => {
    const repo = store.repositories.find(r => r.id === data.repoId);
    const prNumber = store.pullRequests.filter(p => p.repoId === data.repoId).length + 1;
    const pr = {
      id: uuidv4(),
      number: prNumber,
      title: data.title,
      description: data.description || '',
      author: store.currentUser,
      status: 'open',
      repoId: data.repoId,
      baseBranch: data.baseBranch || 'main',
      headBranch: data.headBranch || 'feature/new-changes',
      files: data.files || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    store.pullRequests.push(pr);
    saveStore();
    return pr;
  },
  
  updatePRStatus: (id, status) => {
    const pr = store.pullRequests.find(p => p.id === id);
    if (pr) {
      pr.status = status;
      pr.updatedAt = new Date().toISOString();
      saveStore();
    }
    return pr;
  },
  
  getComments: (prId) => store.comments.filter(c => c.prId === prId),
  
  addComment: (data) => {
    const comment = {
      id: uuidv4(),
      prId: data.prId,
      author: store.currentUser,
      body: data.body,
      filename: data.filename || null,
      line: data.line || null,
      type: data.type || 'pr_comment',
      createdAt: new Date().toISOString()
    };
    store.comments.push(comment);
    saveStore();
    return comment;
  },
  
  createRepo: (data) => {
    const repo = {
      id: uuidv4(),
      name: data.name,
      owner: store.currentUser,
      description: data.description || '',
      language: data.language || 'JavaScript',
      stars: 0,
      forks: 0,
      createdAt: new Date().toISOString()
    };
    store.repositories.push(repo);
    saveStore();
    return repo;
  },
  
  getCurrentUser: () => store.currentUser,
  getUsers: () => store.users
};
