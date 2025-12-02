export default function Header({ onAddTaskClick, onVoiceTaskClick }) {
  return (
    <header className="app-header">
      <h1>Voice Task Tracker</h1>
      <div className="header-actions">
        <button className="btn primary" onClick={onAddTaskClick}>
          + Add Task
        </button>
        <button className="btn secondary" onClick={onVoiceTaskClick}>
          🎤 Voice Task
        </button>
      </div>
    </header>
  );
}
