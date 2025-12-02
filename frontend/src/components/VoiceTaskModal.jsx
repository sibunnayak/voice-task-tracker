import { useEffect, useState } from 'react';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { parseVoice } from '../api';

export default function VoiceTaskModal({ onClose, onCreateTask }) {
  const {
    isSupported,
    isListening,
    transcript,
    startListening,
    stopListening,
    setTranscript,
  } = useSpeechToText();

  const [parsed, setParsed] = useState(null);
  const [loadingParse, setLoadingParse] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
  });

useEffect(() => {
  if (parsed) {
    const date = parsed.dueDateISO
      ? new Date(parsed.dueDateISO)
      : null;

    const formattedDate = date
      ? new Date(date.getTime() - date.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16)
      : '';

    setForm({
      title: parsed.title || '',
      description: parsed.description || '',
      status: parsed.status || 'todo',
      priority: parsed.priority || 'medium',
      dueDate: formattedDate,
    });
  }
}, [parsed]);

  const handleParse = async () => {
    if (!transcript.trim()) {
      setError('Please speak or type something first.');
      return;
    }
    setError('');
    setLoadingParse(true);
    try {
      const result = await parseVoice(transcript.trim());
      setParsed(result);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to parse voice input');
    } finally {
      setLoadingParse(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
    };
    onCreateTask(payload);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="modal-backdrop">
      <div className="modal large">
        <h2>Voice Task</h2>

        {!isSupported && (
          <div className="alert">
            Your browser does not support the Web Speech API.
            <br />
            You can still manually type the transcript below.
          </div>
        )}

        <div className="voice-section">
          <label>Transcript</label>
          <textarea
            rows={3}
            placeholder="Speak using the mic or type here..."
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
          />
          <div className="voice-controls">
            {isSupported && (
              <>
                <button
                  type="button"
                  className={`btn ${isListening ? 'danger' : 'secondary'}`}
                  onClick={isListening ? stopListening : startListening}
                >
                  {isListening ? 'Stop' : 'Start'} 🎤
                </button>
              </>
            )}
            <button
              type="button"
              className="btn primary"
              onClick={handleParse}
              disabled={loadingParse}
            >
              {loadingParse ? 'Parsing...' : 'Parse with AI'}
            </button>
          </div>
        </div>

        {error && <div className="alert error">{error}</div>}

        {parsed && (
          <>
            <hr />
            <h3>Review & Edit Parsed Task</h3>
            <form onSubmit={handleSubmit} className="task-form">
              <label>
                Title
                <input
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                />
              </label>

              <div className="row">
                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </label>

                <label>
                  Priority
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </label>
              </div>

              <label>
                Due Date
                <input
                  type="datetime-local"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn secondary"
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button type="submit" className="btn primary">
                  Create Task
                </button>
              </div>
            </form>
          </>
        )}

        {!parsed && (
          <div className="modal-actions right">
            <button className="btn secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
