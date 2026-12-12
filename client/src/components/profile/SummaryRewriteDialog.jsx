import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api';

export function SummaryRewriteDialog({ summary, onApply, onClose }) {
  const dialog = useRef(null);
  const [text, setText] = useState(summary);
  const [suggestion, setSuggestion] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  async function rewrite(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setSuggestion('');
    try {
      const { data } = await api.post('/ai/enhance-bullet', { text: text.trim() });
      if (typeof data?.enhancedBullet !== 'string' || !data.enhancedBullet.trim()) {
        throw new Error('Gemini returned no revised text.');
      }
      setSuggestion(data.enhancedBullet);
    } catch (err) {
      setError(err.message || 'Could not rewrite the summary.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} className="workspace-panel profile-dialog" aria-labelledby="rewrite-title">
      <header>
        <h2 id="rewrite-title">Rewrite summary with Gemini</h2>
        <button type="button" className="icon-button" aria-label="Close" onClick={() => dialog.current.close()}><X size={18} /></button>
      </header>
      <form onSubmit={rewrite}>
        <label>
          Summary
          <textarea value={text} onChange={(event) => { setText(event.target.value); setSuggestion(''); }} rows={4} required disabled={loading} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {suggestion && <div className="workspace-panel" role="status"><h3>Suggested rewrite</h3><p>{suggestion}</p></div>}
        <footer>
          <button type="submit" className="solid-action" disabled={loading || !text.trim()}>{loading ? 'Rewriting…' : 'Generate rewrite'}</button>
          {suggestion && (
            <button type="button" className="solid-action" onClick={() => {
              onApply(suggestion);
              dialog.current.close();
            }}>Apply rewrite</button>
          )}
        </footer>
      </form>
    </dialog>
  );
}
