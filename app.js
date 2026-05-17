// ===== PAGE ROUTER =====
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.querySelectorAll('.bn-item').forEach(b => b.classList.remove('active'));

  const page = document.getElementById('page-' + id);
  if (page) { page.classList.add('active'); window.scrollTo(0, 0); }

  document.querySelectorAll('[data-page="' + id + '"]').forEach(el => el.classList.add('active'));

  if (id === 'home') triggerCounters();
  if (id === 'schedule') { renderCalendar(); renderTimeSlots(); renderMySessions(); renderAllSessionsTable(); }
}
window.showPage = showPage;

// ===== NAVBAR SCROLL =====
window.addEventListener('scroll', () => {
  document.querySelector('.navbar')?.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger?.addEventListener('click', () => mobileMenu?.classList.toggle('open'));

function closeMobileMenu() { mobileMenu?.classList.remove('open'); }
window.closeMobileMenu = closeMobileMenu;

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (mobileMenu?.classList.contains('open') && !hamburger?.contains(e.target) && !mobileMenu?.contains(e.target)) {
    closeMobileMenu();
  }
});

// ===== COUNTER ANIMATION =====
let countersRan = false;
function triggerCounters() {
  if (countersRan) return;
  countersRan = true;
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || '';
    let current = 0;
    const step = target / 70;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current) + suffix;
    }, 20);
  });
}

const statsObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) triggerCounters(); });
}, { threshold: 0.3 });
const statsEl = document.querySelector('.hero-stats');
if (statsEl) statsObs.observe(statsEl);

// ===== TRANSFORMATION CAROUSEL =====
let transformIdx = 0;
const tSlides = document.querySelectorAll('.t-slide');
const dots = document.querySelectorAll('.dot');

function goToSlide(idx) {
  tSlides.forEach(s => s.classList.remove('active'));
  dots.forEach(d => d.classList.remove('active'));
  transformIdx = (idx + tSlides.length) % tSlides.length;
  tSlides[transformIdx]?.classList.add('active');
  dots[transformIdx]?.classList.add('active');
}

let carouselInterval = setInterval(() => goToSlide(transformIdx + 1), 5000);

window.goToSlide = function(idx) {
  clearInterval(carouselInterval);
  goToSlide(idx);
  carouselInterval = setInterval(() => goToSlide(transformIdx + 1), 5000);
};

// ===== AUTH STATE =====
let currentUser = JSON.parse(localStorage.getItem('hf_user') || 'null');

// ===== LOGIN MODAL =====
function openLoginModal() {
  document.getElementById('loginModal').classList.add('active');
}
window.openLoginModal = openLoginModal;

function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('active');
}
window.closeLoginModal = closeLoginModal;

document.getElementById('loginModal')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeLoginModal();
});

function switchLoginTab(type) {
  document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.lt-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + type)?.classList.add('active');
  const btns = document.querySelectorAll('.lt-btn');
  const map = { client: 0, trainer: 1, supervisor: 2 };
  btns[map[type]]?.classList.add('active');
}
window.switchLoginTab = switchLoginTab;

function loginAsClient() {
  const name = document.getElementById('cl-name')?.value?.trim();
  const email = document.getElementById('cl-email')?.value?.trim();
  if (!name) { showToast('Please enter your name'); return; }
  if (!email || !email.includes('@')) { showToast('Please enter a valid email'); return; }
  currentUser = { name, email, role: 'client', id: btoa(email) };
  localStorage.setItem('hf_user', JSON.stringify(currentUser));
  closeLoginModal();
  updateAuthUI();
  showToast('Welcome, ' + name + '!');
}
window.loginAsClient = loginAsClient;

function loginAsTrainer() {
  const name = document.getElementById('tr-name')?.value?.trim();
  const pass = document.getElementById('tr-pass')?.value;
  if (!name) { showToast('Please select your trainer profile'); return; }
  if (pass !== 'trainer2026') { showToast('Incorrect trainer password'); return; }
  currentUser = { name, email: name.toLowerCase().replace(/\s/g, '') + '@haachikofitness.com', role: 'trainer', trainerName: name, id: btoa(name) };
  localStorage.setItem('hf_user', JSON.stringify(currentUser));
  closeLoginModal();
  updateAuthUI();
  showToast('Welcome, ' + name);
}
window.loginAsTrainer = loginAsTrainer;

