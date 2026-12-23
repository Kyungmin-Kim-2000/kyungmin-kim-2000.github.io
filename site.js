'use strict';

const citations = {
  eta: `@inproceedings{kim2026probabilistic,
  title = {Probabilistic Multi-Agent Aircraft Landing Time Prediction},
  author = {Kim, Kyungmin and Yoon, Seokbin and Lee, Keumjin},
  booktitle = {AIAA SCITECH 2026 Forum},
  year = {2026},
  doi = {10.2514/6.2026-1764},
  eprint = {2512.08281},
  archivePrefix = {arXiv}
}`,
  ditsg: `@misc{yoon2026ditsg,
  title = {{DiTSG}: Context-Aware Air Traffic Scene Generation with Multi-Agent Diffusion Transformers},
  author = {Yoon, Seokbin and Kim, Kyungmin and Kwon, Taejung and Lee, Keumjin and Wei, Peng},
  year = {2026},
  eprint = {2610.16959},
  archivePrefix = {arXiv},
  note = {Accepted at AICAP 2027},
  url = {https://arxiv.org/abs/2610.16959}
}`,
  vae: `@inproceedings{kim2025anomaly,
  title = {Flight Trajectory Anomaly Detection based on Variational Autoencoder},
  author = {Kim, Kyungmin and Kang, Byul and Yoon, Seokbin and Lee, Keumjin},
  booktitle = {Proceedings of the KSAS Spring Conference},
  year = {2025},
  pages = {435--436},
  note = {In Korean},
  url = {https://www.dbpia.co.kr/journal/articleDetail?nodeId=NODE12340760}
}`
};

const video = document.querySelector('video');
const cite = document.querySelector('#citation');
const copyStatus = cite.querySelector('[role=status]');
const snippet = cite.querySelector('pre');
const choices = document.querySelector('.choices');
const scene = document.querySelector('.scene img');

// The six panels in Fig. 4 run from 6 to 11 aircraft in reading order.
function selectScene(n) {
  const i = n - 6;
  scene.style.setProperty('--x', -100 * [29, 960, 1891][i % 3] / 2806 + '%');
  scene.style.setProperty('--y', -100 * (i < 3 ? 29 : 566) / 1103 + '%');
  scene.alt = 'DiTSG scene with ' + n + ' aircraft approaching Incheon';
  for (const b of choices.querySelectorAll('button')) {
    b.setAttribute('aria-pressed', String(Number(b.textContent) === n));
  }
}
for (let n = 6; n <= 11; n++) {
  const b = document.createElement('button');
  b.textContent = n;
  b.setAttribute('aria-label', n + ' aircraft');
  b.onclick = () => selectScene(n);
  choices.append(b);
}
selectScene(11);

function openDialog(dialog) {
  dialog.showModal();
  dialog.scrollTop = 0;
  if (dialog.contains(video)) {
    video.currentTime = 0;
    video.play().catch(() => { /* Native controls remain available. */ });
  }
}

for (const dialog of document.querySelectorAll('dialog')) {
  const close = document.createElement('button');
  close.className = 'close';
  close.setAttribute('aria-label', 'Close');
  close.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#close"/></svg>';
  close.onclick = () => dialog.close();
  dialog.querySelector('.dialog-head').append(close);
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.contains(video)) video.pause();
  });
}

if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  for (const a of document.querySelectorAll('[data-open]')) {
    a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      openDialog(document.getElementById(a.dataset.open));
    };
  }
  for (const b of document.querySelectorAll('[data-cite]')) {
    b.hidden = false;
    b.onclick = () => {
      snippet.textContent = citations[b.dataset.cite];
      copyStatus.textContent = '';
      openDialog(cite);
    };
  }
}

cite.querySelector('.copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(snippet.textContent);
    copyStatus.textContent = 'Copied';
  } catch {
    const r = document.createRange();
    r.selectNodeContents(snippet);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    copyStatus.textContent = 'Text selected. Use your device’s Copy command.';
  }
};
