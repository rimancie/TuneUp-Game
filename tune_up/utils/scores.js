/**
 * Leaderboard score submission helper.
 * Wraps window.IrisScores.submit with a safe no-op fallback
 * so the game works locally and in the Iris Code preview.
 */

window.submitScore = async function submitScore(score) {
  try {
    if (typeof window.IrisScores !== 'undefined' && window.IrisScores.submit) {
      await window.IrisScores.submit({
        score: Math.round(score),
        metric_name: 'Score',
        metric_display: String(Math.round(score))
      });
    }
  } catch (e) {
    // Silently ignore — leaderboard is best-effort
    console.warn('submitScore: leaderboard unavailable', e);
  }
};