function loginAsSupervisor() {
  const pass = document.getElementById('sup-pass')?.value;
  if (pass !== 'hfsupervisor2026') { showToast('Incorrect supervisor password'); return; }
  currentUser = { name: 'Supervisor', email: 'supervisor@haachikofitness.com', role: 'supervisor', id: 'supervisor' };
  localStorage.setItem('hf_user', JSON.stringify(currentUser));
  closeLoginModal();
  updateAuthUI();
  showPage('schedule');
  showToast('Supervisor access granted — all sessions visible');
}
window.loginAsSupervisor = loginAsSupervisor;

function handleLogout() {
  currentUser = null;
  localStorage.removeItem('hf_user');
  updateAuthUI();
  showToast('Signed out successfully');
}
window.handleLogout = handleLogout;

function updateAuthUI() {
  const loginBtn = document.getElementById('googleLoginBtn');
  const userMenu = document.getElementById('userMenu');
  const userName = document.getElementById('userName');
  const roleBadge = document.getElementById('userRoleBadge');
  const scheduleAuth = document.getElementById('scheduleAuthNotice');
  const schedulePanel = document.getElementById('schedulePanel');
  const supervisorBanner = document.getElementById('supervisorBanner');
  const allSessionsView = document.getElementById('allSessionsView');

  if (currentUser) {
    if (loginBtn) loginBtn.style.display = 'none';
    if (userMenu) userMenu.style.display = 'flex';
    if (userName) userName.textContent = currentUser.name;
    if (roleBadge) {
      const labels = { client: 'Client', trainer: 'Trainer', supervisor: 'Supervisor' };
      roleBadge.textContent = labels[currentUser.role] || '';
    }
    if (scheduleAuth) scheduleAuth.style.display = 'none';
    if (schedulePanel) schedulePanel.style.display = 'block';

    if (currentUser.role === 'supervisor') {
      if (supervisorBanner) supervisorBanner.style.display = 'flex';
      if (allSessionsView) allSessionsView.style.display = 'block';
    } else {
      if (supervisorBanner) supervisorBanner.style.display = 'none';
      if (allSessionsView) allSessionsView.style.display = 'none';
    }

    if (currentUser.role === 'trainer') {
      const sel = document.getElementById('trainerSelect');
      if (sel) {
        for (const opt of sel.options) {
          if (opt.text === currentUser.trainerName) { sel.value = opt.value; break; }
        }
        sel.disabled = true;
      }
    }
  } else {
    if (loginBtn) loginBtn.style.display = 'flex';
    if (userMenu) userMenu.style.display = 'none';
    if (scheduleAuth) scheduleAuth.style.display = 'flex';
    if (schedulePanel) schedulePanel.style.display = 'none';
    const sel = document.getElementById('trainerSelect');
    if (sel) sel.disabled = false;
  }
}
updateAuthUI();

