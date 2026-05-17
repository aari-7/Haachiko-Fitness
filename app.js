// ===== NAVBAR SCROLL =====
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== HAMBURGER =====
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
hamburger?.addEventListener('click', () => navLinks.classList.toggle('open'));

// ===== SCROLL ANIMATIONS =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ===== COUNTER ANIMATION =====
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || '';
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current) + suffix;
    }, 25);
  });
}
const statsObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounters(); statsObs.disconnect(); } });
}, { threshold: 0.3 });
const statsEl = document.querySelector('.hero-stats');
if (statsEl) statsObs.observe(statsEl);

// ===== REVIEWS SLIDER =====
let reviewIdx = 0;
const slider = document.querySelector('.reviews-slider');
const reviewCards = document.querySelectorAll('.review-card');
function slideReviews(dir) {
  const cardW = reviewCards[0]?.offsetWidth + 24 || 374;
  const maxIdx = Math.max(0, reviewCards.length - Math.floor(slider?.parentElement.offsetWidth / cardW));
  reviewIdx = Math.max(0, Math.min(maxIdx, reviewIdx + dir));
  if (slider) slider.style.transform = `translateX(-${reviewIdx * cardW}px)`;
}
document.getElementById('reviewPrev')?.addEventListener('click', () => slideReviews(-1));
document.getElementById('reviewNext')?.addEventListener('click', () => slideReviews(1));

// ===== CALENDAR / SCHEDULING =====
let currentDate = new Date();
let selectedDate = null;
let selectedTime = null;
let bookedSessions = JSON.parse(localStorage.getItem('hf_bookings') || '[]');

function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  document.getElementById('calMonth').textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const grid = document.getElementById('calDays');
  grid.innerHTML = '';

  // empty cells
  for (let i = 0; i < firstDay; i++) {
    const d = document.createElement('div');
    d.className = 'cal-day empty';
    grid.appendChild(d);
  }

  const today = new Date();
  for (let day = 1; day <= daysInMonth; day++) {
    const d = document.createElement('div');
    d.className = 'cal-day';
    d.textContent = day;

    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const isPast = new Date(year, month, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());

    if (isPast) {
      d.style.opacity = '0.3';
      d.style.cursor = 'not-allowed';
    } else {
      if (bookedSessions.some(b => b.date === dateStr)) d.classList.add('booked');
      if (selectedDate === dateStr) d.classList.add('selected');

      d.addEventListener('click', () => {
        selectedDate = dateStr;
        selectedTime = null;
        renderCalendar();
        renderTimeSlots();
        document.getElementById('scheduleActions').style.display = 'none';
      });
    }
    grid.appendChild(d);
  }
}

function renderTimeSlots() {
  const container = document.getElementById('timeSlots');
  container.innerHTML = '';
  if (!selectedDate) { container.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;text-align:center">Select a date first</p>'; return; }

  const times = ['6:00 AM','7:00 AM','8:00 AM','9:00 AM','10:00 AM','11:00 AM','5:00 PM','6:00 PM','7:00 PM','8:00 PM','9:00 PM'];
  const booked = bookedSessions.filter(b => b.date === selectedDate).map(b => b.time);

  times.forEach(t => {
    const slot = document.createElement('div');
    slot.className = 'time-slot';
    slot.textContent = t;
    if (booked.includes(t)) {
      slot.style.opacity = '0.4';
      slot.style.cursor = 'not-allowed';
      slot.textContent += ' ✓';
    } else {
      if (selectedTime === t) slot.classList.add('selected');
      slot.addEventListener('click', () => {
        selectedTime = t;
        renderTimeSlots();
        document.getElementById('scheduleActions').style.display = 'flex';
      });
    }
    container.appendChild(slot);
  });
}

document.getElementById('calPrev')?.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});
document.getElementById('calNext')?.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
});
document.getElementById('bookSession')?.addEventListener('click', () => {
  if (!selectedDate || !selectedTime) return;
  bookedSessions.push({ date: selectedDate, time: selectedTime });
  localStorage.setItem('hf_bookings', JSON.stringify(bookedSessions));
  showToast(`Session booked for ${selectedDate} at ${selectedTime} via Zoom!`);
  selectedTime = null;
  renderCalendar();
  renderTimeSlots();
  document.getElementById('scheduleActions').style.display = 'none';
});
document.getElementById('reschedule')?.addEventListener('click', () => {
  if (bookedSessions.length === 0) { showToast('No sessions to reschedule'); return; }
  const last = bookedSessions.pop();
  localStorage.setItem('hf_bookings', JSON.stringify(bookedSessions));
  showToast(`Session on ${last.date} at ${last.time} cancelled. Pick a new date!`);
  selectedDate = null;
  selectedTime = null;
  renderCalendar();
  renderTimeSlots();
});

// ===== TOAST =====
function showToast(msg) {
  const t = document.createElement('div');
  t.style.cssText = `position:fixed;bottom:30px;right:30px;padding:16px 28px;background:#1a1a1a;border:1px solid #00e676;border-radius:12px;color:#fff;font-family:'Outfit',sans-serif;font-size:0.9rem;z-index:9999;animation:fadeInUp 0.4s ease;box-shadow:0 10px 40px rgba(0,0,0,0.5)`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.4s'; setTimeout(() => t.remove(), 400); }, 3500);
}

// ===== CONTACT FORM =====
document.getElementById('contactForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  showToast('Message sent! We\'ll get back to you within 24 hours.');
  e.target.reset();
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { target.scrollIntoView({ behavior:'smooth' }); navLinks?.classList.remove('open'); }
  });
});

// Init calendar
renderCalendar();
renderTimeSlots();
