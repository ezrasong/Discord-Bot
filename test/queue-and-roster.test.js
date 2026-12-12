const assert = require('node:assert/strict');
const test = require('node:test');
const { parseRoster, rosterChanges } = require('../game-roster');
const { QUEUE_LIMIT, queuePage, enqueueTracks } = require('../music-queue');

test('roster detects a join and a leave even when the count is unchanged', () => {
    const previous = parseRoster({ id1: 'Alex', id2: 'Sam' }, 2);
    const current = parseRoster({ id1: 'Alex', id3: 'Jordan' }, 2);
    assert.deepEqual(rosterChanges(previous, current), { joined: ['Jordan'], left: ['Sam'] });
});

test('AMP empty, incomplete and error results cannot invent player names', () => {
    assert.deepEqual(parseRoster([], 0), new Map());
    assert.equal(parseRoster([], 2), null);
    assert.equal(parseRoster({ id1: 'Alex' }, 2), null);
    assert.equal(parseRoster({ Title: 'Instance unavailable' }, null), null);
    assert.deepEqual(parseRoster({ id1: 'Alex' }, null), new Map([['id1', 'Alex']]));
});

test('queue pagination clamps empty or stale pages and ignores streams in duration', () => {
    const tracks = Array.from({ length: 11 }, (_, i) => ({ info: { duration: 1000, isStream: i === 0 } }));
    const page = queuePage({ tracks }, 100);
    assert.deepEqual(page, { page: 2, pageCount: 2, start: 10, tracks: [tracks[10]], duration: 10000 });
    assert.equal(queuePage({ tracks: [] }, 2).page, 1);
});

test('play next preserves playlist order, respects remaining room and does not resume paused playback', async () => {
    const tracks = Array(QUEUE_LIMIT - 2).fill('previous');
    let plays = 0;
    const player = {
        paused: true,
        queue: { tracks, add: async (items, index) => tracks.splice(index ?? tracks.length, 0, ...items) },
        play: async () => { plays++; },
    };
    assert.equal(await enqueueTracks(player, ['first', 'second', 'third'], true), 2);
    assert.deepEqual(tracks.slice(0, 3), ['first', 'second', 'previous']);
    assert.equal(await enqueueTracks(player, ['full']), 0);
    assert.equal(plays, 0);
});

test('enqueue starts an idle player', async () => {
    const tracks = [];
    let played;
    const player = {
        queue: { tracks, current: null, add: async (items) => tracks.push(...items) },
        play: async () => { played = tracks.shift(); },
    };
    assert.equal(await enqueueTracks(player, ['first', 'second']), 2);
    assert.equal(played, 'first');
    assert.deepEqual(tracks, ['second']);
});
