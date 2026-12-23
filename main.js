let audioUrl = "";
let audio = null;
let isPlaying = false;
let audioCtx, analyser, dataArray;
let beatGlowValue = 0;

const defaultData = {
  "greeting": "Hey",
  "name": "Arpitaa ji",
  "greetingText": "My dear friend & absolute favorite person! 💖✨",
  "wishText": "May your life be full of endless laughter, pure joy, success, and all the happiness in the universe. So lucky to have a friend like you! 💖🎂",
  "imagePath": "",
  "text1": "It's your birthday, Arpitaa ji!!! 🥳💖",
  "textInChatBox": "Happy Birthday to the most beautiful, sweet, and caring friend in the world, Arpitaa ji! Thank you for bringing so much love, warmth, and happiness into my life. You mean everything to me! 🎉💖✨",
  "sendButtonLabel": "Send with Love 💌",
  "text2": "I wanted to give you a special surprise, Arpitaa ji",
  "text3": "So I thought about it for a long time...",
  "text4": "I realized, I wanted to do something really",
  "text4Adjective": "magical",
  "text5Entry": "Because, my dear friend,",
  "text5Content": "You are truly special to me",
  "smiley": "❤️",
  "bigTextPart1": "L",
  "bigTextPart2": "OVE",
  "wishHeading": "Happy Birthday Arpitaa ji!",
  "outroText": "Hope you loved this surprise, Arpitaa ji! Always a friend forever! 💖",
  "replayText": "Replay Our Magic ✨",
  "outroSmiley": "💖",
  "music": "bgMusic.mp3",
  "fonts": [
    {
      "name": "'Outfit', sans-serif",
      "path": "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;800&display=swap"
    }
  ]
};

const renderData = (data) => {
  const dataArr = Object.keys(data);
  dataArr.map(customData => {
    if (data[customData] !== "") {
      if (customData === "imagePath") {
        const el = document.querySelector(`[data-node-name*="${customData}"]`);
        if (el) el.setAttribute("src", data[customData]);
        const startAvatar = document.querySelector('.start-avatar');
        if (startAvatar) startAvatar.setAttribute("src", data[customData]);
      } else if (customData === "fonts") {
        data[customData].forEach(font => {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = font.path;
          document.head.appendChild(link);
          document.body.style.fontFamily = font.name;
        });
      } else if (customData === "music") {
        audioUrl = data[customData];
        audio = new Audio(audioUrl);
        audio.preload = "auto";
        audio.loop = true;
      } else {
        const el = document.querySelector(`[data-node-name*="${customData}"]`);
        if (el) el.innerText = data[customData];
      }
    }
  });
};

const fetchData = () => {
  fetch("customize.json")
    .then(data => data.json())
    .then(data => renderData(data))
    .catch(err => {
      console.warn("Using fallback customized data:", err);
      renderData(defaultData);
    });
};

// ============ WEB AUDIO API (Beat sync & SFX) ============
function initAudioEngine() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    
    // Connect audio element if we want beat sync
    if (audio) {
      const source = audioCtx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
    }
    dataArray = new Uint8Array(analyser.frequencyBinCount);
    requestAnimationFrame(updateAudioGlow);
  }
}

function updateAudioGlow() {
  if (isPlaying && analyser) {
    analyser.getByteFrequencyData(dataArray);
    let sum = 0;
    for(let i=0; i<dataArray.length; i++) {
      sum += dataArray[i];
    }
    const avg = sum / dataArray.length;
    beatGlowValue = Math.min(avg / 100, 1.5);
    document.documentElement.style.setProperty('--beat-glow', beatGlowValue);
  } else {
    document.documentElement.style.setProperty('--beat-glow', 0);
  }
  requestAnimationFrame(updateAudioGlow);
}

function playPaperFold() {
  playOscillator(300, 'square', 0.1, -10);
}

function playJingle() {
  playOscillator(800, 'sine', 0.3, -6);
  setTimeout(() => playOscillator(1000, 'sine', 0.3, -6), 100);
}