// ===== PROGRAM DATA =====
const PROGRAMS = {
  'weight-training': {
    icon: '<i class="fa-solid fa-dumbbell"></i>',
    title: 'Weight Training',
    about: 'A structured resistance training program focused on building strength and muscle mass. Sessions are fully personalised to your current level, whether you\'re a beginner picking up a barbell for the first time or an experienced lifter looking to break plateaus.',
    for: 'Anyone looking to build muscle, increase functional strength, or improve body composition. Suitable for all ages and experience levels.',
    duration: '45–60 min/session',
    equipment: 'Dumbbells, barbells, resistance bands (or bodyweight for beginners)'
  },
  'weight-lifting': {
    icon: '<i class="fa-solid fa-weight-hanging"></i>',
    title: 'Weight Lifting',
    about: 'Olympic-style weightlifting training covering the snatch, clean & jerk, and all supporting accessory movements. Emphasis on technique, power development, and athletic performance.',
    for: 'Athletes and fitness enthusiasts who want to develop explosive power, improve coordination, and compete in weightlifting or CrossFit.',
    duration: '60–75 min/session',
    equipment: 'Olympic barbell, bumper plates (can adapt to dumbbells for online)'
  },
  'weight-loss': {
    icon: '<i class="fa-solid fa-fire"></i>',
    title: 'Weight Loss',
    about: 'A sustainable, science-backed approach to fat loss combining targeted workouts with personalised nutrition. No crash diets, no extreme caloric restriction — just a sensible deficit, strategic training, and real results that last.',
    for: 'Anyone who wants to lose fat sustainably, improve energy levels, and reshape their body without sacrificing muscle or mental health.',
    duration: '30–45 min/session',
    equipment: 'Bodyweight only / yoga mat (no gym required)'
  },
  'weight-gain': {
    icon: '<i class="fa-solid fa-arrow-up-right-dots"></i>',
    title: 'Weight Gain',
    about: 'A lean bulk program designed to help you add quality muscle mass without excessive fat gain. Combines progressive overload training with a carefully calibrated caloric surplus and high-protein nutrition plan.',
    for: 'Individuals who are underweight, hard gainers, or anyone looking to build a bigger, stronger physique.',
    duration: '50–65 min/session',
    equipment: 'Dumbbells / resistance bands minimum; full gym optional'
  },
  'muscle-toning': {
    icon: '<i class="fa-solid fa-bullseye"></i>',
    title: 'Muscle Toning',
    about: 'A sculpting-focused program using higher-rep, moderate-load training to define and shape specific muscle groups. Combines resistance work with targeted finisher circuits for a lean, athletic look.',
    for: 'Those who want to look more defined and athletic without dramatically changing body weight. Popular with women and men seeking a lean, toned physique.',
    duration: '40–50 min/session',
    equipment: 'Resistance bands, light dumbbells, or bodyweight'
  },
  'functional': {
    icon: '<i class="fa-solid fa-bolt"></i>',
    title: 'Functional Training',
    about: 'Training that mimics and improves real-world movement patterns — pushing, pulling, hinging, squatting, rotating. Develops strength that translates directly to everyday life, sports, and injury prevention.',
    for: 'People who want to move better, prevent injury, improve sports performance, or simply get stronger in ways that matter beyond the gym.',
    duration: '40–55 min/session',
    equipment: 'Bodyweight, resistance bands, or light weights'
  },
  'core': {
    icon: '<i class="fa-solid fa-shield-halved"></i>',
    title: 'Core Strengthening',
    about: 'A deep-dive program targeting the entire core — not just abs, but the stabilising muscles of the spine, hips, and pelvis. Builds the foundation for every other movement in fitness and daily life.',
    for: 'Those with lower back pain, poor posture, or anyone who wants a stronger, more stable foundation for other training.',
    duration: '30–40 min/session',
    equipment: 'Yoga mat (no additional equipment needed)'
  },
  'form': {
    icon: '<i class="fa-solid fa-check-double"></i>',
    title: 'Form Correction',
    about: 'A technique-first program for clients who want to unlearn bad movement habits and build safe, efficient exercise form. Our trainers analyse your movement via live video and guide you rep-by-rep to perfect execution.',
    for: 'Anyone who has trained with poor form, experienced injuries from incorrect technique, or is starting out and wants to build right from day one.',
    duration: '30–45 min/session',
    equipment: 'Whatever you currently use — we correct around your setup'
  },
  'cardio': {
    icon: '<i class="fa-solid fa-heart-pulse"></i>',
    title: 'Cardio Fitness',
    about: 'A heart-health and endurance program combining LISS, HIIT, and circuit-based cardio tailored to your fitness level. Improves VO2 max, stamina, and cardiovascular health while burning calories efficiently.',
    for: 'Those wanting to improve cardiovascular health, build stamina, complement a strength program, or simply stay active and energetic.',
    duration: '25–45 min/session',
    equipment: 'No equipment needed — or a skipping rope for variety'
  },
  'yoga': {
    icon: '<i class="fa-solid fa-spa"></i>',
    title: 'Yoga',
    about: 'Live 1-on-1 yoga sessions personalised to your goals — whether flexibility, recovery, stress relief, or mindfulness. Our yoga instructors combine traditional asana with modern movement science.',
    for: 'Beginners and experienced practitioners alike. Especially great for those who want to complement a strength program with flexibility and recovery work.',
    duration: '45–60 min/session',
    equipment: 'Yoga mat (blocks and straps optional)'
  },
  'zumba': {
    icon: '<i class="fa-solid fa-music"></i>',
    title: 'Zumba',
    about: 'High-energy dance fitness sessions led by certified Zumba instructors. Combines Latin and global rhythms with easy-to-follow dance moves for a workout that never feels like work.',
    for: 'Anyone who finds traditional cardio boring. Perfect for those who love music, dancing, and want to burn calories while having fun.',
    duration: '45–60 min/session',
    equipment: 'Clear floor space, comfortable shoes'
  },
  'revision': {
    icon: '<i class="fa-solid fa-rotate"></i>',
    title: 'Revision Training',
    about: 'Designed for those who have hit a plateau or feel their progress has stalled. We completely analyse your current program, identify what\'s not working, and rebuild your training from the ground up with a fresh approach.',
    for: 'Experienced trainees who have stopped seeing results, former athletes returning after a break, or anyone whose program has become stale.',
    duration: '45–60 min/session',
    equipment: 'Tailored to what you already have'
  },
  'competition': {
    icon: '<i class="fa-solid fa-trophy"></i>',
    title: 'Competition Training',
    about: 'Peak-performance prep for bodybuilding, powerlifting, CrossFit, or physique competitions. Includes periodised training blocks, competition-day nutrition strategy, posing coaching, and full peaking protocols.',
    for: 'Athletes preparing for their first or next competition who need expert guidance on every detail — from training to stage presentation.',
    duration: '60–90 min/session',
    equipment: 'Full gym access recommended'
  },
  'physio': {
    icon: '<i class="fa-solid fa-hand-holding-medical"></i>',
    title: 'Physiotherapy',
    about: 'Online physiotherapy and rehab sessions led by qualified physiotherapists. Covers injury assessment, personalised rehabilitation programs, pain management, and return-to-activity protocols.',
    for: 'Those recovering from injury, managing chronic pain, post-surgery rehabilitation, or athletes wanting to prevent future injuries.',
    duration: '45–60 min/session',
    equipment: 'Minimal — guided by your physio based on your condition'
  },
  'mindset': {
    icon: '<i class="fa-solid fa-brain"></i>',
    title: 'Clear The Mind',
    about: 'One-on-one psychology sessions with our in-house psychologist, focused on the mental side of fitness — motivation, body image, overcoming emotional eating, building discipline, and developing a healthy relationship with exercise.',
    for: 'Anyone struggling with consistency, motivation, or the psychological barriers to achieving their fitness goals. Also for high-performance athletes working on mental resilience.',
    duration: '50–60 min/session',
    equipment: 'None — just you and an open mind'
  }
};

