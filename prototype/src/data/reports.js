// Teach-back reports. `from` is the draft score the ring counts up from.
export const reports = [
  {
    id: 'course-schedule', title: 'Course Schedule', topic: 'Graphs', difficulty: 'Medium', circleId: 'graphs',
    teacher: 'riya', date: 'Thu, 4 Dec', score: 82, from: 57, duration: '14 min',
    sub: { Approach: 88, 'Edge cases': 62, Complexity: 80, Clarity: 74 },
    strengths: 'Clear intuition for why a cycle means the schedule is impossible. Good use of an example.',
    gaps: ['Did not explain why a visited set alone is not enough in DFS.', 'Skipped the empty prerequisites case and the time complexity.'],
    next: ['Course Schedule II', 'Alien Dictionary'],
  },
  {
    id: 'number-of-islands', title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium', circleId: 'graphs',
    teacher: 'sahil', date: 'Tue, 2 Dec', score: 74, from: 0, duration: '12 min',
    sub: { Approach: 82, 'Edge cases': 60, Complexity: 70, Clarity: 78 },
    strengths: 'Described the grid as an implicit graph and flood fill as marking one component at a time.',
    gaps: ['Did not say why cells are marked visited before pushing to the queue.', 'No mention of an empty grid or a single-row grid.'],
    next: ['Max Area of Island', 'Surrounded Regions'],
  },
  {
    id: 'dijkstra', title: 'Dijkstra', topic: 'Graphs', difficulty: 'Hard', circleId: 'graphs',
    teacher: 'meera', date: 'Thu, 27 Nov', score: 68, from: 0, duration: '16 min',
    sub: { Approach: 74, 'Edge cases': 58, Complexity: 66, Clarity: 72 },
    strengths: 'Good picture of the frontier growing outward from the source, with a worked example.',
    gaps: ['Did not explain why negative edges break the greedy choice.', 'Heap complexity (E log V) was stated without a reason.'],
    next: ['Network Delay Time', 'Cheapest Flights Within K Stops'],
  },
  {
    id: 'clone-graph', title: 'Clone Graph', topic: 'Graphs', difficulty: 'Medium', circleId: 'graphs',
    teacher: 'aarav', date: 'Mon, 24 Nov', score: 77, from: 0, duration: '11 min',
    sub: { Approach: 80, 'Edge cases': 70, Complexity: 76, Clarity: 82 },
    strengths: 'The old-node to new-node map was explained clearly, including why it also acts as the visited set.',
    gaps: ['Skipped the null input case.', 'Did not compare the BFS and DFS versions.'],
    next: ['Copy List with Random Pointer', 'Graph Valid Tree'],
  },
  {
    id: 'rotting-oranges', title: 'Rotting Oranges', topic: 'Graphs', difficulty: 'Medium', circleId: 'graphs',
    teacher: 'riya', date: 'Fri, 21 Nov', score: 80, from: 0, duration: '13 min',
    sub: { Approach: 86, 'Edge cases': 72, Complexity: 78, Clarity: 84 },
    strengths: 'Multi-source BFS was introduced with a clear reason: every rotten orange spreads at the same time.',
    gaps: ['Did not say what to return when fresh oranges can never be reached.', 'Level counting off by one was glossed over.'],
    next: ['01 Matrix', 'Walls and Gates'],
  },
  {
    id: 'coin-change', title: 'Coin Change', topic: 'Dynamic Programming', difficulty: 'Medium', circleId: 'dp',
    teacher: 'aarav', date: 'Wed, 3 Dec', score: 65, from: 0, duration: '15 min',
    sub: { Approach: 70, 'Edge cases': 55, Complexity: 62, Clarity: 72 },
    strengths: 'Started from the brute force recursion and showed where the repeated sub-problems come from.',
    gaps: ['Did not explain why greedy fails on coins like [1, 3, 4].', 'Amount of 0 and the unreachable case were not discussed.'],
    next: ['Coin Change II', 'Perfect Squares'],
  },
  {
    id: 'house-robber', title: 'House Robber', topic: 'Dynamic Programming', difficulty: 'Medium', circleId: 'dp',
    teacher: 'aarav', date: 'Wed, 26 Nov', score: 84, from: 0, duration: '10 min',
    sub: { Approach: 90, 'Edge cases': 78, Complexity: 82, Clarity: 86 },
    strengths: 'The take-or-skip recurrence was derived from scratch, then reduced to two variables.',
    gaps: ['Did not mention arrays of length 1 or 2.', 'Space optimisation was shown but not justified.'],
    next: ['House Robber II', 'Delete and Earn'],
  },
  {
    id: 'lca', title: 'Lowest Common Ancestor', topic: 'Trees', difficulty: 'Medium', circleId: 'trees',
    teacher: 'aarav', date: 'Sun, 30 Nov', score: 72, from: 0, duration: '12 min',
    sub: { Approach: 78, 'Edge cases': 64, Complexity: 70, Clarity: 76 },
    strengths: 'The "split point" idea was easy to follow and the recursion was walked through on a small tree.',
    gaps: ['Did not cover the case where one node is an ancestor of the other.', 'Did not state the O(h) recursion stack cost.'],
    next: ['LCA of a BST', 'Binary Tree Maximum Path Sum'],
  },
];

export const reportById = (id) => reports.find((r) => r.id === id);
