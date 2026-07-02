import { useState, useEffect } from 'react';

// Small helper so the last-commit date reads naturally ("3 days ago")
// instead of a raw ISO string. This is built with the native Intl API,
// so there's zero extra dependency — but if you want the "challenge"
// version with a real library, swap this out for date-fns:
//   import { formatDistanceToNow } from 'date-fns';
//   formatDistanceToNow(new Date(isoDate), { addSuffix: true })
function formatRelativeDate(isoDate) {
  const date = new Date(isoDate);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];

  for (const [name, secondsInUnit] of units) {
    const value = Math.floor(seconds / secondsInUnit);
    if (value >= 1) {
      return `${value} ${name}${value > 1 ? 's' : ''} ago`;
    }
  }
  return 'just now';
}

export default function GitHubRepoCard({ owner = 'octocat', repo = 'Hello-World' }) {
  const [repoData, setRepoData] = useState(null);
  const [lastCommitDate, setLastCommitDate] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Every effect that fetches data should have a way to cancel itself.
    // Without this, if `owner`/`repo` changes quickly (or the component
    // unmounts) before the request finishes, you can end up calling
    // setState on a component that's already gone — React will warn you
    // about a memory leak, and in a race-condition case you could even
    // show stale data from an old request.
    const controller = new AbortController();

    async function fetchRepoStatus() {
      setStatus('loading');
      setErrorMessage('');

      try {
        // Fire both requests in parallel — no reason to wait for one
        // before starting the other, they don't depend on each other.
        const [repoRes, commitsRes] = await Promise.all([
          fetch(`https://api.github.com/repos/${owner}/${repo}`, {
            signal: controller.signal,
          }),
          fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=1`, {
            signal: controller.signal,
          }),
        ]);

        if (!repoRes.ok) {
          throw new Error(
            repoRes.status === 404
              ? 'Repo not found — check the owner/name.'
              : `GitHub API error: ${repoRes.status}`
          );
        }

        const repoJson = await repoRes.json();
        setRepoData(repoJson);

        // Commits endpoint can 409 on an empty repo — don't let that
        // crash the whole card, just skip the "last commit" bit.
        if (commitsRes.ok) {
          const commitsJson = await commitsRes.json();
          if (commitsJson.length > 0) {
            setLastCommitDate(commitsJson[0].commit.author.date);
          }
        }

        setStatus('success');
      } catch (err) {
        // A cancelled fetch throws a DOMException named "AbortError".
        // That's not a real error from the user's point of view — it's
        // just us cleaning up — so we quietly ignore it.
        if (err.name === 'AbortError') return;

        setErrorMessage(err.message || 'Something went wrong.');
        setStatus('error');
      }
    }

    fetchRepoStatus();

    // Cleanup: runs when owner/repo changes again, or the component
    // unmounts, before the effect re-runs. This is what actually
    // cancels the in-flight request.
    return () => controller.abort();
  }, [owner, repo]);

  if (status === 'loading') {
    return (
      <div style={styles.card}>
        <p style={styles.muted}>Loading {owner}/{repo}...</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div style={{ ...styles.card, borderColor: '#e24b4a' }}>
        <p style={{ color: '#a32d2d', margin: 0 }}>{errorMessage}</p>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h2 style={styles.repoName}>{repoData.full_name}</h2>
        {repoData.language && <span style={styles.badge}>{repoData.language}</span>}
      </div>

      {repoData.description && <p style={styles.description}>{repoData.description}</p>}

      <div style={styles.statsRow}>
        <div style={styles.stat}>
          <span style={styles.statValue}>{repoData.stargazers_count}</span>
          <span style={styles.statLabel}>stars</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statValue}>{repoData.forks_count}</span>
          <span style={styles.statLabel}>forks</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statValue}>{repoData.open_issues_count}</span>
          <span style={styles.statLabel}>open issues</span>
        </div>
      </div>

      {lastCommitDate && (
        <p style={styles.commitLine}>
          Last commit: {formatRelativeDate(lastCommitDate)}
        </p>
      )}
    </div>
  );
}

const styles = {
  card: {
    border: '1px solid #d3d1c7',
    borderRadius: '12px',
    padding: '20px',
    maxWidth: '420px',
    fontFamily: 'sans-serif',
    backgroundColor: '#fff',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  repoName: { fontSize: '18px', margin: 0, fontWeight: 600 },
  badge: {
    fontSize: '12px',
    padding: '2px 10px',
    borderRadius: '999px',
    backgroundColor: '#e6f1fb',
    color: '#0c447c',
  },
  description: { fontSize: '14px', color: '#5f5e5a', marginBottom: '16px' },
  statsRow: { display: 'flex', gap: '24px', marginBottom: '12px' },
  stat: { display: 'flex', flexDirection: 'column' },
  statValue: { fontSize: '18px', fontWeight: 600 },
  statLabel: { fontSize: '12px', color: '#888780' },
  commitLine: { fontSize: '13px', color: '#5f5e5a', margin: 0 },
  muted: { color: '#888780', margin: 0 },
};