function openProgram(key) {
  const p = PROGRAMS[key];
  if (!p) return;
  document.getElementById('pmIcon').innerHTML = p.icon;
  document.getElementById('pmTitle').textContent = p.title;
  document.getElementById('pmAbout').textContent = p.about;
  document.getElementById('pmFor').textContent = p.for;
  document.getElementById('pmDuration').textContent = p.duration;
  document.getElementById('pmEquipment').textContent = p.equipment;
  document.getElementById('programModal').classList.add('active');
}
window.openProgram = openProgram;

function closeProgram() { document.getElementById('programModal').classList.remove('active'); }
window.closeProgram = closeProgram;

document.getElementById('programModal')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeProgram();
});

// ===== SCHEDULING =====
let currentDate = new Date();
let selectedDate = null;
let selectedTime = null;
let bookedSessions = JSON.parse(localStorage.getItem('hf_bookings') || '[]');

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const TRAINER_NAMES = {
  adib: 'Adib Shaikh',
  manish: 'Manish Parab',
  sanchit: 'Sanchit Bhargava',
  vimal: 'Vimal Kar',
  dev: 'Dev Pandey',
  mayank: 'Mayank Sharma',
  jasleen: 'Jasleen Kaur',
  bhavika: 'Bhavika Rathod',
  rupesh: 'Rupesh Nehra',
  sameer: 'Sameer Sayyed'
};

function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const el = document.getElementById('calMonth');
  if (el) el.textContent = `${MONTH_NAMES[month]} ${year}`;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const grid = document.getElementById('calDays');
  if (!grid) return;
  grid.innerHTML = '';
  for (let i = 0; i < firstDay; i++) {
    const d = document.createElement('div');
    d.className = 'cal-day empty';
    grid.appendChild(d);
  }
  const today = new Date();
  const trainerFilter = currentUser?.role === 'trainer' ? currentUser.trainerName : null;
  for (let day = 1; day <= daysInMonth; day++) {
    const d = document.createElement('div');
    d.className = 'cal-day';
    d.textContent = day;
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const isPast = new Date(year, month, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (isPast) {
      d.classList.add('past');
    } else {
      const myId = currentUser?.role === 'supervisor' ? null : currentUser?.id;
      const sessions = bookedSessions.filter(b =>
        b.date === dateStr &&
        (!myId || b.userId === myId) &&
        (!trainerFilter || b.trainer === trainerFilter)
      );
      if (sessions.length > 0) d.classList.add('booked');
      if (selectedDate === dateStr) d.classList.add('selected');
      d.addEventListener('click', () => {
        selectedDate = dateStr;
        selectedTime = null;
        renderCalendar();
        renderTimeSlots();
        const actions = document.getElementById('scheduleActions');
        if (actions) actions.style.display = 'none';
      });
    }
    grid.appendChild(d);
  }
}

