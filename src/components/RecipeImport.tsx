import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Upload, ChevronDown, ChevronUp, Copy, ChefHat } from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { useRecipeStore } from '../store/recipeStore';
import type { Recipe } from '../data/recipes';
import { validateRecipe } from '../data/validateRecipe';
import { EXAMPLE_RECIPE_JSON } from '../data/recipes';

interface RecipeImportProps {
  onClose: () => void;
  onImported?: (recipe: Recipe) => void;
}

type ParseStatus = 'idle' | 'valid' | 'error';

// ── Component ─────────────────────────────────────────────
const RecipeImport: React.FC<RecipeImportProps> = ({ onClose, onImported }) => {
  const { importRecipe, recipes } = useRecipeStore();
  const [json, setJson] = useState('');
  const [status, setStatus] = useState<ParseStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [preview, setPreview] = useState<Recipe | null>(null);
  const [showExample, setShowExample] = useState(false);
  const [copied, setCopied] = useState(false);

  const dialog = useDialog<HTMLDivElement>(onClose);

  // Auto-validate on paste with 600 ms debounce
  useEffect(() => {
    if (!json.trim()) { setStatus('idle'); setPreview(null); setErrorMsg(''); return; }
    const id = setTimeout(() => {
      try {
        const parsed = JSON.parse(json);
        const result = validateRecipe(parsed);
        if (result.ok) {
          setStatus('valid');
          setPreview(result.recipe);
          setErrorMsg('');
        } else {
          setStatus('error');
          setErrorMsg(result.error);
          setPreview(null);
        }
      } catch {
        setStatus('error');
        setErrorMsg('Invalid JSON — check for missing commas, brackets, or quotes.');
        setPreview(null);
      }
    }, 600);
    return () => clearTimeout(id);
  }, [json]);

  const handleImport = () => {
    if (!preview) return;
    importRecipe(preview);
    onClose();
  };

  const idConflict = preview ? recipes.some((r) => r.id === preview.id) : false;
  const timerCount = preview?.steps.filter((s) => s.timerDuration && s.timerDuration > 0).length ?? 0;

  return (
    <motion.div
      className="import-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={dialog}
        className="import-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-title"
        tabIndex={-1}
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      >
        {/* Header */}
        <div className="import-header">
          <div className="import-header-text">
            <Upload size={20} />
            <h2 id="import-title">Import Recipe</h2>
          </div>
          <motion.button whileTap={{ scale: 0.9 }} className="close-btn" onClick={onClose} aria-label="Close">
            <X />
          </motion.button>
        </div>

        {/* Example toggle */}
        <button
          className="example-toggle"
          onClick={() => setShowExample((v) => !v)}
          type="button"
        >
          <span>Show JSON format example</span>
          {showExample ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {showExample && (
          <motion.div
            className="example-block"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="example-label-row">
              <span className="example-label">Example — copy &amp; modify to write your own recipe:</span>
              <motion.button
                className="copy-example-btn"
                whileTap={{ scale: 0.88 }}
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(EXAMPLE_RECIPE_JSON);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? <CheckCircle size={13} /> : <Copy size={13} />}
                {copied ? 'Copied!' : 'Copy'}
              </motion.button>
            </div>
            <pre className="example-json" tabIndex={0} aria-label="Example recipe">{EXAMPLE_RECIPE_JSON}</pre>
            <div className="example-fields">
              <div className="field-row"><code className="field-key">"id"</code> <span>Unique string (e.g. "my-pasta-001")</span></div>
              <div className="field-row"><code className="field-key">"name"</code> <span>Display name of the dish</span></div>
              <div className="field-row"><code className="field-key">"emoji"</code> <span>Single emoji for the recipe card</span></div>
              <div className="field-row"><code className="field-key">"description"</code> <span>Short description shown on the card</span></div>
              <div className="field-row"><code className="field-key">"steps"</code> <span>Array of step objects (see below)</span></div>
              <div className="field-row nested"><code className="field-key">"id"</code> <span>Step number (integer)</span></div>
              <div className="field-row nested"><code className="field-key">"emoji"</code> <span>Emoji icon for the step</span></div>
              <div className="field-row nested"><code className="field-key">"description"</code> <span>What to do in this step</span></div>
              <div className="field-row nested"><code className="field-key">"timerDuration"</code> <span>Seconds for the timer — omit if no timer</span></div>
              <div className="field-row"><code className="field-key">optional</code> <span>nameBn, servings, prepTime, soakTime, ingredients, credit, video</span></div>
              <div className="field-row nested"><code className="field-key">optional</code> <span>timerMax, heat, doneWhen, descriptionBn, clip</span></div>
            </div>
          </motion.div>
        )}

        {/* Paste area */}
        <div className="import-body">
          <label className="import-label" htmlFor="import-json">Paste your recipe JSON below:</label>
          <textarea
            id="import-json"
            className={`import-textarea${status === 'error' ? ' error' : status === 'valid' ? ' valid' : ''}`}
            value={json}
            onChange={(e) => { setJson(e.target.value); setStatus('idle'); setPreview(null); }}
            placeholder={'{\n  "id": "my-recipe",\n  "name": "My Recipe",\n  ...\n}'}
            rows={12}
            spellCheck={false}
          />

          {/* Status feedback */}
          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="import-status error"
            >
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {status === 'valid' && preview && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="import-preview"
            >
              <div className="import-status valid">
                <CheckCircle size={16} />
                <span>Valid recipe! Ready to import.</span>
              </div>
              <div className="preview-card">
                <span className="preview-emoji">{preview.emoji}</span>
                <div className="preview-info">
                  <strong>{preview.name}</strong>
                  <p>{preview.description}</p>
                  <div className="preview-meta">
                    <span>{preview.steps.length} steps</span>
                    {timerCount > 0 && <span>· {timerCount} timer{timerCount !== 1 ? 's' : ''}</span>}
                    {idConflict && <span className="preview-overwrite">⚠ Will overwrite existing recipe with same ID</span>}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Action buttons */}
        <div className="import-actions">
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="import-save-btn secondary"
            onClick={handleImport}
            disabled={status !== 'valid' || !preview}
          >
            <Upload size={16} />
            {idConflict ? 'Update Recipe' : 'Save Recipe'}
          </motion.button>
          {onImported && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="import-save-btn"
              onClick={() => {
                if (!preview) return;
                importRecipe(preview);
                onImported(preview);
                onClose();
              }}
              disabled={status !== 'valid' || !preview}
            >
              <ChefHat size={16} />
              {idConflict ? 'Update & Cook' : 'Save & Start Cooking'}
            </motion.button>
          )}
          {!onImported && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="import-save-btn"
              onClick={handleImport}
              disabled={status !== 'valid' || !preview}
            >
              <Upload size={16} />
              {idConflict ? 'Update Recipe' : 'Save Recipe'}
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default RecipeImport;
