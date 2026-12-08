/**
 * PlacifyAI — Curated College & Institute Competitions Catalog
 * Multiple institute-hosted coding contests + domain-specific challenges across every engineering track.
 */

import type { CodingProblem } from '@/lib/placement-war-room/types';
import type { CompetitionDomain, CompetitionItem, CompetitionQuestion } from './types';

// ---------------------------------------------------------------------------
// Verified Multi-Language Coding Problems (JS / Python / Java / C++ drivers)
// All signatures strictly follow (int[], int), (int[]), or (string, string)
// ---------------------------------------------------------------------------

export const COMPETITION_CODING_BANK: Record<string, CodingProblem> = {
  minSubArrayLen: {
    id: 'comp-min-subarray',
    title: 'Minimum Size Subarray Sum',
    difficulty: 'Medium',
    description:
      'Given an array of positive integers `nums` and a positive integer `target`, return the minimal length of a contiguous subarray of which the sum is greater than or equal to `target`. If there is no such subarray, return `0` instead.',
    constraints: [
      '1 <= target <= 10^9',
      '1 <= nums.length <= 10^5',
      '1 <= nums[i] <= 10^4',
      'Target Complexity: O(N) Time, O(1) Extra Space',
    ],
    examples: [
      {
        input: 'nums = [2, 3, 1, 2, 4, 3], target = 7',
        output: '2',
        explanation: 'The subarray [4, 3] has the minimal length 2 under the constraint sum >= 7.',
      },
      {
        input: 'nums = [1, 1, 1, 1, 1], target = 11',
        output: '0',
        explanation: 'No subarray reaches sum 11.',
      },
    ],
    starterCode: {
      javascript: `function minSubArrayLen(nums, target) {
  // Write an O(N) sliding window solution
  return 0;
}`,
      python: `def min_sub_array_len(nums, target):
    # Write an O(N) sliding window solution
    return 0`,
      java: `class Solution {
    public int minSubArrayLen(int[] nums, int target) {
        // Write an O(N) sliding window solution
        return 0;
    }
}`,
      cpp: `#include <vector>
class Solution {
public:
    int minSubArrayLen(std::vector<int>& nums, int target) {
        // Write an O(N) sliding window solution
        return 0;
    }
};`,
    },
    functionName: 'minSubArrayLen',
    testCases: [
      { id: 1, input: [[2, 3, 1, 2, 4, 3], 7], expectedOutput: 2, isHidden: false, displayInput: 'nums = [2,3,1,2,4,3], target = 7', displayExpected: '2' },
      { id: 2, input: [[1, 4, 4], 4], expectedOutput: 1, isHidden: false, displayInput: 'nums = [1,4,4], target = 4', displayExpected: '1' },
      { id: 3, input: [[1, 1, 1, 1, 1], 11], expectedOutput: 0, isHidden: true, displayInput: 'nums = [1,1,1,1,1], target = 11', displayExpected: '0' },
      { id: 4, input: [[1, 2, 3, 4, 5], 11], expectedOutput: 3, isHidden: true, displayInput: 'nums = [1,2,3,4,5], target = 11', displayExpected: '3' },
      { id: 5, input: [[5, 1, 3, 5, 10, 7, 4, 9, 2, 8], 15], expectedOutput: 2, isHidden: true, displayInput: 'nums = [5,1,3,5,10,7,4,9,2,8], target = 15', displayExpected: '2' },
    ],
  },

  maxProfit: {
    id: 'comp-max-profit',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    description:
      'You are given an array `prices` where `prices[i]` is the price of a given stock on the `i`-th day. Maximize your profit by choosing a single day to buy and a single future day to sell. Return the maximum profit achievable, or `0` if no profit is possible.',
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    examples: [
      { input: 'prices = [7, 1, 5, 3, 6, 4]', output: '5', explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 5.' },
      { input: 'prices = [7, 6, 4, 3, 1]', output: '0', explanation: 'Prices strictly decrease, so max profit is 0.' },
    ],
    starterCode: {
      javascript: `function maxProfit(prices) {
  // Track minimum price seen so far and update best profit
  return 0;
}`,
      python: `def max_profit(prices):
    # Track minimum price seen so far and update best profit
    return 0`,
      java: `class Solution {
    public int maxProfit(int[] prices) {
        // Track minimum price seen so far and update best profit
        return 0;
    }
}`,
      cpp: `#include <vector>
class Solution {
public:
    int maxProfit(std::vector<int>& prices) {
        // Track minimum price seen so far and update best profit
        return 0;
    }
};`,
    },
    functionName: 'maxProfit',
    testCases: [
      { id: 1, input: [[7, 1, 5, 3, 6, 4]], expectedOutput: 5, isHidden: false, displayInput: 'prices = [7,1,5,3,6,4]', displayExpected: '5' },
      { id: 2, input: [[7, 6, 4, 3, 1]], expectedOutput: 0, isHidden: false, displayInput: 'prices = [7,6,4,3,1]', displayExpected: '0' },
      { id: 3, input: [[2, 4, 1]], expectedOutput: 2, isHidden: true, displayInput: 'prices = [2,4,1]', displayExpected: '2' },
      { id: 4, input: [[1, 2, 3, 4, 5]], expectedOutput: 4, isHidden: true, displayInput: 'prices = [1,2,3,4,5]', displayExpected: '4' },
      { id: 5, input: [[3, 3, 5, 0, 0, 3, 1, 4]], expectedOutput: 4, isHidden: true, displayInput: 'prices = [3,3,5,0,0,3,1,4]', displayExpected: '4' },
    ],
  },

  twoSumPair: {
    id: 'comp-two-sum',
    title: 'Two Sum Index Finder',
    difficulty: 'Easy',
    description:
      'Given an array of integers `nums` and an integer `target`, return indices `[i, j]` (`i < j`) of the two numbers such that they add up to `target`. Assume each input has exactly one valid solution.',
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Target Complexity: O(N)'],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
    ],
    starterCode: {
      javascript: `function twoSumPair(nums, target) {
  // Use a Map for O(N) lookup
  return [];
}`,
      python: `def two_sum_pair(nums, target):
    # Use a dict for O(N) lookup
    return []`,
      java: `class Solution {
    public int[] twoSumPair(int[] nums, int target) {
        // Use a HashMap for O(N) lookup
        return new int[]{};
    }
}`,
      cpp: `#include <vector>
class Solution {
public:
    std::vector<int> twoSumPair(std::vector<int>& nums, int target) {
        // Use an unordered_map for O(N) lookup
        return {};
    }
};`,
    },
    functionName: 'twoSumPair',
    testCases: [
      { id: 1, input: [[2, 7, 11, 15], 9], expectedOutput: [0, 1], isHidden: false, displayInput: 'nums = [2,7,11,15], target = 9', displayExpected: '[0, 1]' },
      { id: 2, input: [[3, 2, 4], 6], expectedOutput: [1, 2], isHidden: false, displayInput: 'nums = [3,2,4], target = 6', displayExpected: '[1, 2]' },
      { id: 3, input: [[3, 3], 6], expectedOutput: [0, 1], isHidden: true, displayInput: 'nums = [3,3], target = 6', displayExpected: '[0, 1]' },
      { id: 4, input: [[-1, -2, -3, -4, -5], -8], expectedOutput: [2, 4], isHidden: true, displayInput: 'nums = [-1,-2,-3,-4,-5], target = -8', displayExpected: '[2, 4]' },
      { id: 5, input: [[10, 22, 5, 75, 65, 80], 85], expectedOutput: [0, 3], isHidden: true, displayInput: 'nums = [10,22,5,75,65,80], target = 85', displayExpected: '[0, 3]' },
    ],
  },

  isAnagram: {
    id: 'comp-anagram',
    title: 'Valid Anagram Token Auditor',
    difficulty: 'Easy',
    description:
      'Given two lowercase strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.',
    constraints: ['1 <= s.length, t.length <= 5 * 10^4', 'Strings consist of lowercase English letters.'],
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true' },
      { input: 's = "rat", t = "car"', output: 'false' },
    ],
    starterCode: {
      javascript: `function isAnagram(s, t) {
  // Compare character frequencies in O(N)
  return false;
}`,
      python: `def is_anagram(s, t):
    # Compare character frequencies in O(N)
    return False`,
      java: `class Solution {
    public boolean isAnagram(String s, String t) {
        // Compare character frequencies in O(N)
        return false;
    }
}`,
      cpp: `#include <string>
class Solution {
public:
    bool isAnagram(std::string s, std::string t) {
        // Compare character frequencies in O(N)
        return false;
    }
};`,
    },
    functionName: 'isAnagram',
    testCases: [
      { id: 1, input: ['anagram', 'nagaram'], expectedOutput: true, isHidden: false, displayInput: 's = "anagram", t = "nagaram"', displayExpected: 'true' },
      { id: 2, input: ['rat', 'car'], expectedOutput: false, isHidden: false, displayInput: 's = "rat", t = "car"', displayExpected: 'false' },
      { id: 3, input: ['listen', 'silent'], expectedOutput: true, isHidden: true, displayInput: 's = "listen", t = "silent"', displayExpected: 'true' },
      { id: 4, input: ['aacc', 'ccac'], expectedOutput: false, isHidden: true, displayInput: 's = "aacc", t = "ccac"', displayExpected: 'false' },
      { id: 5, input: ['placify', 'fyicalp'], expectedOutput: true, isHidden: true, displayInput: 's = "placify", t = "fyicalp"', displayExpected: 'true' },
    ],
  },

  longestConsecutive: {
    id: 'comp-longest-consecutive',
    title: 'Longest Consecutive Sequence',
    difficulty: 'Medium',
    description:
      'Given an unsorted array of integers `nums`, return the length of the longest consecutive elements sequence in `O(N)` time.',
    constraints: ['0 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9', 'Must run in O(N) average time'],
    examples: [
      { input: 'nums = [100, 4, 200, 1, 3, 2]', output: '4', explanation: 'Sequence is [1, 2, 3, 4].' },
      { input: 'nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]', output: '9' },
    ],
    starterCode: {
      javascript: `function longestConsecutive(nums) {
  // Store elements in a Set and count forward from sequence starts
  return 0;
}`,
      python: `def longest_consecutive(nums):
    # Store elements in a set and count forward from sequence starts
    return 0`,
      java: `class Solution {
    public int longestConsecutive(int[] nums) {
        // Store elements in a HashSet and count forward from sequence starts
        return 0;
    }
}`,
      cpp: `#include <vector>
class Solution {
public:
    int longestConsecutive(std::vector<int>& nums) {
        // Store elements in an unordered_set and expand from starts
        return 0;
    }
};`,
    },
    functionName: 'longestConsecutive',
    testCases: [
      { id: 1, input: [[100, 4, 200, 1, 3, 2]], expectedOutput: 4, isHidden: false, displayInput: 'nums = [100,4,200,1,3,2]', displayExpected: '4' },
      { id: 2, input: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expectedOutput: 9, isHidden: false, displayInput: 'nums = [0,3,7,2,5,8,4,6,0,1]', displayExpected: '9' },
      { id: 3, input: [[]], expectedOutput: 0, isHidden: true, displayInput: 'nums = []', displayExpected: '0' },
      { id: 4, input: [[9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]], expectedOutput: 7, isHidden: true, displayInput: 'nums = [9,1,4,7,3,-1,0,5,8,-1,6]', displayExpected: '7' },
      { id: 5, input: [[42]], expectedOutput: 1, isHidden: true, displayInput: 'nums = [42]', displayExpected: '1' },
    ],
  },

  trap: {
    id: 'comp-trap-rain',
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    description:
      'Given `n` non-negative integers representing an elevation map where the width of each bar is `1`, compute how much water it can trap after raining.',
    constraints: ['1 <= height.length <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
    ],
    starterCode: {
      javascript: `function trap(height) {
  // Solve with O(N) time and O(1) extra space using two pointers
  return 0;
}`,
      python: `def trap(height):
    # Solve with O(N) time and O(1) extra space using two pointers
    return 0`,
      java: `class Solution {
    public int trap(int[] height) {
        // Solve with O(N) time and O(1) extra space using two pointers
        return 0;
    }
}`,
      cpp: `#include <vector>
class Solution {
public:
    int trap(std::vector<int>& height) {
        // Solve with O(N) time and O(1) extra space using two pointers
        return 0;
    }
};`,
    },
    functionName: 'trap',
    testCases: [
      { id: 1, input: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expectedOutput: 6, isHidden: false, displayInput: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', displayExpected: '6' },
      { id: 2, input: [[4, 2, 0, 3, 2, 5]], expectedOutput: 9, isHidden: false, displayInput: 'height = [4,2,0,3,2,5]', displayExpected: '9' },
      { id: 3, input: [[3, 0, 2, 0, 4]], expectedOutput: 7, isHidden: true, displayInput: 'height = [3,0,2,0,4]', displayExpected: '7' },
      { id: 4, input: [[1, 2, 3, 4]], expectedOutput: 0, isHidden: true, displayInput: 'height = [1,2,3,4]', displayExpected: '0' },
      { id: 5, input: [[5, 4, 1, 2]], expectedOutput: 1, isHidden: true, displayInput: 'height = [5,4,1,2]', displayExpected: '1' },
    ],
  },

  maxArea: {
    id: 'comp-max-area',
    title: 'Container With Most Water',
    difficulty: 'Medium',
    description:
      'You are given an integer array `height` of length `n`. Find two lines that together with the x-axis form a container holding the maximum amount of water, and return the maximum water area.',
    constraints: ['2 <= height.length <= 10^5', '0 <= height[i] <= 10^4'],
    examples: [
      { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49' },
      { input: 'height = [1,1]', output: '1' },
    ],
    starterCode: {
      javascript: `function maxArea(height) {
  // Use inward two-pointer greedy shrink on the shorter wall
  return 0;
}`,
      python: `def max_area(height):
    # Use inward two-pointer greedy shrink on the shorter wall
    return 0`,
      java: `class Solution {
    public int maxArea(int[] height) {
        // Use inward two-pointer greedy shrink on the shorter wall
        return 0;
    }
}`,
      cpp: `#include <vector>
class Solution {
public:
    int maxArea(std::vector<int>& height) {
        // Use inward two-pointer greedy shrink on the shorter wall
        return 0;
    }
};`,
    },
    functionName: 'maxArea',
    testCases: [
      { id: 1, input: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expectedOutput: 49, isHidden: false, displayInput: 'height = [1,8,6,2,5,4,8,3,7]', displayExpected: '49' },
      { id: 2, input: [[1, 1]], expectedOutput: 1, isHidden: false, displayInput: 'height = [1,1]', displayExpected: '1' },
      { id: 3, input: [[4, 3, 2, 1, 4]], expectedOutput: 16, isHidden: true, displayInput: 'height = [4,3,2,1,4]', displayExpected: '16' },
      { id: 4, input: [[1, 2, 1]], expectedOutput: 2, isHidden: true, displayInput: 'height = [1,2,1]', displayExpected: '2' },
      { id: 5, input: [[2, 3, 10, 5, 7, 8, 9]], expectedOutput: 36, isHidden: true, displayInput: 'height = [2,3,10,5,7,8,9]', displayExpected: '36' },
    ],
  },

  maxSubArray: {
    id: 'comp-max-subarray',
    title: 'Maximum Contiguous Signal Window (Kadane)',
    difficulty: 'Medium',
    description:
      'Given an integer array `nums` representing delta embedding scores (positive or negative), find the contiguous subarray with the largest sum and return its sum.',
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'Subarray [4,-1,2,1] sums to 6.' },
      { input: 'nums = [5,4,-1,7,8]', output: '23' },
    ],
    starterCode: {
      javascript: `function maxSubArray(nums) {
  // Implement Kadane's algorithm in O(N)
  return 0;
}`,
      python: `def max_sub_array(nums):
    # Implement Kadane's algorithm in O(N)
    return 0`,
      java: `class Solution {
    public int maxSubArray(int[] nums) {
        // Implement Kadane's algorithm in O(N)
        return 0;
    }
}`,
      cpp: `#include <vector>
class Solution {
public:
    int maxSubArray(std::vector<int>& nums) {
        // Implement Kadane's algorithm in O(N)
        return 0;
    }
};`,
    },
    functionName: 'maxSubArray',
    testCases: [
      { id: 1, input: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expectedOutput: 6, isHidden: false, displayInput: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', displayExpected: '6' },
      { id: 2, input: [[1]], expectedOutput: 1, isHidden: false, displayInput: 'nums = [1]', displayExpected: '1' },
      { id: 3, input: [[5, 4, -1, 7, 8]], expectedOutput: 23, isHidden: true, displayInput: 'nums = [5,4,-1,7,8]', displayExpected: '23' },
      { id: 4, input: [[-3, -2, -5, -1]], expectedOutput: -1, isHidden: true, displayInput: 'nums = [-3,-2,-5,-1]', displayExpected: '-1' },
      { id: 5, input: [[8, -19, 5, -4, 20]], expectedOutput: 21, isHidden: true, displayInput: 'nums = [8,-19,5,-4,20]', displayExpected: '21' },
    ],
  },

  subarraySum: {
    id: 'comp-subarray-rate-window',
    title: 'API Burst Window Indexer',
    difficulty: 'Medium',
    description:
      'Given an array `nums` of non-negative per-second API request counts and a burst `target`, return the 1-based `[start, end]` indices of the first contiguous window whose sum equals `target`, or `[-1]` if none exists.',
    constraints: ['1 <= nums.length <= 10^5', '0 <= nums[i] <= 10^4', 'Target: O(N) Time'],
    examples: [
      { input: 'nums = [1, 2, 3, 7, 5], target = 12', output: '[2, 4]' },
      { input: 'nums = [1, 2, 3], target = 99', output: '[-1]' },
    ],
    starterCode: {
      javascript: `function subarraySum(nums, target) {
  // Expand right pointer, shrink left while windowSum > target
  return [-1];
}`,
      python: `def subarray_sum(nums, target):
    # Expand right pointer, shrink left while window_sum > target
    return [-1]`,
      java: `class Solution {
    public int[] subarraySum(int[] nums, int target) {
        // Return 1-based [start, end] or {-1}
        return new int[]{-1};
    }
}`,
      cpp: `#include <vector>
class Solution {
public:
    std::vector<int> subarraySum(std::vector<int>& nums, int target) {
        // Return 1-based {start, end} or {-1}
        return {-1};
    }
};`,
    },
    functionName: 'subarraySum',
    testCases: [
      { id: 1, input: [[1, 2, 3, 7, 5], 12], expectedOutput: [2, 4], isHidden: false, displayInput: 'nums = [1,2,3,7,5], target = 12', displayExpected: '[2, 4]' },
      { id: 2, input: [[1, 2, 3, 4, 5], 15], expectedOutput: [1, 5], isHidden: false, displayInput: 'nums = [1,2,3,4,5], target = 15', displayExpected: '[1, 5]' },
      { id: 3, input: [[10, 5, 2, 7, 1, 9], 15], expectedOutput: [1, 2], isHidden: true, displayInput: 'nums = [10,5,2,7,1,9], target = 15', displayExpected: '[1, 2]' },
      { id: 4, input: [[1, 4, 20, 3, 10, 5], 33], expectedOutput: [3, 5], isHidden: true, displayInput: 'nums = [1,4,20,3,10,5], target = 33', displayExpected: '[3, 5]' },
      { id: 5, input: [[1, 2, 3], 99], expectedOutput: [-1], isHidden: true, displayInput: 'nums = [1,2,3], target = 99', displayExpected: '[-1]' },
    ],
  },
};