function renderTimeSlots() {
  const container = document.getElementById('timeSlots');
  if (!container) return;
  container.innerHTML = '';
  if (!selectedDate) {
    container.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;font-size:.85rem">Select a date above to see available slots</p>';
    return;
  }
  const times = ['6:00 AM','7:00 AM','8:00 AM','9:00 AM','10:00 AM','11:00 AM','5:00 PM','6:00 PM','7:00 PM','8:00 PM','9:00 PM'];
  const trainerKey = document.getElementById('trainerSelect')?.value || 'adib';
  const trainerName = TRAINER_NAMES[trainerKey];
  const booked = bookedSessions.filter(b => b.date === selectedDate && b.trainer === trainerName).map(b => b.time);
  times.forEach(t => {
    const slot = document.createElement('div');
    slot.className = 'time-slot';
    slot.textContent = t;
    if (booked.includes(t)) {
      slot.classList.add('taken');
    } else {
      if (selectedTime === t) slot.classList.add('selected');
      slot.addEventListener('click', () => {
        if (currentUser?.role === 'supervisor') return;
        selectedTime = t;
        renderTimeSlots();
        const actions = document.getElementById('scheduleActions');
        if (actions) actions.style.display = 'flex';
      });
    }
    container.appendChild(slot);
  });
}

function renderMySessions() {
  const list = document.getElementById('sessionsList');
  if (!list || !currentUser) return;
  const trainerFilter = currentUser.role === 'trainer' ? currentUser.trainerName : null;
  const mySessions = bookedSessions.filter(b =>
    currentUser.role === 'supervisor' ? true :
    trainerFilter ? b.trainer === trainerFilter :
    b.userId === currentUser.id
  );
  if (mySessions.length === 0) {
    list.innerHTML = '<p style="color:var(--text-muted);font-size:.875rem;padding:12px 0">No upcoming sessions booked yet. Pick a date and time above to get started.</p>';
    return;
  }
  list.innerHTML = mySessions.map((s, i) => `
    <div class="session-item">
      <div class="session-info">
        ${currentUser.role !== 'client' ? `<span><i class="fa-solid fa-user-check"></i> ${s.userName || 'Unknown'}</span>` : ''}
        <span><i class="fa-regular fa-calendar"></i> ${s.date}</span>
        <span><i class="fa-regular fa-clock"></i> ${s.time}</span>
        <span><i class="fa-solid fa-person-walking"></i> ${s.trainer || 'Adib Shaikh'}</span>
        <span class="status-${s.status === 'confirmed' ? 'confirmed' : 'pending'}">${s.status === 'confirmed' ? 'Confirmed' : 'Pending'}</span>
      </div>
      <div class="session-actions">
        <button class="vc-btn" style="padding:6px 10px;font-size:.8rem" onclick="openVideoRoom()" title="Join Session"><i class="fa-solid fa-video"></i></button>
        ${currentUser.role !== 'trainer' ? `<button class="session-cancel" onclick="cancelSession(${bookedSessions.indexOf(s)})">Cancel</button>` : ''}
      </div>
    </div>
  `).join('');
}

function renderAllSessionsTable() {
  const tbody = document.getElementById('allSessionsBody');
  if (!tbody || currentUser?.role !== 'supervisor') return;
  if (bookedSessions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px">No sessions booked yet</td></tr>';
    return;
  }
  tbody.innerHTML = bookedSessions.map((s, i) => `
    <tr>
      <td><strong>${s.userName || 'Unknown'}</strong></td>
      <td>${s.trainer || 'Unassigned'}</td>
      <td>${s.date}</td>
      <td>${s.time}</td>
      <td><span class="status-${s.status === 'confirmed' ? 'confirmed' : 'pending'}">${s.status === 'confirmed' ? 'Confirmed' : 'Pending'}</span></td>
      <td><button class="btn-primary btn-sm" onclick="openVideoRoom()" style="font-size:.78rem;padding:6px 12px"><i class="fa-solid fa-video"></i> Join</button></td>
    </tr>
  `).join('');
}

