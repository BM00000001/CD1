import './style.css'

const dropArea = document.getElementById('drop-area');

// Prevent default drag behaviors
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
  dropArea.addEventListener(eventName, e => {
    e.preventDefault();
    e.stopPropagation();
  }, false);
});

// Highlight area when dragging over
['dragenter', 'dragover'].forEach(eventName => {
  dropArea.addEventListener(eventName, () => dropArea.classList.add('highlight'), false);
});

['dragleave', 'drop'].forEach(eventName => {
  dropArea.addEventListener(eventName, () => dropArea.classList.remove('highlight'), false);
});

// Handle dropped files
dropArea.addEventListener('drop', (e) => {
  const files = e.dataTransfer.files; // List of dropped files
  handleFiles(files);
});

function handleFiles(files) {
  ([...files]).forEach(file => {
    console.log("File name:", file.name);
    // Add logic here to upload or preview files
  });
}
