const slides = [...document.querySelectorAll('.slide')];
const stage = document.getElementById('stage');
const counter = document.getElementById('counter');
const prev = document.getElementById('prev');
const next = document.getElementById('next');
const notesPanel = document.getElementById('notes-panel');
const notesContent = document.getElementById('notes-content');
let current = 0;

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.setProperty('--deck-scale', String(scale));
}

function showSlide(index, updateHash = true) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, i) => {
    const active = i === current;
    slide.classList.toggle('active', active);
    slide.setAttribute('aria-hidden', String(!active));
  });
  counter.textContent = `${current + 1} / ${slides.length}`;
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  notesContent.innerHTML = slides[current].querySelector('.speaker-note')?.innerHTML || '<p>Tidak ada catatan untuk slide ini.</p>';
  if (updateHash) history.replaceState(null, '', `#slide-${current + 1}`);
}

function toggleNotes() {
  notesPanel.hidden = !notesPanel.hidden;
}

function readHash() {
  const match = location.hash.match(/^#slide-(\d+)$/);
  if (match) showSlide(Number(match[1]) - 1, false);
}

async function toggleFullscreen() {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
}

prev.addEventListener('click', () => showSlide(current - 1));
next.addEventListener('click', () => showSlide(current + 1));
document.getElementById('fullscreen').addEventListener('click', toggleFullscreen);
document.getElementById('print').addEventListener('click', () => window.print());
document.getElementById('notes').addEventListener('click', toggleNotes);
document.getElementById('close-notes').addEventListener('click', () => { notesPanel.hidden = true; });
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key;
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(key)) { event.preventDefault(); showSlide(current + 1); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(key)) { event.preventDefault(); showSlide(current - 1); }
  else if (key === 'Home') { event.preventDefault(); showSlide(0); }
  else if (key === 'End') { event.preventDefault(); showSlide(slides.length - 1); }
  else if (key.toLowerCase() === 'f') toggleFullscreen();
  else if (key.toLowerCase() === 'p') window.print();
  else if (key.toLowerCase() === 'n') toggleNotes();
});
window.addEventListener('resize', fitStage);
window.addEventListener('hashchange', readHash);
fitStage();
readHash();
if (!location.hash) showSlide(0);