window.cancelSession = function(idx) {
  if (idx < 0 || idx >= bookedSessions.length) return;
  const s = bookedSessions[idx];
  bookedSessions.splice(idx, 1);
  localStorage.setItem('hf_bookings', JSON.stringify(bookedSessions));
  showToast('Session on ' + s.date + ' at ' + s.time + ' cancelled.');
  renderCalendar(); renderTimeSlots(); renderMySessions(); renderAllSessionsTable();
};

document.getElementById('calPrev')?.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});
document.getElementById('calNext')?.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
});

document.getElementById('trainerSelect')?.addEventListener('change', () => {
  renderTimeSlots();
  renderCalendar();
});

document.getElementById('bookSession')?.addEventListener('click', () => {
  if (!selectedDate || !selectedTime) { showToast('Please pick a date and time slot'); return; }
  if (!currentUser || currentUser.role === 'supervisor') return;
  const trainerKey = document.getElementById('trainerSelect')?.value || 'adib';
  bookedSessions.push({
    date: selectedDate,
    time: selectedTime,
    userId: currentUser.id,
    userName: currentUser.name,
    trainer: TRAINER_NAMES[trainerKey] || 'Adib Shaikh',
    status: 'pending'
  });
  localStorage.setItem('hf_bookings', JSON.stringify(bookedSessions));
  showToast('Session booked — ' + selectedDate + ' at ' + selectedTime + ' with ' + (TRAINER_NAMES[trainerKey] || 'Adib Shaikh'));
  selectedTime = null;
  renderCalendar(); renderTimeSlots(); renderMySessions();
  const actions = document.getElementById('scheduleActions');
  if (actions) actions.style.display = 'none';
});

document.getElementById('reschedule')?.addEventListener('click', () => {
  if (!currentUser) return;
  const mySessions = bookedSessions.filter(b => b.userId === currentUser.id);
  if (mySessions.length === 0) { showToast('No sessions to cancel'); return; }
  const last = mySessions[mySessions.length - 1];
  const idx = bookedSessions.indexOf(last);
  if (idx > -1) bookedSessions.splice(idx, 1);
  localStorage.setItem('hf_bookings', JSON.stringify(bookedSessions));
  showToast('Last session cancelled. Pick a new date and time.');
  selectedDate = null; selectedTime = null;
  renderCalendar(); renderTimeSlots(); renderMySessions();
});

// ===== VIDEO ROOM =====
let localStream = null;
let micEnabled = true;
let camEnabled = true;

function openVideoRoom() {
  if (!currentUser) { openLoginModal(); return; }
  document.getElementById('videoRoomModal').classList.add('active');
  navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    .then(stream => {
      localStream = stream;
      const video = document.getElementById('localVideo');
      if (video) video.srcObject = stream;
      const label = document.getElementById('localLabel');
      if (label) label.textContent = currentUser.name;
    })
    .catch(() => showToast('Camera or microphone access was denied. Check your browser settings.'));
}
window.openVideoRoom = openVideoRoom;

function closeVideoRoom() {
  document.getElementById('videoRoomModal').classList.remove('active');
  if (localStream) { localStream.getTracks().forEach(t => t.stop()); localStream = null; }
  micEnabled = true; camEnabled = true;
  const mic = document.getElementById('toggleMic');
  const cam = document.getElementById('toggleCam');
  if (mic) { mic.classList.remove('muted'); mic.innerHTML = '<i class="fa-solid fa-microphone"></i>'; }
  if (cam) { cam.classList.remove('muted'); cam.innerHTML = '<i class="fa-solid fa-video"></i>'; }
}
window.closeVideoRoom = closeVideoRoom;

function toggleMic() {
  if (!localStream) return;
  micEnabled = !micEnabled;
  localStream.getAudioTracks().forEach(t => t.enabled = micEnabled);
  const btn = document.getElementById('toggleMic');
  if (!btn) return;
  btn.classList.toggle('muted', !micEnabled);
  btn.innerHTML = micEnabled ? '<i class="fa-solid fa-microphone"></i>' : '<i class="fa-solid fa-microphone-slash"></i>';
}
window.toggleMic = toggleMic;

