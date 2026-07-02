import { useState } from 'react';
import GitHubRepoCard from './GitHubRepoCard';

export default function App() {
  const [inputOwner, setInputOwner] = useState('facebook');
  const [inputRepo, setInputRepo] = useState('react');
  const [activeOwner, setActiveOwner] = useState('facebook');
  const [activeRepo, setActiveRepo] = useState('react');

  const presets = [
    { owner: 'facebook', repo: 'react', label: 'React' },
    { owner: 'vercel', repo: 'next.js', label: 'Next.js' },
    { owner: 'microsoft', repo: 'vscode', label: 'VS Code' },
    { owner: 'google', repo: 'zx', label: 'zx' },
    { owner: 'tailwindlabs', repo: 'tailwindcss', label: 'Tailwind' },
    { owner: 'nodejs', repo: 'node', label: 'Node.js' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputOwner.trim() && inputRepo.trim()) {
      setActiveOwner(inputOwner.trim());
      setActiveRepo(inputRepo.trim());
    }
  };

  const handlePresetClick = (owner, repo) => {
    setInputOwner(owner);
    setInputRepo(repo);
    setActiveOwner(owner);
    setActiveRepo(repo);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">GitHub Cards</h1>
        <p className="app-subtitle">
          Explore, preview, and generate beautiful cards showcasing GitHub repositories. Enter any repository coordinates or choose a preset below.
        </p>
      </header>

      <main className="dashboard-grid">
        <div className="panel">
          <h2 className="panel-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 16v-4"/>
              <path d="M12 8h.01"/>
            </svg>
            Repository Details
          </h2>

          <form onSubmit={handleSubmit} className="input-form">
            <div className="input-group">
              <label className="input-label" htmlFor="owner-input">Owner / Username</label>
              <div className="input-wrapper">
                <input
                  id="owner-input"
                  type="text"
                  className="input-field"
                  value={inputOwner}
                  onChange={(e) => setInputOwner(e.target.value)}
                  placeholder="e.g. facebook"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="repo-input">Repository Name</label>
              <div className="input-wrapper">
                <input
                  id="repo-input"
                  type="text"
                  className="input-field"
                  value={inputRepo}
                  onChange={(e) => setInputRepo(e.target.value)}
                  placeholder="e.g. react"
                  required
                />
              </div>
            </div>

            <button type="submit" className="submit-btn">
              Generate Card
            </button>
          </form>

          <div className="presets-container">
            <h3 className="input-label">Popular Presets</h3>
            <div className="presets-grid">
              {presets.map((preset) => (
                <button
                  key={`${preset.owner}/${preset.repo}`}
                  className="preset-btn"
                  onClick={() => handlePresetClick(preset.owner, preset.repo)}
                >
                  <span className="preset-owner">{preset.owner}</span>
                  <span className="preset-repo">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="stage">
          <div className="stage-glow"></div>
          <div className="stage-title">Live Preview</div>
          <div className="card-wrapper" key={`${activeOwner}/${activeRepo}`}>
            <GitHubRepoCard owner={activeOwner} repo={activeRepo} />
          </div>
        </div>
      </main>
    </div>
  );
}