// ---------------------------------------------------------------------------
// Domain Challenge Question Sets (Fullstack, AI/ML, Cloud/Sec, Product/Analytics)
// ---------------------------------------------------------------------------

const FULLSTACK_QUESTIONS: CompetitionQuestion[] = [
  {
    id: 'fs-1',
    topic: 'Next.js & Caching',
    question:
      'An API route serves personalized user progress metrics in Next.js App Router, but users occasionally see stale data right after saving on Vercel. Which route export guarantees dynamic server execution on every request?',
    options: [
      "export const dynamic = 'force-dynamic';",
      "export const revalidate = 3600;",
      "export const runtime = 'edge';",
      "export const preferredRegion = 'auto';",
    ],
    correctOptionIndex: 0,
    explanation: "`export const dynamic = 'force-dynamic'` opts the route out of static/full-route caching.",
  },
  {
    id: 'fs-2',
    topic: 'PostgreSQL Indexing',
    question:
      'A `job_applications` table has 2M rows. Your backend frequently filters `WHERE user_id = $1 AND status = $2 ORDER BY updated_at DESC`. Which index maximizes read performance?',
    options: [
      'A separate B-tree index only on `status`',
      'A composite B-tree index on `(user_id, status, updated_at DESC)`',
      'A GIN index on `updated_at`',
      'Increasing `max_connections` in Postgres',
    ],
    correctOptionIndex: 1,
    explanation:
      'Equality columns (`user_id`, `status`) lead the composite index followed by the `ORDER BY updated_at DESC` column.',
  },
  {
    id: 'fs-3',
    topic: 'API Resilience',
    question:
      'When two browser tabs simultaneously submit an idempotent payment/registration POST request within 50ms, how should the backend prevent duplicate records?',
    options: [
      'Rely on a client-side `setTimeout` debounce only',
      'Enforce a database `UNIQUE` constraint or idempotency key check inside a transaction',
      'Use `GET` instead of `POST` for mutations',
      'Store a flag in `sessionStorage` on tab 1',
    ],
    correctOptionIndex: 1,
    explanation: 'Only server-side uniqueness / idempotency keys enforce atomicity across concurrent tabs or retries.',
  },
  {
    id: 'fs-4',
    topic: 'React Rendering',
    question:
      'Which choice accurately explains why passing a new inline arrow function `onSelect={() => handleSelect(item.id)}` inside a 500-row virtualized table can degrade scroll FPS?',
    options: [
      'Arrow functions throw syntax warnings in StrictMode',
      'Every parent re-render creates new function references, bypassing `React.memo` shallow prop checks on row children',
      'React cannot garbage-collect closures created inside `.map()`',
      'Inline functions execute synchronously before CSS paint',
    ],
    correctOptionIndex: 1,
    explanation: 'Fresh callback references break referential equality in `React.memo` row components.',
  },
  {
    id: 'fs-5',
    topic: 'Distributed Caching',
    question:
      'A Redis cache experiences a "thundering herd" (cache stampede) when a popular competition leaderboard key expires at midnight. What solves it cleanly?',
    options: [
      'Disable Redis TTL entirely so keys never refresh',
      'Use singleflight / per-key mutex locking or stale-while-revalidate so only one worker recomputes',
      'Increase client polling frequency from 10s to 1s',
      'Move the leaderboard into `localStorage`',
    ],
    correctOptionIndex: 1,
    explanation: 'Singleflight coalescing or probabilistic early refresh prevents hundreds of identical DB recomputations.',
  },
  {
    id: 'fs-6',
    topic: 'HTTP & Auth Security',
    question:
      'Why are `HttpOnly; Secure; SameSite=Lax` cookies generally safer than `localStorage` for storing session refresh tokens?',
    options: [
      'Cookies can hold up to 50MB per domain',
      'JavaScript injected via an XSS payload cannot read `HttpOnly` cookies',
      'Browsers automatically encrypt `localStorage` using TLS 1.3',
      '`SameSite=Lax` prevents HTTPS downgrade attacks automatically',
    ],
    correctOptionIndex: 1,
    explanation: '`HttpOnly` shields tokens from `document.cookie` access if an XSS bug occurs.',
  },
];