function toggleCam() {
  if (!localStream) return;
  camEnabled = !camEnabled;
  localStream.getVideoTracks().forEach(t => t.enabled = camEnabled);
  const btn = document.getElementById('toggleCam');
  if (!btn) return;
  btn.classList.toggle('muted', !camEnabled);
  btn.innerHTML = camEnabled ? '<i class="fa-solid fa-video"></i>' : '<i class="fa-solid fa-video-slash"></i>';
}
window.toggleCam = toggleCam;

// ===== CHATBOT =====
function toggleChatbot() {
  document.getElementById('chatbotPanel').classList.toggle('open');
}
window.toggleChatbot = toggleChatbot;

const chatAnswers = {
  programs: 'We offer 15+ specialised programs:\n\nWeight Training, Weight Lifting, Weight Loss, Weight Gain, Muscle Toning, Functional Training, Core Strengthening, Form Correction, Cardio Fitness, Yoga, Zumba, Revision Training, Competition Training, Physiotherapy, and Clear The Mind (Psychology).\n\nEvery program is personalised to your specific goals.',
  pricing: 'Our plans start from:\n\nStarter — ₹4,999/month\n3 sessions/week, custom workout, basic nutrition\n\nTransformation — ₹7,999/month\n5 sessions/week, full diet plan, 24/7 support\n\nElite — ₹12,999/month\nDaily 1-on-1, advanced programming, competition prep',
  online: 'Online sessions are conducted live via video call. Your trainer joins at your scheduled time. You can train from anywhere in the world with minimal or no equipment.\n\nWe use our in-built session room or Zoom. You\'ll also get 24/7 WhatsApp group support.',
  equipment: 'Most of our online programs require minimal or no equipment at all. A yoga mat and a good internet connection is enough to start. As you progress, we may recommend resistance bands or light dumbbells — but it\'s never mandatory.',
  booking: 'To book a session:\n1. Sign in using the Sign In button (top right)\n2. Go to the Schedule section (via Contact → Book a Session)\n3. Select your trainer\n4. Pick a date on the calendar\n5. Choose a time slot\n6. Click "Book This Session"\n\nYou can cancel anytime — no penalties.',
  contact: 'Reach us at:\n\nPhone: +91 89283 83449\nEmail: mailus@haachikofitness.com\nLocation: Rukmini Niwas, 15/1, Gokhale Society Ln, Parel, Mumbai 400012\nInstagram: @haachikofitnessllp\n\nHours: Mon–Sat, 6:00 AM–10:00 PM IST',
  trainers: 'Our team of 21+ experts includes:\n\nManish Parab — Co-Founder & Transformation Specialist\nAdib Shaikh — Co-Founder & Fitness Expert\nSanchit Bhargava — Transformation Specialist\nVimal Kar — Certified Gymnast & Trainer\nDev Pandey — Special Population Trainer\nMayank Sharma — Olympian Trainer\nDr. Preeti Talesara — Physiotherapist\nDr. Digisha Zankat — Psychologist\n\n...and many more. Visit the Team page to meet everyone.',
  global: 'Yes! We train clients all over the world. Our online programs have reached:\n\nIndia (209), USA (142), UAE (78), UK (53), Canada (41), Australia (27), and more.\n\nLocation is never a barrier. All you need is a phone and a yoga mat.'
};

const chatLabels = {
  programs: 'What programs do you offer?',
  pricing: 'What are the pricing plans?',
  online: 'How do online sessions work?',
  equipment: 'What equipment do I need?',
  booking: 'How do I book a session?',
  contact: 'Contact information',
  trainers: 'Who are the trainers?',
  global: 'Do you train internationally?'
};

function chatAnswer(key) {
  const msgs = document.getElementById('chatMessages');
  if (!msgs) return;
  const userMsg = document.createElement('div');
  userMsg.className = 'chat-msg user';
  userMsg.textContent = chatLabels[key] || key;
  msgs.appendChild(userMsg);
  msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => {
    const botMsg = document.createElement('div');
    botMsg.className = 'chat-msg bot';
    botMsg.textContent = chatAnswers[key] || 'I don\'t have that information right now. Please contact us at +91 89283 83449 or mailus@haachikofitness.com.';
    msgs.appendChild(botMsg);
    msgs.scrollTop = msgs.scrollHeight;
  }, 450);
}
window.chatAnswer = chatAnswer;

