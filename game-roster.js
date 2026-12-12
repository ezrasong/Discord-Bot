// AMP Core/GetUserList returns an ID-to-display-name map, or [] for no players.
function parseRoster(result, expectedCount) {
    if (Array.isArray(result)) {
        return result.length === 0 && (expectedCount === null || expectedCount === 0) ? new Map() : null;
    }
    if (!result || typeof result !== 'object') return null;
    const entries = Object.entries(result);
    if ((expectedCount !== null && entries.length !== expectedCount) ||
        entries.some(([id]) => /^(title|message|resultreason|success|error)$/i.test(id)) ||
        entries.some(([id, name]) => !id || typeof name !== 'string' || !name.trim())) {
        return null;
    }
    return new Map(entries.map(([id, name]) => [id, name.trim()]));
}

function rosterChanges(previous, current) {
    const joined = [...current].filter(([id]) => !previous.has(id)).map(([, name]) => name);
    const left = [...previous].filter(([id]) => !current.has(id)).map(([, name]) => name);
    return { joined, left };
}

module.exports = { parseRoster, rosterChanges };