function playBlowSound() {
  // Simple noise simulation for blowing candles
  if(!audioCtx) return;
  const bufferSize = audioCtx.sampleRate * 0.4;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }
  const whiteNoise = audioCtx.createBufferSource();
  whiteNoise.buffer = buffer;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
  whiteNoise.connect(gain);
  gain.connect(audioCtx.destination);
  whiteNoise.start();
}

function playOscillator(freq, type, duration, volumeDb) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  
  // Convert dB to linear gain: 10^(dB/20)
  const vol = Math.pow(10, volumeDb/20);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// ============ CONFETTI & HEART RAIN ============
function fireConfettiPuff(originX, originY) {
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { x: originX || 0.5, y: originY || 0.5 },
    colors: ['#ff007f', '#00f3ff', '#bf00ff', '#ffe600', '#00ff88'],
    gravity: 1.2,
    scalar: 0.8
  });
}

function fireGlitterExplosion() {
  const duration = 2000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#b76e79', '#e6e6fa'] // Rose gold and lavender
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#b76e79', '#e6e6fa']
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
}

const heartRainEl = document.getElementById('heartRain');
const heartEmojis = ['💖', '💕', '💗', '💝', '🌸', '✨'];
function spawnHeartRain(count, duration) {
  if (!heartRainEl) return;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
      heart.style.left = Math.random() * 100 + '%';
      heart.style.fontSize = (Math.random() * 1.2 + 0.8) + 'rem';
      heart.style.animationDuration = (Math.random() * 3 + 3) + 's';
      heartRainEl.appendChild(heart);
      setTimeout(() => heart.remove(), 7000);
    }, i * (duration / count));
  }
}

// ============ THREE.JS WEBGL SETUP (Background Orbs & Cake) ============
let scene, camera, renderer, orbs = [];
function initWebGL() {
  const canvas = document.getElementById('webglCanvas');
  if(!canvas) return;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  
  // Floating Orbs
  const geom = new THREE.SphereGeometry(1, 32, 32);
  const colors = [0xff007f, 0x00f3ff, 0xbf00ff];
  for(let i=0; i<8; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: colors[i%colors.length],
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending
    });
    const orb = new THREE.Mesh(geom, mat);
    orb.position.set((Math.random()-0.5)*20, (Math.random()-0.5)*20, (Math.random()-1)*15);
    orb.userData = { 
      vy: Math.random()*0.02 + 0.01, 
      vx: Math.random()*0.01 - 0.005 
    };
    scene.add(orb);
    orbs.push(orb);
  }
  camera.position.z = 10;
  
  // Pointer parallax
  window.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    gsap.to(camera.position, { x: nx, y: ny, duration: 1, ease: "power2.out" });
  });

  requestAnimationFrame(animateWebGL);
}

function animateWebGL() {
  requestAnimationFrame(animateWebGL);
  orbs.forEach(orb => {
    orb.position.y += orb.userData.vy;
    orb.position.x += orb.userData.vx;
    if(orb.position.y > 10) orb.position.y = -10;
  });
  renderer.render(scene, camera);
}

