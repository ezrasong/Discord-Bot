const QUEUE_LIMIT = 500;
const PAGE_SIZE = 10;

function queuePage(queue, requestedPage) {
    const pageCount = Math.max(1, Math.ceil(queue.tracks.length / PAGE_SIZE));
    const page = Math.max(1, Math.min(requestedPage, pageCount));
    const start = (page - 1) * PAGE_SIZE;
    const tracks = queue.tracks.slice(start, start + PAGE_SIZE);
    const duration = queue.tracks.reduce((sum, track) => (
        sum + (track.info?.isStream ? 0 : (track.info?.duration ?? 0))
    ), 0);
    return { page, pageCount, start, tracks, duration };
}

async function enqueueTracks(player, tracks, next) {
    const available = Math.max(0, QUEUE_LIMIT - player.queue.tracks.length);
    const accepted = tracks.slice(0, available);
    if (!accepted.length) return 0;
    await player.queue.add(accepted, next ? 0 : undefined);
    if (!player.playing && !player.paused && !player.queue.current) {
        await player.play();
    }
    return accepted.length;
}

module.exports = { QUEUE_LIMIT, queuePage, enqueueTracks };
