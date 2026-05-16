// ── Allowed file types ────────────────────────────────
const ALLOWED_TYPES = ['.flac', '.wav'];
const ALLOWED_MIME  = ['audio/flac', 'audio/x-flac', 'audio/wav', 'audio/x-wav', 'audio/wave'];

// ── State ─────────────────────────────────────────────
let fileQueue = []; // { id, file, valid, error }

// ── DOM refs ──────────────────────────────────────────
const dropArea    = document.getElementById('drop-area');
const fileInput   = document.getElementById('file-input');
const fileList    = document.getElementById('file-list');
const actionBar   = document.getElementById('action-bar');
const fileCount   = document.getElementById('file-count');
const progressArea= document.getElementById('progress-area');
const progressBar = document.getElementById('progress-bar');
const progressPct = document.getElementById('progress-pct');
const progressStat= document.getElementById('progress-status');

// ── Drag-and-drop ─────────────────────────────────────
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(evt =>
  dropArea.addEventListener(evt, e => { e.preventDefault(); e.stopPropagation(); })
);
['dragenter', 'dragover'].forEach(evt =>
  dropArea.addEventListener(evt, () => dropArea.classList.add('highlight'))
);
['dragleave', 'drop'].forEach(evt =>
  dropArea.addEventListener(evt, () => dropArea.classList.remove('highlight'))
);

dropArea.addEventListener('drop', e => handleFiles(e.dataTransfer.files));
dropArea.addEventListener('click', () => fileInput.click());
dropArea.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') fileInput.click(); });
fileInput.addEventListener('change', () => handleFiles(fileInput.files));

// ── File handling ─────────────────────────────────────
function handleFiles(rawFiles) {
  const incoming = [...rawFiles];

  incoming.forEach(file => {
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    const valid = ALLOWED_TYPES.includes(ext) || ALLOWED_MIME.includes(file.type);
    const error = valid ? null : `Unsupported format "${ext}". Use .flac or .wav`;

    fileQueue.push({
      id: crypto.randomUUID(),
      file,
      valid,
      error,
    });
  });

  renderFileList();
  fileInput.value = ''; // allow re-selecting same file
}

function removeFile(id) {
  fileQueue = fileQueue.filter(f => f.id !== id);
  renderFileList();
}

window.clearFiles = function () {
  fileQueue = [];
  renderFileList();
  progressArea.hidden = true;
};

// ── Render file list ──────────────────────────────────
function renderFileList() {
  const validFiles = fileQueue.filter(f => f.valid);
  fileList.innerHTML = '';

  if (fileQueue.length === 0) {
    fileList.hidden = true;
    actionBar.hidden = true;
    return;
  }

  fileList.hidden = false;
  actionBar.hidden = false;
  fileCount.textContent = `${validFiles.length} file${validFiles.length !== 1 ? 's' : ''}`;

  fileQueue.forEach(({ id, file, valid, error }) => {
    const ext  = file.name.split('.').pop().toUpperCase();
    const size = formatBytes(file.size);

    const item = document.createElement('div');
    item.className = 'file-item' + (valid ? '' : ' file-error');
    item.dataset.id = id;

    item.innerHTML = `
      <div class="file-icon">${ext}</div>
      <div class="file-info">
        <div class="file-name">${escHtml(file.name)}</div>
        <div class="file-meta">${valid ? size : escHtml(error)}</div>
      </div>
      <button class="file-remove" title="Remove" onclick="removeFile('${id}')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>`;

    fileList.appendChild(item);
  });
}

// ── Transcription (mock demo flow) ───────────────────
window.startTranscription = function () {
  const validFiles = fileQueue.filter(f => f.valid);
  if (validFiles.length === 0) return;

  actionBar.hidden = true;
  progressArea.hidden = false;

  const steps = [
    'Initialising speech engine…',
    'Detecting language…',
    'Running acoustic model…',
    'Aligning speaker segments…',
    'Generating dialog report…',
    'Finalising output…',
  ];
  let pct = 0;
  let step = 0;

  progressStat.textContent = steps[0];
  progressBar.style.width = '0%';
  progressPct.textContent = '0%';

  const interval = setInterval(() => {
    pct += Math.random() * 14 + 4;
    if (pct > 100) pct = 100;

    progressBar.style.width = pct + '%';
    progressPct.textContent = Math.round(pct) + '%';

    const nextStep = Math.floor((pct / 100) * steps.length);
    if (nextStep > step && nextStep < steps.length) {
      step = nextStep;
      progressStat.textContent = steps[step];
    }

    if (pct >= 100) {
      clearInterval(interval);
      progressStat.textContent = `✓ Transcription complete — ${validFiles.length} file${validFiles.length > 1 ? 's' : ''} processed`;
      progressPct.textContent = '100%';
    }
  }, 420);
};

// ── Helpers ───────────────────────────────────────────
function formatBytes(bytes) {
  if (bytes < 1024)       return bytes + ' B';
  if (bytes < 1048576)    return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Expose for inline onclick
window.removeFile = removeFile;
