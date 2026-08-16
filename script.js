// Configurable values (fácil de modificar)
const musicConfig = {
  tracks: [
    {
      title: "NOMBRE DE LA CANCIÓN",
      artist: "BTS",
      // primary files now expected at project root
      audio: "song.mp3",
      // keep old assets path as fallback if needed
      altAudio: "assets/song.mp3",
      cover: "cover.jpg"
    }
  ],
  message: "Sé cuánto te encanta esta canción, al igual que tú me encantas a mí <3",
  introTexts: [
    "Ani, quisiera que escuchemos algo...",
    "¿Lista? ♡"
  ],
  secretText: "Si llegaste hasta aquí, probablemente ya sabes cuánto te quiero.",
  missingAudioNotice: "Agrega tu canción en /song.mp3 y la portada en /cover.jpg 💜"
};

/* === Element references === */
const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeEl = document.getElementById('volume');
const loopBtn = document.getElementById('loopBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const coverImg = document.getElementById('cover');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const playerWrapper = document.getElementById('player-wrapper');
const intro = document.getElementById('intro');
const introText = document.getElementById('introText');
const askText = document.getElementById('askText');
const introActions = document.getElementById('introActions');
const discoverBtn = document.getElementById('discoverBtn');
const notice = document.getElementById('notice');
const secretBtn = document.getElementById('secretBtn');

let currentIndex = 0;
let isShuffle = false;

// Set loop by default as requested
audio.loop = true;

// Load initial track
function loadTrack(index){
  const track = musicConfig.tracks[index];
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  coverImg.src = track.cover;
  // try primary, then fallback if load error
  audio.src = track.audio;
  audio.load();
}

function formatTime(sec){
  if (isNaN(sec)) return '0:00';
  const m = Math.floor(sec/60);
  const s = Math.floor(sec%60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

function updateProgress(){
  const cur = audio.currentTime;
  const dur = audio.duration || 0;
  const pct = dur ? (cur/dur)*100 : 0;
  progress.value = pct;
  currentTimeEl.textContent = formatTime(cur);
  durationEl.textContent = formatTime(dur);
}

function seek(e){
  const val = Number(progress.value);
  if (!isNaN(audio.duration)){
    audio.currentTime = (val/100)*audio.duration;
  }
}

function setVolume(){
  audio.volume = Number(volumeEl.value);
}

function togglePlay(){
  if (audio.paused) {
    const p = audio.play();
    if (p && p.then) {
      p.catch(err=>{
        // Try fallback audio if provided
        const t = musicConfig.tracks[currentIndex];
        if (t.altAudio && audio.src.indexOf(t.altAudio) === -1) {
          audio.src = t.altAudio;
          audio.load();
          audio.play().catch(()=>{
            notice.textContent = musicConfig.missingAudioNotice;
          });
        } else {
          notice.textContent = 'No se pudo reproducir el audio. Asegúrate de colocar el archivo en /assets/song.mp3';
        }
      });
    }
  } else { audio.pause(); }
}

function updatePlayButton(){
  if (audio.paused){
    playBtn.textContent = '▶';
    playBtn.classList.remove('playing');
    playBtn.classList.remove('active');
    document.querySelectorAll('.meter .bar').forEach(b=>b.style.animationPlayState='paused');
  } else {
    playBtn.textContent = '❚❚';
    playBtn.classList.add('playing');
    playBtn.classList.add('active');
    document.querySelectorAll('.meter .bar').forEach(b=>b.style.animationPlayState='running');
  }
}

function prev(){
  if (audio.currentTime > 3) { audio.currentTime = 0; }
  else {
    currentIndex = (currentIndex - 1 + musicConfig.tracks.length) % musicConfig.tracks.length;
    loadTrack(currentIndex);
    audio.play();
  }
}

function next(){
  if (isShuffle){
    currentIndex = Math.floor(Math.random()*musicConfig.tracks.length);
  } else {
    currentIndex = (currentIndex + 1) % musicConfig.tracks.length;
  }
  loadTrack(currentIndex);
  audio.play();
}

function toggleLoop(){
  audio.loop = !audio.loop;
  loopBtn.setAttribute('aria-pressed', String(audio.loop));
  loopBtn.style.opacity = audio.loop ? '1' : '0.6';
}

function toggleShuffle(){
  isShuffle = !isShuffle;
  shuffleBtn.setAttribute('aria-pressed', String(isShuffle));
  shuffleBtn.style.opacity = isShuffle ? '1' : '0.6';
}

// Intro sequence
function showIntroSequence(){
  introText.textContent = musicConfig.introTexts[0];
  setTimeout(()=>{
    askText.classList.remove('hidden');
    introText.classList.add('hidden');
    introActions.classList.remove('hidden');
  }, 1600);
}

discoverBtn.addEventListener('click', ()=>{
  // user interaction triggers audio play (autoplay safe)
  intro.classList.add('hidden');
  playerWrapper.classList.remove('hidden');
  loadTrack(currentIndex);
  audio.play().catch(err=>{
    // attempt fallback if primary path missing
    const t = musicConfig.tracks[currentIndex];
    if (t.altAudio && audio.src.indexOf(t.altAudio) === -1){
      audio.src = t.altAudio;
      audio.load();
      audio.play().catch(()=>{ notice.textContent = musicConfig.missingAudioNotice; });
    } else {
      console.warn('Reproducción bloqueada', err);
      notice.textContent = musicConfig.missingAudioNotice;
    }
  });
});

// Secret message
secretBtn.addEventListener('click', ()=>{
  // Toggle bottom secret panel
  let panel = document.getElementById('secretPanel');
  if (panel){
    // close
    panel.classList.remove('open');
    setTimeout(()=>panel.remove(), 450);
    return;
  }
  panel = document.createElement('div');
  panel.id = 'secretPanel';
  panel.className = 'secret-panel';
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-live','polite');
  panel.innerHTML = `
    <p>Llévame a lo profundo de ti. Quiero conocer cada parte de tu mundo, incluso aquellas que parecen un caos, porque yo también tengo el mío. Y si la vida nos deja, quiero vivirla contigo hasta que el corazón ya no pueda pedir más.</p>
    <div style="text-align:right"><button class="close-secret" aria-label="Cerrar secreto">Cerrar</button></div>
  `;
  document.body.appendChild(panel);
  // small delay so transition happens
  requestAnimationFrame(()=>{ panel.classList.add('open'); });
  panel.querySelector('.close-secret').addEventListener('click', ()=>{
    panel.classList.remove('open'); setTimeout(()=>panel.remove(),450);
  });
});

/* === Event bindings === */
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prev);
nextBtn.addEventListener('click', next);
progress.addEventListener('input', seek);
volumeEl.addEventListener('input', setVolume);
loopBtn.addEventListener('click', toggleLoop);
shuffleBtn.addEventListener('click', toggleShuffle);

audio.addEventListener('play', updatePlayButton);
audio.addEventListener('pause', updatePlayButton);
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('loadedmetadata', updateProgress);
audio.addEventListener('ended', ()=>{
  // loop is handled by audio.loop=true, but keep next for shuffle behavior
  if (!audio.loop) next();
});

audio.addEventListener('error', ()=>{
  notice.textContent = musicConfig.missingAudioNotice;
});

// keyboard accessibility
document.addEventListener('keydown', (e)=>{
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  if (e.code === 'ArrowRight') { next(); }
  if (e.code === 'ArrowLeft') { prev(); }
});

// initialize UI
setVolume();
showIntroSequence();

// Expose for debugging if needed
window.musicConfig = musicConfig;

// Floating hearts generator
function spawnHeart(){
  const container = document.querySelector('.particles') || document.querySelector('.background') || document.body;
  const h = document.createElement('div');
  const size = Math.random()*18 + 10;
  h.className = 'heart float' + (size < 14 ? ' small' : '');
  h.style.left = `${Math.random()*100}%`;
  // start slightly below view
  h.style.bottom = `${-20 - Math.random()*40}px`;
  h.style.opacity = (Math.random()*0.5 + 0.4).toString();
  h.style.fontSize = `${size}px`;
  h.textContent = '💜';
  const duration = 5 + Math.random()*6; // seconds
  h.style.animationDuration = `${duration}s`;
  h.style.animationDelay = `${Math.random()*1.5}s`;
  container.appendChild(h);
  // remove after animation
  setTimeout(()=>{ h.remove(); }, (duration+2)*1000);
}

// spawn hearts more frequently but subtly
// spawn multiple hearts frequently for a dense background
setInterval(()=>{
  // spawn 2-5 hearts per tick
  const count = 2 + Math.floor(Math.random()*4);
  for (let i=0;i<count;i++) spawnHeart();
}, 350);