const FRONTEND_MOBILE_QUESTIONS: CompetitionQuestion[] = [
  ...FULLSTACK_QUESTIONS.slice(0, 4),
  {
    id: 'fe-5',
    topic: 'Core Web Vitals (INP / LCP)',
    question:
      'Your hero dashboard banner image is delaying Largest Contentful Paint (LCP) to 4.1s on 4G mobile. Which pair of optimizations targets LCP most directly?',
    options: [
      'Add `loading="lazy"` to the hero image and wrap it in Framer Motion `delay: 1.5`',
      'Preload the hero asset (`priority` / `<link rel="preload">`) and serve sized WebP/AVIF without render-blocking JS',
      'Convert all PNG icons to 4K SVGs',
      'Move CSS imports to `useEffect` on mount',
    ],
    correctOptionIndex: 1,
    explanation: 'Never lazy-load the LCP element; prioritize fetching it early in modern compressed formats.',
  },
  {
    id: 'fe-6',
    topic: 'Mobile Offline Architecture',
    question:
      'In a React Native / Flutter placement prep app, a user edits notes offline on a train and reconnects 20 minutes later. What prevents silent overwrites?',
    options: [
      'Clear local SQLite storage whenever `navigator.onLine` turns true',
      'Queue mutations in a local outbox with monotonic timestamps / version vectors and reconcile conflicts on sync',
      'Disable editing whenever Wi-Fi signal drops below 3 bars',
      'Store all notes in React component `useRef`',
    ],
    correctOptionIndex: 1,
    explanation: 'An offline mutation queue + version/timestamp check safely synchronizes edits once online.',
  },
  {
    id: 'fe-7',
    topic: 'Accessibility (WCAG)',
    question:
      'A custom modal dialog opens when clicking "Register Now". Which two keyboard behaviors are essential for WCAG 2.1 AA accessibility?',
    options: [
      'Disable Tab navigation completely while open',
      'Trap focus inside the modal while open, close on `Escape`, and restore focus to the trigger button',
      'Use `<div onClick>` instead of `<button>` for close controls',
      'Auto-scroll to the footer on close',
    ],
    correctOptionIndex: 1,
    explanation: 'Focus trapping, `Escape` dismissal, and focus restoration make modals usable by keyboard/screen readers.',
  },
  {
    id: 'fe-8',
    topic: 'State & Concurrency',
    question:
      'Rapidly typing `"IIT"` then `"IIIT"` into a competition search box causes an older slower `"IIT"` API response to arrive *after* `"IIIT"`, overwriting newer results. How do you fix this race condition?',
    options: [
      'Ignore the bug and disable caching',
      'Pass an `AbortController.signal` to `fetch` and abort previous in-flight requests inside `useEffect` cleanup',
      'Switch from `fetch` to `XMLHttpRequest` without aborting',
      'Increase server timeout to 60 seconds',
    ],
    correctOptionIndex: 1,
    explanation: '`AbortController` cancels stale requests so out-of-order responses never overwrite current UI state.',
  },
];