// ============ GSAP 3 ANIMATION TIMELINE ============
const animationTimeline = () => {
  gsap.registerPlugin(TextPlugin);
  const tl = gsap.timeline({ defaults: { ease: "power2.out" }});
  const customEase = "CustomEase.create('custom', 'M0,0,C0.2,0.9,0.2,1,1,1')"; // Simulated bezier

  
  tl.to(".container", { autoAlpha: 1, duration: 0.5 })
    .fromTo(".one", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8 }, "+=0.2")
    .fromTo(".two", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8 }, "-=0.4")
    .to(".one, .two", { autoAlpha: 0, y: -30, duration: 0.6 }, "+=1.5")
    
    .fromTo(".three", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8 })
    .to(".three", { autoAlpha: 0, y: -30, duration: 0.6 }, "+=1.5")
    
    // Chatbox with spring physics (backOut)
    .fromTo(".four", { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8, ease: "back.out(1.7)" })
    .fromTo(".hbd-chatbox", { text: "" }, { text: document.querySelector('.hbd-chatbox').innerHTML, duration: 3, ease: "none", onStart: playPaperFold })
    .to(".fake-btn", { backgroundColor: "#10b981", duration: 0.3, onComplete: () => {
        // Send button microinteraction
        confetti({ particleCount: 20, spread: 30, origin: { y: 0.6 }});
    }}, "+=0.5")
    .to(".four", { scale: 0.8, autoAlpha: 0, y: -100, duration: 0.6 }, "+=1")
    
    // Idea sequence (3D flip rotation)
    .to(".five", { autoAlpha: 1, duration: 0.1 }) // Unhide the parent container
    .fromTo(".idea-1", { autoAlpha: 0, rotationX: 90 }, { autoAlpha: 1, rotationX: 0, duration: 0.8 })
    .to(".idea-1", { autoAlpha: 0, y: -20, duration: 0.5 }, "+=1")
    .fromTo(".idea-2", { autoAlpha: 0, rotationX: 90 }, { autoAlpha: 1, rotationX: 0, duration: 0.8 })
    .to(".idea-2", { autoAlpha: 0, y: -20, duration: 0.5 }, "+=1")
    .fromTo(".idea-3", { autoAlpha: 0, rotationX: 90 }, { autoAlpha: 1, rotationX: 0, duration: 0.8 })
    .to(".idea-3 strong", { scale: 1.2, backgroundColor: "#ff007f", color: "#fff", duration: 0.4 })
    .to(".idea-3", { autoAlpha: 0, y: -20, duration: 0.5 }, "+=1")
    
    // BFF Reveal (Glitter explosion)
    .fromTo(".idea-4", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 })
    .to(".idea-4", { autoAlpha: 0, duration: 0.5 }, "+=1")
    .fromTo(".idea-5", { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.8 })
    .to(".idea-5 .smiley", { rotation: 90, duration: 0.5 })
    .to(".idea-5", { autoAlpha: 0, scale: 0.5, duration: 0.5 }, "+=1")
    .add(fireGlitterExplosion)
    .fromTo(".idea-6 span", { scale: 3, autoAlpha: 0, rotation: 15 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 1, stagger: 0.2, ease: "elastic.out(1, 0.3)" })
    .to(".idea-6", { autoAlpha: 0, scale: 0.5, duration: 0.5 }, "+=1")
    
    // Balloons and Profile
    .to(".six", { autoAlpha: 1, duration: 0.5 })
    .to(".seven", { autoAlpha: 1, duration: 0.1 }, "-=0.5")
    .fromTo(".baloons img", { y: window.innerHeight }, { y: -window.innerHeight, duration: 5, stagger: 0.1, ease: "none" }, "-=0.5")
    .fromTo(".dp-wrapper", { scale: 0, rotationZ: -45 }, { scale: 1, rotationZ: 0, duration: 1, ease: "back.out(1.7)", onComplete: () => {
       playJingle();
       fireConfettiPuff(0.5, 0.4);
    }}, "-=4.5")
    .fromTo(".wish-hbd span", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: "back.out(1.5)" }, "-=3.5")
    .fromTo(".wish h5", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6 }, "-=3")
    
    // Transition to Cake Stage
    .to(".six", { autoAlpha: 0, y: -50, duration: 0.8 }, "+=3")
    .to("#cakeStage", { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" })
    .add(() => {
      spawnHeartRain(20, 2500);
      confetti({ particleCount: 100, spread: 70 });
    });

  tl.timeScale(1.8);
};

// ============ CINEMATIC START BUTTON ============
const startBtn = document.getElementById('startButton');
if (startBtn) {
  startBtn.addEventListener('click', (e) => {
    // Confetti puff on click
    fireConfettiPuff(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
    
    const startSign = document.getElementById("startSign");
    gsap.to(startSign, { autoAlpha: 0, scale: 1.1, duration: 0.8, ease: "power2.inOut", onComplete: () => {
      startSign.style.display = "none";
      animationTimeline();
    }});

    // Setup audio
    initAudioEngine();
    if (audio) {
      audio.volume = 0; // Fade in
      audio.play().then(() => {
        isPlaying = true;
        gsap.to(audio, { volume: 1, duration: 0.6 });
        const musicPill = document.getElementById('musicPill');
        if (musicPill) musicPill.classList.add('playing');
        const musicToggle = document.getElementById('musicToggle');
        if (musicToggle) musicToggle.innerText = '⏸';
      }).catch(err => console.log("Audio play error:", err));
    }
  });
}

// ============ MUSIC PILL TOGGLE ============
const musicToggle = document.getElementById('musicToggle');
if (musicToggle) {
  musicToggle.addEventListener('click', () => {
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      isPlaying = false;
      musicToggle.innerText = '▶';
      document.getElementById('musicPill').classList.remove('playing');
    } else {
      audio.play();
      isPlaying = true;
      musicToggle.innerText = '⏸';
      document.getElementById('musicPill').classList.add('playing');
    }
  });
}

// ============ CAKE CUTTING LOGIC ============
let candlesBlownCount = 0;
const totalCandles = 5;

function blowCandle(candleEl) {
  if (!candleEl || candleEl.classList.contains('blown')) return;
  candleEl.classList.add('blown');
  candlesBlownCount++;
  playBlowSound();
  
  if (candlesBlownCount >= totalCandles) {
    document.getElementById('btnBlowCandles').disabled = true;
    document.getElementById('btnCutCake').disabled = false;
    document.getElementById('cakeInstruction').innerText = "Yay! All candles blown out! Now click 'Cut the Birthday Cake'! 🔪✨";
    fireConfettiPuff();
  }
}

document.querySelectorAll('.candle').forEach(c => c.addEventListener('click', () => blowCandle(c)));
document.getElementById('btnBlowCandles')?.addEventListener('click', () => {
  document.querySelectorAll('.candle').forEach((c, i) => setTimeout(() => blowCandle(c), i * 150));
});

let outroTimeout = null;

const transitionToOutro = () => {
  if (outroTimeout) clearTimeout(outroTimeout);
  gsap.to("#cakeStage", { autoAlpha: 0, duration: 0.6 });
  gsap.fromTo(".nine", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 });
};

