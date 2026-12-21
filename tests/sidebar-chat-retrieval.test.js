#!/usr/bin/env node
const assert = require('node:assert/strict');

const core = require('../api/sidebar-chat-core');
const { test } = require('./test-utils');

core._resetCacheForTests();
const corpus = core.buildCorpus();

test('query about LLMx maps to the About page', () => {
  const ranked = core.rankChunks('what does llmx do for operators', corpus.chunks, 5);
  const topThree = ranked.slice(0, 3);
  assert.ok(topThree.length > 0, 'expected ranked results');
  assert.ok(
    topThree.some((chunk) => chunk.label === 'About'),
    'expected at least one About chunk in top 3 results'
  );
});

test('query about Onyx ranks Onyx case study highly', () => {
  const ranked = core.rankChunks('what is onyx and how does the extension work', corpus.chunks, 5);
  // The Work page also mentions Onyx, so check what reaches Claude: the top four chunks
  assert.ok(ranked.slice(0, 4).some((chunk) => chunk.label === 'Onyx Case Study'));
});

test('unrelated query is marked low confidence', () => {
  const query = 'quantum vineyard satellites for asteroid gardening';
  const ranked = core.rankChunks(query, corpus.chunks, 5);
  assert.equal(core.isLowConfidence(query, ranked), true);
});

test('corpus no longer mentions retired pages or offers', () => {
  const text = corpus.chunks.map((chunk) => `${chunk.url} ${chunk.text}`).join('\n');
  assert.doesNotMatch(text, /sprint|\/blog\/|\/prompts\//i);
});