const DATA_AI_QUESTIONS: CompetitionQuestion[] = [
  {
    id: 'ai-1',
    topic: 'RAG Architecture',
    question:
      'In a Retrieval-Augmented Generation (RAG) placement coach, dense vector search struggles to match exact acronyms like `"SDET"` or `"SQL92"`. What retrieval upgrade fixes this cleanly?',
    options: [
      'Lower LLM temperature to `0.0` without changing retrieval',
      'Combine dense embeddings with sparse lexical search (BM25 / keyword scoring) via Hybrid Search + Reciprocal Rank Fusion',
      'Double the chunk size to 10,000 tokens',
      'Switch from cosine similarity to Euclidean distance on the same vectors',
    ],
    correctOptionIndex: 1,
    explanation: 'Hybrid retrieval pairs semantic recall with exact lexical matching (BM25) for rare codes/acronyms.',
  },
  {
    id: 'ai-2',
    topic: 'LLM Context & Chunking',
    question:
      'Why do production RAG pipelines include ~10–15% token overlap between adjacent document chunks?',
    options: [
      'To inflate vector database storage intentionally',
      'To preserve sentences or definitions that span chunk boundaries so context is not severed',
      'Because cosine similarity rejects chunks without duplicate words',
      'To double LLM output token limits',
    ],
    correctOptionIndex: 1,
    explanation: 'Sliding overlap prevents losing key relationships split right across a chunk boundary.',
  },
  {
    id: 'ai-3',
    topic: 'Model Generalization',
    question:
      'Your gradient-boosted placement predictor achieves `0.98` AUC on training students and `0.64` AUC on held-out college cohorts. Which action targets this issue directly?',
    options: [
      'Increase `max_depth` from 6 to 18 to memorize more features',
      'Remove regularization penalties (`lambda`, `alpha`)',
      'Inspect target leakage, apply stronger regularization / shallower trees, and use Stratified Group K-Fold across cohorts',
      'Train for 5x more boosting rounds with higher learning rate',
    ],
    correctOptionIndex: 2,
    explanation: 'Large train-vs-val gap indicates overfitting or group leakage; group cross-validation + regularization fixes generalization.',
  },
  {
    id: 'ai-4',
    topic: 'SQL Analytics',
    question:
      'You want to rank candidates (`1, 2, 2, 3`) by score *within each college* without gaps in rank numbers when ties occur. Which SQL window function should you use?',
    options: [
      '`ROW_NUMBER() OVER (PARTITION BY college ORDER BY score DESC)`',
      '`DENSE_RANK() OVER (PARTITION BY college ORDER BY score DESC)`',
      '`RANK() OVER (ORDER BY score DESC)`',
      '`GROUP BY college, score`',
    ],
    correctOptionIndex: 1,
    explanation: '`DENSE_RANK()` assigns identical ranks to ties (`2, 2`) and continues sequentially (`3`) per `PARTITION BY college`.',
  },
  {
    id: 'ai-5',
    topic: 'Data Pipelines & Spark',
    question:
      'One Spark executor task stalls at 99% during a large join because 80% of rows share `college_id = NULL`. What causes this?',
    options: [
      'Data skew concentrating `NULL` keys on a single partition',
      'Too many Parquet files smaller than 128MB only',
      'Missing GPU drivers on the worker node',
      'Using `SELECT *` instead of column projection',
    ],
    correctOptionIndex: 0,
    explanation: 'Hash-partitioning on skewed keys (`NULL`) floods a single task; filter/salt null keys before joining.',
  },
  {
    id: 'ai-6',
    topic: 'Class Imbalance Metrics',
    question:
      'Only 3% of job applicants receive an offer. A naive model predicting "No Offer" for everyone gets 97% accuracy. Which metric evaluates minority-class quality far better?',
    options: [
      'Raw Classification Accuracy',
      'Precision-Recall AUC (PR-AUC) and F1 / Recall at top-K%',
      'Mean Squared Error of raw labels alone',
      'Training loss per epoch',
    ],
    correctOptionIndex: 1,
    explanation: 'PR-AUC focuses directly on positive-class precision/recall without being masked by abundant true negatives.',
  },
];