document.getElementById('servedSliceCard')?.addEventListener('click', transitionToOutro);

document.getElementById('btnCutCake')?.addEventListener('click', () => {
  playOscillator(900, 'sine', 0.3, -6); // Slice SFX
  document.getElementById('btnCutCake').disabled = true;
  document.getElementById('cakeKnife').classList.add('slicing');
  
  setTimeout(() => {
    document.getElementById('servedSliceCard').classList.add('show');
    document.getElementById('cakeInstruction').innerText = "Happy Birthday! 🎂 Hope your day is sweet & amazing! 🎉";
    confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 }});
    spawnHeartRain(30, 2500);
    
    // Fast Outro transition after cake (2.2 seconds wait, or click card to skip instantly)
    outroTimeout = setTimeout(transitionToOutro, 2200);
  }, 800);
});

// Launch Continuous Fireworks
function launchFireworks() {
  const duration = 3.5 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 35, spread: 360, ticks: 70, zIndex: 300 };

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();
    if (timeLeft <= 0) return clearInterval(interval);
    
    const particleCount = 60 * (timeLeft / duration);
    confetti({ ...defaults, particleCount, origin: { x: Math.random() * 0.4 + 0.1, y: Math.random() * 0.5 } });
    confetti({ ...defaults, particleCount, origin: { x: Math.random() * 0.4 + 0.5, y: Math.random() * 0.5 } });
  }, 220);
}