// ===== ADMIN DASHBOARD =====
function openAdmin() {
  const pwd = prompt('Enter staff password:');
  if (pwd !== 'hf2026') { showToast('Access denied'); return; }
  document.getElementById('adminModal').classList.add('active');
  renderAdminTable();
}
window.openAdmin = openAdmin;

function closeAdmin() { document.getElementById('adminModal').classList.remove('active'); }
window.closeAdmin = closeAdmin;

function renderAdminTable() {
  const tbody = document.getElementById('adminBody');
  if (!tbody) return;
  const confirmed = bookedSessions.filter(s => s.status === 'confirmed').length;
  const pending = bookedSessions.filter(s => s.status !== 'confirmed').length;
  const totalEl = document.getElementById('adminTotal');
  const confEl = document.getElementById('adminConf');
  const pendEl = document.getElementById('adminPend');
  if (totalEl) totalEl.textContent = bookedSessions.length;
  if (confEl) confEl.textContent = confirmed;
  if (pendEl) pendEl.textContent = pending;
  if (bookedSessions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px">No sessions booked yet</td></tr>';
    return;
  }
  tbody.innerHTML = bookedSessions.map((s, i) => `
    <tr>
      <td><strong>${s.userName || 'Unknown'}</strong></td>
      <td>${s.trainer || 'Unassigned'}</td>
      <td>${s.date}</td>
      <td>${s.time}</td>
      <td class="status-${s.status === 'confirmed' ? 'confirmed' : 'pending'}">${s.status === 'confirmed' ? 'Confirmed' : 'Pending'}</td>
      <td>
        ${s.status !== 'confirmed' ? `<button class="btn-primary btn-sm" style="font-size:.78rem;padding:5px 10px;margin-right:4px" onclick="confirmSessionAdmin(${i})">Confirm</button>` : ''}
        <button style="background:var(--card2);border:1px solid var(--border);color:var(--text-muted);padding:5px 10px;border-radius:6px;cursor:pointer;font-size:.78rem" onclick="removeSessionAdmin(${i})">Remove</button>
      </td>
    </tr>
  `).join('');
}

window.confirmSessionAdmin = function(i) {
  if (!bookedSessions[i]) return;
  bookedSessions[i].status = 'confirmed';
  localStorage.setItem('hf_bookings', JSON.stringify(bookedSessions));
  renderAdminTable();
  renderMySessions();
  showToast('Session confirmed');
};

window.removeSessionAdmin = function(i) {
  if (!bookedSessions[i]) return;
  bookedSessions.splice(i, 1);
  localStorage.setItem('hf_bookings', JSON.stringify(bookedSessions));
  renderAdminTable();
  renderMySessions();
  showToast('Session removed');
};

// ===== TOAST =====
function showToast(msg) {
  const existing = document.querySelector('.hf-toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = 'hf-toast';
  t.style.cssText = [
    'position:fixed',
    'bottom:90px',
    'left:50%',
    'transform:translateX(-50%) translateY(20px)',
    'padding:13px 26px',
    'background:var(--card)',
    'border:1px solid var(--lime-bdr)',
    'border-radius:50px',
    'color:var(--txt)',
    'font-family:Outfit,sans-serif',
    'font-size:.875rem',
    'font-weight:500',
    'z-index:9999',
    'opacity:0',
    'transition:opacity .35s ease,transform .35s ease',
    'box-shadow:0 12px 40px rgba(0,0,0,0.55)',
    'max-width:88vw',
    'text-align:center',
    'pointer-events:none'
  ].join(';');
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => {
    t.style.opacity = '1';
    t.style.transform = 'translateX(-50%) translateY(0)';
  });
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(10px)';
    setTimeout(() => t.remove(), 400);
  }, 3200);
}

// ===== CONTACT FORM =====
document.getElementById('contactForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  showToast('Message sent — we\'ll get back to you within 24 hours.');
  e.target.reset();
});

// ===== MODAL OVERLAY CLOSE =====
document.getElementById('videoRoomModal')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeVideoRoom();
});
document.getElementById('adminModal')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeAdmin();
});

// ===== INITIAL RENDER =====
renderCalendar();
renderTimeSlots();
renderMySessions();