const CLOUD_SEC_QA_QUESTIONS: CompetitionQuestion[] = [
  {
    id: 'cs-1',
    topic: 'Kubernetes Reliability',
    question:
      'A pod passes its `livenessProbe` on startup, starts warming a 500MB ML index for 12 seconds, and receives traffic too early causing 503 errors. Which probe separates "ready for traffic" from "alive"?',
    options: [
      'Lower `livenessProbe` `periodSeconds` to `1`',
      'Configure a `readinessProbe` (and `startupProbe` for slow initialization) so Service endpoints wait until warm-up finishes',
      'Run the pod with `restartPolicy: Never`',
      'Disable health checks in production',
    ],
    correctOptionIndex: 1,
    explanation: '`readinessProbe` gates Service traffic routing without killing a healthy warming container.',
  },
  {
    id: 'cs-2',
    topic: 'OWASP & Web Security',
    question:
      'An admin endpoint accepts `?email=user@example.com` and executes `"SELECT * FROM profiles WHERE email = \'" + email + "\'"`. What vulnerability does this introduce and how is it eliminated?',
    options: [
      'CSRF; fix by adding CORS `Access-Control-Allow-Origin: *`',
      'SQL Injection; fix using parameterized queries / prepared statements',
      'Clickjacking; fix by removing `Content-Security-Policy`',
      'Open Redirect; fix with Base64 encoding',
    ],
    correctOptionIndex: 1,
    explanation: 'Concatenating untrusted input into SQL enables SQLi; parameterized bindings isolate query syntax from data.',
  },
  {
    id: 'cs-3',
    topic: 'Docker & CI/CD',
    question:
      'Why do production Node/Next.js Dockerfiles use multi-stage builds (`FROM node:20-alpine AS builder` → `runner`)?',
    options: [
      'To embed git commit history inside the container',
      'To strip build-time devDependencies, compilers, and caches, drastically reducing image size and attack surface',
      'Because Alpine Linux refuses to run `npm run build` in single-stage builds',
      'To force containers to share host `/tmp` directories',
    ],
    correctOptionIndex: 1,
    explanation: 'Multi-stage builds keep only production artifacts in the final runtime layer.',
  },
  {
    id: 'cs-4',
    topic: 'JWT & Session Security',
    question:
      'Why should your API never trust a JWT header `"alg": "none"` or blindly use `jwt.decode()` instead of `jwt.verify()`?',
    options: [
      '`jwt.decode()` is slower than `jwt.verify()`',
      '`jwt.decode()` parses payload claims *without verifying the cryptographic signature*, allowing forged tokens',
      '`jwt.verify()` removes expiration timestamps',
      '`"alg": "none"` automatically encrypts payload fields with AES-256',
    ],
    correctOptionIndex: 1,
    explanation: 'Without signature + algorithm allowlist verification, attackers can tamper with role/email claims freely.',
  },
  {
    id: 'cs-5',
    topic: 'QA / SDET Flakiness',
    question:
      'A Playwright end-to-end test passes locally 95% of the time and fails randomly in CI right after clicking "Submit". What usually fixes this anti-pattern?',
    options: [
      'Replace `page.waitForTimeout(500)` sleeps with deterministic web-first assertions (`expect(locator).toBeVisible()`) or API response awaits',
      'Increase CI `retries` to `20` without fixing selectors',
      'Run all tests in a single shared mutable database row simultaneously',
      'Remove assertions on loading spinners',
    ],
    correctOptionIndex: 0,
    explanation: 'Arbitrary sleeps fail under CI load; awaiting explicit state/network assertions removes timing races.',
  },
  {
    id: 'cs-6',
    topic: 'Infrastructure as Code',
    question:
      'Two engineers run `terraform apply` simultaneously against the same cloud production environment. Which mechanism prevents state file corruption?',
    options: [
      'Committing `.tfstate` plaintext secrets into Git',
      'Remote state locking (e.g., S3 + DynamoDB / Terraform Cloud lock) before modifying infrastructure',
      'Running `terraform destroy` prior to every apply',
      'Disabling state tracking locally',
    ],
    correctOptionIndex: 1,
    explanation: 'Remote state locks serialize concurrent applies so infrastructure state stays consistent.',
  },
];

const PRODUCT_ANALYTICS_QUESTIONS: CompetitionQuestion[] = [
  {
    id: 'pa-1',
    topic: 'A/B Experimentation',
    question:
      'During a 14-day A/B test on the Placify Registration button, Variant B hits `p = 0.04` on Day 3 (`n = 120` users). Should the PM ship Variant B immediately?',
    options: [
      'Yes, `p < 0.05` at any point proves permanent lift',
      'No — peeking early inflates false positives; wait until the pre-calculated sample size and minimum runtime cycle complete',
      'Yes, as long as Variant B uses a brighter color',
      'No — convert the experiment into a multivariate 16-cell test mid-flight',
    ],
    correctOptionIndex: 1,
    explanation: 'Stopping tests early ("peeking") dramatically increases Type I error; hold until planned power & weekly seasonality complete.',
  },
  {
    id: 'pa-2',
    topic: 'Funnel Diagnostics',
    question:
      'In a coding competition funnel: 10,000 visit Hub -> 6,200 view Challenge -> 4,900 click Register -> 1,450 start Arena -> 1,280 finish. Which step has the sharpest bottleneck?',
    options: [
      'Hub -> View Challenge (62%)',
      'Register -> Start Arena (~29.6% conversion)',
      'Start Arena -> Finish (88.3%)',
      'View Challenge -> Register (79.0%)',
    ],
    correctOptionIndex: 1,
    explanation: 'Only 1,450 of 4,900 registrants (~29.6%) launch the arena — the biggest single drop-off.',
  },
  {
    id: 'pa-3',
    topic: 'North Star & Guardrails',
    question:
      'If a product team optimizes solely for "Notifications Clicked per Day", users might tap alerts out of confusion and churn. What metric pair protects user value?',
    options: [
      'Total pageviews + CSS bundle size',
      'North Star ("Weekly Challenges Completed") paired with Guardrail ("Notification Opt-Out / 7-Day Churn Rate")',
      'Raw button hover events',
      'Total SQL rows inserted',
    ],
    correctOptionIndex: 1,
    explanation: 'Guardrail metrics ensure short-term click optimizations do not silently hurt retention or trust.',
  },
  {
    id: 'pa-4',
    topic: 'Cohort Retention',
    question:
      'Overall Monthly Active Users grew 18%, yet Month-1 cohort retention dropped from 42% to 19%. What is actually happening?',
    options: [
      'Product-market fit doubled across existing users',
      'Aggressive acquisition/marketing is filling a "leaky bucket" while new users quickly churn',
      'Cohort retention always drops when servers scale',
      'Daily active users must exceed monthly active users',
    ],
    correctOptionIndex: 1,
    explanation: 'Topline MAU growth from paid/viral spikes masks poor onboarding/retention of newly acquired cohorts.',
  },
  {
    id: 'pa-5',
    topic: 'Data Quality & Attribution',
    question:
      'Average session duration jumped from 4m to 28m overnight after adding an auto-playing 30s background check ping every 10s. Why is that metric misleading?',
    options: [
      'Background heartbeats keep idle tabs artificially marked "active"',
      'Users suddenly started typing 7x slower',
      'PostgreSQL integer overflow',
      'Median is always higher than mean',
    ],
    correctOptionIndex: 0,
    explanation: 'Passive background pings skew session-end heuristics; filter to deliberate user interaction events.',
  },
  {
    id: 'pa-6',
    topic: 'SQL Funnel Query',
    question:
      'To calculate distinct users who registered AND submitted a competition score within 48 hours, which SQL join is cleanest?',
    options: [
      '`CROSS JOIN` submissions without a `user_id` predicate',
      '`INNER JOIN` registrations `r` with submissions `s` on `r.user_id = s.user_id AND r.competition_id = s.competition_id AND s.submitted_at <= r.registered_at + INTERVAL \'48 hours\'` using `COUNT(DISTINCT r.user_id)`',
      '`UNION ALL` registrations and submissions',
      '`ORDER BY submitted_at LIMIT 10`',
    ],
    correctOptionIndex: 1,
    explanation: 'Joining on user + competition + 48h time window with `COUNT(DISTINCT user_id)` avoids double-counting retries.',
  },
  {
    id: 'pa-7',
    topic: 'Sample Ratio Mismatch',
    question:
      'An experiment splits traffic 50/50 cleanly in code, yet Control logs 52,000 users and Treatment logs 46,100 users. What must you do first?',
    options: [
      'Report the conversion delta anyway',
      'Investigate the Sample Ratio Mismatch (SRM) — e.g., slow Treatment redirects/crashes dropping analytics events',
      'Multiply Treatment counts by `1.128` manually',
      'Delete 5,900 rows from Control randomly',
    ],
    correctOptionIndex: 1,
    explanation: 'SRM invalidates experimental randomization until the instrumentation or crash drop-off bug is resolved.',
  },
  {
    id: 'pa-8',
    topic: 'Prioritization (RICE)',
    question:
      'Feature A saves 15 minutes for 80% of active students (high Reach, Impact 2, Confidence 90%, Effort 1w). Feature B adds a niche theme for 3% of users (Effort 4w). Under RICE, why does A win decisively?',
    options: [
      'Alphabetical sorting puts A first',
      '(Reach × Impact × Confidence) / Effort gives A orders-of-magnitude higher score per engineering week',
      'Confidence is subtracted from Effort',
      'Niche features never need design reviews',
    ],
    correctOptionIndex: 1,
    explanation: 'RICE balances broad user Reach and Impact against Confidence and engineering Effort.',
  },
];

