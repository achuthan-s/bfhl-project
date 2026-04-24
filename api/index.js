const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ── Identity (replace with your actual details) ──────────────────────────────
const USER_ID = "achuthan_ddmmyyyy";        // ⚠️ Replace ddmmyyyy with your actual DOB
const EMAIL_ID = "achuthan696@gmail.com";
const COLLEGE_ROLL = "RA2311003020739";
// ─────────────────────────────────────────────────────────────────────────────

const VALID_EDGE = /^[A-Z]->[A-Z]$/;

function parseAndValidate(data) {
  const valid = [];
  const invalid = [];
  const seen = new Set();
  const duplicates = [];

  for (let raw of data) {
    const entry = raw.trim();

    // Basic format check
    if (!VALID_EDGE.test(entry)) {
      invalid.push(raw); // push original (trimmed is fine too)
      continue;
    }

    const [parent, child] = entry.split('->');

    // Self-loop
    if (parent === child) {
      invalid.push(raw);
      continue;
    }

    // Duplicate detection
    if (seen.has(entry)) {
      if (!duplicates.includes(entry)) duplicates.push(entry);
      continue;
    }

    seen.add(entry);
    valid.push({ parent, child, edge: entry });
  }

  return { valid, invalid, duplicate_edges: duplicates };
}

function buildHierarchies(edges) {
  // Collect all nodes
  const allNodes = new Set();
  // childToParent: first-wins for multi-parent
  const childToParent = new Map();
  // parentToChildren
  const parentToChildren = new Map();

  for (const { parent, child } of edges) {
    allNodes.add(parent);
    allNodes.add(child);

    if (!childToParent.has(child)) {
      childToParent.set(child, parent);
      if (!parentToChildren.has(parent)) parentToChildren.set(parent, []);
      parentToChildren.get(parent).push(child);
    }
    // else: multi-parent — silently discard
  }

  // Find roots: nodes that never appear as a child
  const roots = [...allNodes].filter(n => !childToParent.has(n)).sort();

  // Group nodes into connected components (undirected)
  const visited = new Set();
  const components = [];

  function getComponent(start) {
    const comp = new Set();
    const queue = [start];
    while (queue.length) {
      const n = queue.shift();
      if (comp.has(n)) continue;
      comp.add(n);
      // neighbours: children and parent
      if (parentToChildren.has(n)) parentToChildren.get(n).forEach(c => queue.push(c));
      if (childToParent.has(n)) queue.push(childToParent.get(n));
    }
    return comp;
  }

  for (const node of allNodes) {
    if (!visited.has(node)) {
      const comp = getComponent(node);
      comp.forEach(n => visited.add(n));
      components.push(comp);
    }
  }

  const hierarchies = [];

  for (const comp of components) {
    // Find root(s) in this component
    const compRoots = [...comp].filter(n => !childToParent.has(n)).sort();
    const root = compRoots.length > 0 ? compRoots[0] : [...comp].sort()[0];

    // Cycle detection via DFS
    function hasCycle() {
      const color = {}; // 0=white,1=gray,2=black
      for (const n of comp) color[n] = 0;

      function dfs(node) {
        color[node] = 1;
        for (const child of (parentToChildren.get(node) || [])) {
          if (!comp.has(child)) continue;
          if (color[child] === 1) return true;
          if (color[child] === 0 && dfs(child)) return true;
        }
        color[node] = 2;
        return false;
      }

      return dfs(root);
    }

    if (hasCycle()) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    // Build nested tree object
    function buildTree(node) {
      const children = (parentToChildren.get(node) || []).sort();
      const obj = {};
      for (const child of children) {
        obj[child] = buildTree(child);
      }
      return obj;
    }

    const innerTree = buildTree(root);
    const tree = { [root]: innerTree };

    // Depth = longest root-to-leaf path (node count)
    function calcDepth(node) {
      const children = parentToChildren.get(node) || [];
      if (children.length === 0) return 1;
      return 1 + Math.max(...children.map(calcDepth));
    }

    const depth = calcDepth(root);

    hierarchies.push({ root, tree, depth });
  }

  return hierarchies;
}

app.post('/bfhl', (req, res) => {
  const { data } = req.body;

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: 'data must be an array of strings' });
  }

  const { valid, invalid, duplicate_edges } = parseAndValidate(data);
  const hierarchies = buildHierarchies(valid);

  // Summary
  const nonCyclic = hierarchies.filter(h => !h.has_cycle);
  const cyclic = hierarchies.filter(h => h.has_cycle);

  let largest_tree_root = '';
  if (nonCyclic.length > 0) {
    const maxDepth = Math.max(...nonCyclic.map(h => h.depth));
    const candidates = nonCyclic.filter(h => h.depth === maxDepth).map(h => h.root).sort();
    largest_tree_root = candidates[0];
  }

  res.json({
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL,
    hierarchies,
    invalid_entries: invalid,
    duplicate_edges,
    summary: {
      total_trees: nonCyclic.length,
      total_cycles: cyclic.length,
      largest_tree_root,
    },
  });
});

app.get('/', (req, res) => res.send('BFHL API is running. POST /bfhl'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