// Party Bomb Blast Animation
function partyBombBlast() {
  playJingle();
  
  // Left cannon burst
  confetti({
    particleCount: 80,
    angle: 60,
    spread: 70,
    origin: { x: 0, y: 0.75 },
    zIndex: 250
  });
  // Right cannon burst
  confetti({
    particleCount: 80,
    angle: 120,
    spread: 70,
    origin: { x: 1, y: 0.75 },
    zIndex: 250
  });
  // Center party bomb explosion
  confetti({
    particleCount: 160,
    spread: 110,
    origin: { y: 0.5 },
    colors: ['#ff007f', '#00f3ff', '#ffe600', '#bf00ff', '#00ff88'],
    zIndex: 250
  });
  
  spawnHeartRain(30, 2500);
}

// ============ INTERACTIVE GIFT CARDS ============
document.getElementById('cardCake')?.addEventListener('click', () => {
  const cakeStage = document.getElementById('cakeStage');
  const nine = document.querySelector('.nine');
  if (cakeStage) {
    // Reset the cake stage so they can cut it again
    candlesBlownCount = 0;
    document.querySelectorAll('.candle').forEach(c => c.classList.remove('blown'));
    document.getElementById('btnCutCake').disabled = true;
    document.getElementById('btnBlowCandles').disabled = false;
    document.getElementById('cakeKnife').classList.remove('slicing');
    document.getElementById('servedSliceCard').classList.remove('show');
    document.getElementById('cakeInstruction').innerText = "Click candles or tap 'Blow Candles'! 🌬️";
    
    gsap.to(nine, { autoAlpha: 0, duration: 0.4 });
    gsap.to(cakeStage, { autoAlpha: 1, duration: 0.4 });
    partyBombBlast();
  }
});

document.getElementById('card1')?.addEventListener('click', function() {
  this.innerHTML = '<span class="card-emoji">💖</span><span class="card-text">Warmest Hug Sent to Arpitaa ji! 🤗</span>';
  this.style.borderColor = '#ff007f';
  partyBombBlast();
});

document.getElementById('card2')?.addEventListener('click', function() {
  this.innerHTML = '<span class="card-emoji">✨</span><span class="card-text">May your year be filled with pure joy & magic! 🌸</span>';
  this.style.borderColor = '#00f3ff';
  partyBombBlast();
});

document.getElementById('card3')?.addEventListener('click', function() {
  this.innerHTML = '<span class="card-emoji">🎆</span><span class="card-text">Happy Birthday Arpitaa ji! 🎉</span>';
  this.style.borderColor = '#ffe600';
  partyBombBlast();
  launchFireworks();
});

// Full state reset function for Replay
const resetAllElements = () => {
  candlesBlownCount = 0;
  document.querySelectorAll('.candle').forEach(c => c.classList.remove('blown'));
  document.getElementById('btnCutCake').disabled = true;
  document.getElementById('btnBlowCandles').disabled = false;
  document.getElementById('cakeKnife').classList.remove('slicing');
  document.getElementById('servedSliceCard').classList.remove('show');
  document.getElementById('cakeInstruction').innerText = "Click candles or tap 'Blow Candles'! 🌬️";

  // Reset GSAP positions & visibilities across all scenes
  gsap.set(".container > div", { autoAlpha: 0, scale: 1, x: 0, y: 0, rotation: 0, rotationX: 0, rotationZ: 0 });
  gsap.set(".idea-1, .idea-2, .idea-3, .idea-4, .idea-5, .idea-6", { autoAlpha: 0, rotationX: 0, scale: 1, y: 0 });
  gsap.set(".four", { scale: 1, y: 0, autoAlpha: 0 });
  gsap.set(".six", { autoAlpha: 0, y: 0 });
  gsap.set("#cakeStage", { autoAlpha: 0, y: 0 });
  gsap.set(".dp-wrapper", { scale: 1, rotationZ: 0 });
  gsap.set(".hbd-chatbox", { text: document.querySelector('.hbd-chatbox').innerHTML });
};

document.getElementById('replay')?.addEventListener('click', () => {
  gsap.to(".nine", { autoAlpha: 0, duration: 0.4, onComplete: () => {
    resetAllElements();
    animationTimeline();
  }});
});

// Init calls
// Fix overlay issue: ensure all scenes are hidden initially before animating
resetAllElements();

fetchData();
initWebGL();