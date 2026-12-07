/** Used by mock Whisper and as seed data. */
export const SAMPLE_SEGMENTS = [
  { start: 0, end: 9, text: "Okay, so today's problem is Number of Islands. We get a grid of ones and zeros, one is land, zero is water, and we need to count the islands." },
  { start: 9, end: 21, text: "An island is land connected horizontally or vertically, so diagonals don't count. My first thought was, this is really a connected components problem on a graph." },
  { start: 21, end: 36, text: "Each cell is a node, and edges go to the four neighbours if they're also land. So the answer is just the number of connected components." },
  { start: 36, end: 52, text: "The approach: loop over every cell. When I find a one that I haven't visited, I increment the count and run a DFS from there that marks every connected land cell as visited." },
  { start: 52, end: 66, text: "To mark visited I just overwrite the cell with a zero, so I don't need an extra visited array. The DFS recurses up, down, left, right and returns if it's out of bounds or water." },
  { start: 66, end: 80, text: "Complexity is O of m times n time, because each cell is visited a constant number of times. Space is... I think O of one since we modify the grid in place." },
  { start: 80, end: 95, text: "Let me dry run on a small example: two by three grid, one one zero, zero zero one. First cell starts a DFS, sinks both top-left ones, count is one. Then the bottom-right one gives count two." },
  { start: 95, end: 104, text: "So the answer is two. Yeah, that's basically it. Any questions?" },
];

export const SAMPLE_TRANSCRIPT = SAMPLE_SEGMENTS.map((s) => s.text).join(' ');

export const COIN_CHANGE_SEGMENTS = [
  { start: 0, end: 11, text: "Coin Change: given coin denominations and an amount, return the fewest coins that make the amount, or minus one if it's impossible." },
  { start: 11, end: 26, text: "Greedy doesn't work, for example coins one, three, four and amount six: greedy takes four, one, one, but three plus three is better. So I went to DP." },
  { start: 26, end: 44, text: "dp of i is the fewest coins to make amount i. dp of zero is zero, everything else starts at infinity. For each i, for each coin, dp of i is min of dp of i and dp of i minus coin plus one." },
  { start: 44, end: 58, text: "At the end, if dp of amount is still infinity I return minus one. Time is amount times number of coins, space is O of amount." },
  { start: 58, end: 66, text: "I think that's it, it passed on LeetCode." },
];
export const COIN_CHANGE_TRANSCRIPT = COIN_CHANGE_SEGMENTS.map((s) => s.text).join(' ');