// ---------------------------------------------------------------------------
// Curated Institute & College Competitions Catalog (10 Contests)
// ---------------------------------------------------------------------------

export const INITIAL_COMPETITIONS_CATALOG: CompetitionItem[] = [
  {
    id: 'iitb-codesprint-2026',
    slug: 'iitb-codesprint-2026',
    title: 'MoodI Algorithmic CodeSprint',
    subtitle: 'Timed 2-problem DSA sprint testing sliding windows & greedy dynamic programming.',
    organizerInstitute: 'IIT Bombay',
    organizerClub: 'Web & Coding Club (WnCC)',
    city: 'Mumbai, MH',
    instituteTier: 'IIT / IISc',
    domain: 'Coding & DSA',
    targetRoles: ['Fullstack Software Engineer', 'Backend Software Engineer', 'AI/ML Engineer'],
    format: 'coding',
    difficulty: 'Intermediate',
    status: 'Live Now',
    startDateLabel: 'Open All Week',
    deadlineLabel: 'Ends in 4 days',
    durationMinutes: 30,
    participantsCount: 1480,
    prizePool: 'IITB WnCC Merit Certificate + Fast-Track Leaderboard Badge',
    skillsTested: ['Sliding Window', 'Greedy DP', 'O(N) Optimization', 'Multi-Language DSA'],
    rules: [
      'Solve 2 algorithmic problems in JavaScript, Python 3, Java 21, or C++20.',
      'All 5 sample + hidden test cases per problem are graded against time & accuracy.',
      'Tab switching is monitored during active arena sessions for verified certificates.',
    ],
    codingProblems: [
      COMPETITION_CODING_BANK.minSubArrayLen,
      COMPETITION_CODING_BANK.maxProfit,
    ],
    baselineLeaderboard: [
      { rank: 1, participantName: 'Aarav Kulkarni', college: 'IIT Bombay', score: 196, maxScore: 200, timeTakenLabel: '11m 42s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Sneha Iyer', college: 'COEP Tech Pune', score: 184, maxScore: 200, timeTakenLabel: '15m 18s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Rohan Deshmukh', college: 'VJTI Mumbai', score: 162, maxScore: 200, timeTakenLabel: '19m 05s', badge: 'Top 10% Finalist' },
      { rank: 4, participantName: 'Meera Nair', college: 'NIT Surathkal', score: 140, maxScore: 200, timeTakenLabel: '22m 50s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'iiith-algocraft-2026',
    slug: 'iiith-algocraft-2026',
    title: 'Felicity AlgoCraft Grand Prix',
    subtitle: 'High-bar FAANG-caliber coding battle: hash sequence clustering & rain-water elevation math.',
    organizerInstitute: 'IIIT Hyderabad',
    organizerClub: 'Programming Club (OSDG)',
    city: 'Hyderabad, TS',
    instituteTier: 'NIT / IIIT',
    domain: 'Coding & DSA',
    targetRoles: ['Backend Software Engineer', 'Fullstack Software Engineer', 'Data Engineer / ML Engineer'],
    format: 'coding',
    difficulty: 'Advanced',
    status: 'Live Now',
    startDateLabel: 'Round 1 Live',
    deadlineLabel: 'Ends in 6 days',
    durationMinutes: 35,
    participantsCount: 920,
    prizePool: 'Felicity Top-Coder Seal + Placement War Room Boost',
    skillsTested: ['HashSets', 'Two Pointers', 'Time Complexity O(N)', 'Edge-Case Rigor'],
    rules: [
      'Two medium-hard algorithmic problems tested against adversarial hidden test cases.',
      'Solutions exceeding O(N^2) on large inputs fail hidden performance bounds.',
    ],
    codingProblems: [
      COMPETITION_CODING_BANK.longestConsecutive,
      COMPETITION_CODING_BANK.trap,
    ],
    baselineLeaderboard: [
      { rank: 1, participantName: 'Karthik Rao', college: 'IIIT Hyderabad', score: 198, maxScore: 200, timeTakenLabel: '14m 10s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Ananya Verma', college: 'BITS Pilani', score: 178, maxScore: 200, timeTakenLabel: '20m 33s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Devansh Shah', college: 'DTU Delhi', score: 150, maxScore: 200, timeTakenLabel: '24m 44s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'nitt-rookie-cup-2026',
    slug: 'nitt-rookie-cup-2026',
    title: 'Pragyan Freshman & Campus Code Cup',
    subtitle: 'Accessible 2-problem coding qualifier covering hash lookup & frequency string auditing.',
    organizerInstitute: 'NIT Trichy',
    organizerClub: 'Spider R&D / Delta Force',
    city: 'Tiruchirappalli, TN',
    instituteTier: 'NIT / IIIT',
    domain: 'Coding & DSA',
    targetRoles: ['Fullstack Software Engineer', 'Frontend Software Engineer', 'QA Automation / SDET Engineer'],
    format: 'coding',
    difficulty: 'Beginner',
    status: 'Open for Registration',
    startDateLabel: 'Instant Entry',
    deadlineLabel: 'Open This Month',
    durationMinutes: 25,
    participantsCount: 2140,
    prizePool: 'NIT Trichy Pragyan Participation & Gold Tier Badge',
    skillsTested: ['Hash Maps', 'String Frequency', 'Arrays', 'Clean Syntax'],
    rules: [
      'Great starting point for campus placement coding tests.',
      'Supports JavaScript, Python 3, Java 21, and C++20 live compiler grading.',
    ],
    codingProblems: [
      COMPETITION_CODING_BANK.twoSumPair,
      COMPETITION_CODING_BANK.isAnagram,
    ],
    baselineLeaderboard: [
      { rank: 1, participantName: 'Pranav Subramanian', college: 'NIT Trichy', score: 194, maxScore: 200, timeTakenLabel: '07m 55s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Ishita Menon', college: 'VIT Vellore', score: 186, maxScore: 200, timeTakenLabel: '10m 12s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Siddharth Joshi', college: 'PICT Pune', score: 160, maxScore: 200, timeTakenLabel: '14m 28s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'bits-apogee-dsa-2026',
    slug: 'bits-apogee-dsa-2026',
    title: 'APOGEE Two-Pointer & Subarray Duel',
    subtitle: 'Optimize memory-tight container areas & negative-signal Kadane bounds in real time.',
    organizerInstitute: 'BITS Pilani',
    organizerClub: 'ACM Student Chapter',
    city: 'Pilani, RJ',
    instituteTier: 'Premier Autonomous',
    domain: 'Coding & DSA',
    targetRoles: ['Backend Software Engineer', 'Fullstack Software Engineer', 'AI/ML Engineer'],
    format: 'coding',
    difficulty: 'Intermediate',
    status: 'Live Now',
    startDateLabel: 'Round Live',
    deadlineLabel: 'Ends in 5 days',
    durationMinutes: 30,
    participantsCount: 1120,
    prizePool: 'APOGEE Tech Fest Honor Roll + Alumni Referral Spotlight',
    skillsTested: ['Kadane DP', 'Two Pointers', 'Greedy Proofs', 'Runtime Speed'],
    rules: [
      'Both problems reward O(N) greedy/DP scans over nested brute force.',
      'Speed bonus points awarded for remaining arena time after all cases pass.',
    ],
    codingProblems: [
      COMPETITION_CODING_BANK.maxArea,
      COMPETITION_CODING_BANK.maxSubArray,
    ],
    baselineLeaderboard: [
      { rank: 1, participantName: 'Vedant Agarwal', college: 'BITS Pilani', score: 192, maxScore: 200, timeTakenLabel: '12m 08s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Niharika Rao', college: 'IIIT Bangalore', score: 174, maxScore: 200, timeTakenLabel: '16m 45s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Tanmay Patil', college: 'VJTI Mumbai', score: 148, maxScore: 200, timeTakenLabel: '21m 19s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'vjti-fullstack-derby-2026',
    slug: 'vjti-fullstack-derby-2026',
    title: 'Technovanza Fullstack Architecture Derby',
    subtitle: 'Domain challenge combining Next.js caching, Postgres indexing, Redis & an API Rate-Window coding task.',
    organizerInstitute: 'VJTI Mumbai',
    organizerClub: 'Community of Coders (CoC)',
    city: 'Mumbai, MH',
    instituteTier: 'Premier Autonomous',
    domain: 'Software Engineering',
    targetRoles: ['Fullstack Software Engineer', 'Backend Software Engineer'],
    format: 'hybrid',
    difficulty: 'Intermediate',
    status: 'Live Now',
    startDateLabel: 'Live Now',
    deadlineLabel: 'Ends in 3 days',
    durationMinutes: 25,
    participantsCount: 1340,
    prizePool: 'VJTI Technovanza Finalist Badge + Portfolio Spotlight',
    skillsTested: ['Next.js App Router', 'PostgreSQL Indexes', 'Redis Caching', 'Sliding Window Coding'],
    rules: [
      'Complete 6 production Fullstack & Backend architecture questions + 1 live coding problem.',
      'Combined score weighs system design accuracy (60%) and coding test cases (40%).',
    ],
    domainQuestions: FULLSTACK_QUESTIONS,
    codingProblems: [COMPETITION_CODING_BANK.subarraySum],
    baselineLeaderboard: [
      { rank: 1, participantName: 'Vibhas Desai', college: 'VJTI Mumbai', score: 189, maxScore: 200, timeTakenLabel: '13m 14s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Riya Chatterjee', college: 'Jadavpur University', score: 175, maxScore: 200, timeTakenLabel: '16m 52s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Harshvardhan More', college: 'SPIT Mumbai', score: 152, maxScore: 200, timeTakenLabel: '19m 40s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'coep-frontend-jam-2026',
    slug: 'coep-frontend-jam-2026',
    title: 'MindSpark Frontend & Mobile Systems Jam',
    subtitle: 'Deep-dive Web Vitals, React reconciliation, AbortController races, WCAG & offline-first mobile architecture.',
    organizerInstitute: 'COEP Technological University',
    organizerClub: 'Software Development Section (SDS)',
    city: 'Pune, MH',
    instituteTier: 'Engineering University',
    domain: 'Software Engineering',
    targetRoles: ['Frontend Software Engineer', 'Mobile App Developer (Android / Flutter)', 'Fullstack Software Engineer'],
    format: 'domain-challenge',
    difficulty: 'Intermediate',
    status: 'Open for Registration',
    startDateLabel: 'Open Now',
    deadlineLabel: 'Ends in 7 days',
    durationMinutes: 15,
    participantsCount: 865,
    prizePool: 'COEP MindSpark UI Excellence Certificate',
    skillsTested: ['Core Web Vitals', 'React Rendering', 'WCAG Accessibility', 'Offline Mobile Sync'],
    rules: [
      '8 timed domain scenario challenges tailored to Frontend & Mobile engineers.',
      'Detailed architectural explanations unlock immediately after submission.',
    ],
    domainQuestions: FRONTEND_MOBILE_QUESTIONS,
    baselineLeaderboard: [
      { rank: 1, participantName: 'Aditi Kulkarni', college: 'COEP Tech Pune', score: 96, maxScore: 100, timeTakenLabel: '06m 40s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Nikhil Bansal', college: 'NSUT Delhi', score: 88, maxScore: 100, timeTakenLabel: '08m 15s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Pooja Nair', college: 'CET Trivandrum', score: 75, maxScore: 100, timeTakenLabel: '10m 02s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'iisc-pravega-ai-2026',
    slug: 'iisc-pravega-ai-2026',
    title: 'Pravega Applied AI & RAG Hackathon',
    subtitle: 'Hybrid Data & AI challenge: hybrid BM25+vector RAG, overfitting diagnostics & Kadane signal optimization.',
    organizerInstitute: 'IISc Bengaluru',
    organizerClub: 'Pravega AI Research Collective',
    city: 'Bengaluru, KA',
    instituteTier: 'IIT / IISc',
    domain: 'Data & AI',
    targetRoles: ['AI/ML Engineer', 'Data Scientist', 'Data Engineer / ML Engineer'],
    format: 'hybrid',
    difficulty: 'Advanced',
    status: 'Live Now',
    startDateLabel: 'Live Challenge',
    deadlineLabel: 'Ends in 5 days',
    durationMinutes: 25,
    participantsCount: 1610,
    prizePool: 'IISc Pravega Research Merit Credential + ML Badge',
    skillsTested: ['RAG Hybrid Search', 'SQL Window Functions', 'Spark Skew', 'Signal Coding'],
    rules: [
      'Answer 6 applied AI/Data Science architecture questions + solve 1 O(N) signal window coding problem.',
      'Tests practical production ML pitfalls including data leakage and class imbalance.',
    ],
    domainQuestions: DATA_AI_QUESTIONS,
    codingProblems: [COMPETITION_CODING_BANK.maxSubArray],
    baselineLeaderboard: [
      { rank: 1, participantName: 'Siddharth Menon', college: 'IISc Bengaluru', score: 195, maxScore: 200, timeTakenLabel: '12m 30s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Shruti Hegde', college: 'RVCE Bengaluru', score: 180, maxScore: 200, timeTakenLabel: '15m 55s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Kunal Kapoor', college: 'DTU Delhi', score: 158, maxScore: 200, timeTakenLabel: '18m 41s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'iiitd-data-cup-2026',
    slug: 'iiitd-data-cup-2026',
    title: 'Esya Data Engineering & ML Cup',
    subtitle: 'Scenario-driven evaluation across Spark joins, DENSE_RANK SQL analytics, PR-AUC & RAG overlap.',
    organizerInstitute: 'IIIT Delhi',
    organizerClub: 'Byld & Data Science Guild',
    city: 'New Delhi, DL',
    instituteTier: 'NIT / IIIT',
    domain: 'Data & AI',
    targetRoles: ['Data Engineer / ML Engineer', 'Data Scientist', 'AI/ML Engineer'],
    format: 'domain-challenge',
    difficulty: 'Intermediate',
    status: 'Open for Registration',
    startDateLabel: 'Open This Week',
    deadlineLabel: 'Ends in 6 days',
    durationMinutes: 15,
    participantsCount: 740,
    prizePool: 'IIITD Esya Data Guild Certificate',
    skillsTested: ['Spark Partitioning', 'SQL Windowing', 'PR-AUC vs Accuracy', 'RAG Chunking'],
    rules: [
      '6 high-signal Data Engineering & ML scenario problems.',
      'Ranked by accuracy and completion time.',
    ],
    domainQuestions: DATA_AI_QUESTIONS,
    baselineLeaderboard: [
      { rank: 1, participantName: 'Tanya Gupta', college: 'IIIT Delhi', score: 98, maxScore: 100, timeTakenLabel: '05m 48s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Arjun Malhotra', college: 'NSUT Delhi', score: 85, maxScore: 100, timeTakenLabel: '07m 22s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Rhea Sharma', college: 'MIT Manipal', score: 72, maxScore: 100, timeTakenLabel: '09m 15s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'iitm-shaastra-sec-2026',
    slug: 'iitm-shaastra-sec-2026',
    title: 'Shaastra Cloud, CyberSec & SDET CTF',
    subtitle: 'Kubernetes probes, SQLi defense, JWT verification, Playwright flakiness + token-permutation coding.',
    organizerInstitute: 'IIT Madras',
    organizerClub: 'Shaastra Security & DevOps Wing',
    city: 'Chennai, TN',
    instituteTier: 'IIT / IISc',
    domain: 'Cloud, Security & Quality',
    targetRoles: [
      'DevOps / Cloud Platform Engineer',
      'Cybersecurity Analyst / Engineer',
      'QA Automation / SDET Engineer',
    ],
    format: 'hybrid',
    difficulty: 'Intermediate',
    status: 'Live Now',
    startDateLabel: 'CTF Arena Open',
    deadlineLabel: 'Ends in 4 days',
    durationMinutes: 25,
    participantsCount: 1090,
    prizePool: 'IITM Shaastra Cloud-Sec Excellence Badge',
    skillsTested: ['Kubernetes Probes', 'OWASP Top 10', 'JWT Verification', 'CI/CD & Token Coding'],
    rules: [
      'Solve 6 Cloud Infrastructure, AppSec & SDET Reliability scenarios + 1 token integrity coding test.',
      'Strict zero-tolerance against brute-force or tab-hopping shortcuts.',
    ],
    domainQuestions: CLOUD_SEC_QA_QUESTIONS,
    codingProblems: [COMPETITION_CODING_BANK.isAnagram],
    baselineLeaderboard: [
      { rank: 1, participantName: 'Vikramaditya R.', college: 'IIT Madras', score: 193, maxScore: 200, timeTakenLabel: '11m 02s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Sanya Mirza', college: 'SSN Chennai', score: 179, maxScore: 200, timeTakenLabel: '14m 19s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Akash Tiwari', college: 'NIT Warangal', score: 155, maxScore: 200, timeTakenLabel: '17m 36s', badge: 'Verified Contender' },
    ],
  },
  {
    id: 'vit-product-analytics-2026',
    slug: 'vit-product-analytics-2026',
    title: 'Riviera Product & Growth Analytics Bowl',
    subtitle: 'Case competition testing A/B p-value traps, SRM detection, Cohort Retention, RICE & SQL funnels.',
    organizerInstitute: 'VIT Vellore',
    organizerClub: 'Product & Analytics Society',
    city: 'Vellore, TN',
    instituteTier: 'Premier Autonomous',
    domain: 'Product & Analytics',
    targetRoles: ['Data Analyst', 'Product Analyst / Associate PM'],
    format: 'domain-challenge',
    difficulty: 'Intermediate',
    status: 'Open for Registration',
    startDateLabel: 'Round Open',
    deadlineLabel: 'Ends in 5 days',
    durationMinutes: 18,
    participantsCount: 980,
    prizePool: 'VIT Riviera Analytics Trophy + Case Merit Badge',
    skillsTested: ['A/B Experimentation', 'Cohort Retention', 'Funnel SQL', 'RICE Prioritization'],
    rules: [
      '8 realistic product analytics & case decision prompts.',
      'Full metric reasoning breakdowns unlock on completion.',
    ],
    domainQuestions: PRODUCT_ANALYTICS_QUESTIONS,
    baselineLeaderboard: [
      { rank: 1, participantName: 'Kavya Krishnan', college: 'VIT Vellore', score: 97, maxScore: 100, timeTakenLabel: '07m 12s', badge: 'Campus Champion' },
      { rank: 2, participantName: 'Manav Sethi', college: 'NMIMS Mumbai', score: 87, maxScore: 100, timeTakenLabel: '09m 04s', badge: 'Top 10% Finalist' },
      { rank: 3, participantName: 'Zoya Khan', college: 'Christ University', score: 75, maxScore: 100, timeTakenLabel: '11m 48s', badge: 'Verified Contender' },
    ],
  },
];

export function getDefaultContentForArrangedCompetition(
  domain: CompetitionDomain,
  format: 'coding' | 'domain-challenge' | 'hybrid'
): {
  codingProblems?: CodingProblem[];
  domainQuestions?: CompetitionQuestion[];
} {
  const domainQuestionMap: Record<CompetitionDomain, CompetitionQuestion[]> = {
    'Coding & DSA': FULLSTACK_QUESTIONS,
    'Software Engineering': FRONTEND_MOBILE_QUESTIONS,
    'Data & AI': DATA_AI_QUESTIONS,
    'Cloud, Security & Quality': CLOUD_SEC_QA_QUESTIONS,
    'Product & Analytics': PRODUCT_ANALYTICS_QUESTIONS,
  };

  const domainCodingMap: Record<CompetitionDomain, CodingProblem[]> = {
    'Coding & DSA': [COMPETITION_CODING_BANK.minSubArrayLen, COMPETITION_CODING_BANK.twoSumPair],
    'Software Engineering': [COMPETITION_CODING_BANK.subarraySum],
    'Data & AI': [COMPETITION_CODING_BANK.maxSubArray],
    'Cloud, Security & Quality': [COMPETITION_CODING_BANK.isAnagram],
    'Product & Analytics': [COMPETITION_CODING_BANK.maxProfit],
  };

  if (format === 'coding') {
    return { codingProblems: domainCodingMap[domain] };
  }
  if (format === 'domain-challenge') {
    return { domainQuestions: domainQuestionMap[domain] };
  }
  return {
    domainQuestions: domainQuestionMap[domain].slice(0, 6),
    codingProblems: [domainCodingMap[domain][0]],
  };
}
