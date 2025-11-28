/* ========== HEAL MATE Professional v3.0 ========== */

/* ===== Helpers ===== */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

/* ===== Elements ===== */
const splash = $('splashLoader');
const intro = $('intro');
const app = $('app');
const startBtn = $('startBtn');
const menuBtn = $('menuBtn');
const sidebar = $('sidebar');
const closeSidebar = $('closeSidebar');
const alarmRing = $('alarmRing');
const music = $('musicTrack');
const alarmOverlay = $('alarmOverlay');

/* ===== Audio Context ===== */
let audioCtx = null;
function beep(freq=880, time=0.08){
  if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if(audioCtx.state === 'suspended') audioCtx.resume();
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type='sine'; o.frequency.value=freq;
  o.connect(g); g.connect(audioCtx.destination);
  o.start();
  g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + time);
  setTimeout(()=> o.stop(), time*1000 + 50);
}

/* ===== Splash ===== */
setTimeout(() => {
  if(splash){ splash.style.display='none'; }
  intro.style.display = 'flex';
}, 3000);

// ════════════════════════════════════════════════════════════════
// 🎮 نظام النقاط والشارات
// ════════════════════════════════════════════════════════════════

let gameData = JSON.parse(localStorage.getItem('gameData') || '{"points":0,"streak":0,"lastDate":"","badges":[],"level":1,"totalMeds":0}');

const levels = [
  {level: 1, name: "مبتدئ", minPoints: 0, emoji: "⚪"},
  {level: 2, name: "ملتزم", minPoints: 100, emoji: "🟢"},
  {level: 3, name: "بطل", minPoints: 300, emoji: "🔵"},
  {level: 4, name: "محارب", minPoints: 600, emoji: "🟣"},
  {level: 5, name: "أسطورة", minPoints: 1000, emoji: "🟡"}
];

const badges = [
  {id: "first_med", name: "البداية", desc: "أول دواء!", emoji: "🎯", points: 10},
  {id: "week_streak", name: "أسبوع ذهبي", desc: "7 أيام متواصلة", emoji: "🏆", points: 50},
  {id: "month_streak", name: "بطل الشهر", desc: "30 يوم", emoji: "👑", points: 200},
  {id: "fast_click", name: "سريع البرق", desc: "أوقفت المنبه بـ5 ثواني", emoji: "⚡", points: 20},
  {id: "perfect_day", name: "يوم مثالي", desc: "كل الأدوية في الوقت", emoji: "💯", points: 30},
  {id: "health_master", name: "سيد الصحة", desc: "100 دواء", emoji: "🥇", points: 100}
];

function saveGameData() {
  localStorage.setItem('gameData', JSON.stringify(gameData));
}

function getCurrentLevel() {
  return levels.filter(l => gameData.points >= l.minPoints).pop();
}

function getNextLevel() {
  const current = getCurrentLevel();
  return levels.find(l => l.level === current.level + 1);
}

function addPoints(points, reason) {
  const oldLevel = gameData.level;
  gameData.points += points;
  
  const newLevel = getCurrentLevel();
  gameData.level = newLevel.level;
  
  saveGameData();
  showPointsToast(points, reason);
  updatePointsDisplay();
  
  if (newLevel.level > oldLevel) {
    setTimeout(() => showLevelUpToast(newLevel), 500);
  }
  
  updateGameBadge();
}

function unlockBadge(badgeId) {
  if (gameData.badges.includes(badgeId)) return;
  
  const badge = badges.find(b => b.id === badgeId);
  if (!badge) return;
  
  gameData.badges.push(badgeId);
  saveGameData();
  
  showBadgeToast(badge);
  addPoints(badge.points, `شارة: ${badge.name}`);
}

function updateStreak() {
  const today = new Date().toISOString().slice(0, 10);
  const lastDate = gameData.lastDate;
  
  if (lastDate === today) return;
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);
  
  if (lastDate === yesterdayStr) {
    gameData.streak++;
    addPoints(5, `🔥 ${gameData.streak} يوم متواصل`);
    
    if (gameData.streak === 7) unlockBadge("week_streak");
    if (gameData.streak === 30) unlockBadge("month_streak");
  } else if (lastDate && lastDate !== today) {
    gameData.streak = 1;
  } else {
    gameData.streak = 1;
  }
  
  gameData.lastDate = today;
  saveGameData();
}

function showPointsToast(points, reason) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 15px 20px;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
    font-family: inherit;
    min-width: 200px;
  `;
  
  toast.innerHTML = `
    <div style="display:flex; align-items:center; gap:10px;">
      <span style="font-size:24px;">⭐</span>
      <div>
        <div style="font-weight:bold; font-size:18px;">+${points} نقطة</div>
        <div style="font-size:13px; opacity:0.9;">${reason}</div>
      </div>
    </div>
  `;
  
  document.body.appendChild(toast);
  beep(880, 0.08);
  
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showLevelUpToast(level) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: white;
    padding: 30px 40px;
    border-radius: 20px;
    box-shadow: 0 8px 40px rgba(0,0,0,0.4);
    z-index: 10001;
    text-align: center;
    animation: levelUp 0.5s ease-out;
    font-family: inherit;
  `;
  
  toast.innerHTML = `
    <div style="font-size:60px; margin-bottom:10px;">${level.emoji}</div>
    <div style="font-size:24px; font-weight:bold; margin-bottom:5px;">مستوى جديد!</div>
    <div style="font-size:32px; font-weight:bold;">${level.name}</div>
    <div style="font-size:14px; opacity:0.9; margin-top:10px;">${gameData.points} نقطة</div>
  `;
  
  document.body.appendChild(toast);
  
  beep(523, 0.1);
  setTimeout(() => beep(659, 0.1), 100);
  setTimeout(() => beep(784, 0.15), 200);
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease-in';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showBadgeToast(badge) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    color: #333;
    padding: 30px 40px;
    border-radius: 20px;
    box-shadow: 0 8px 40px rgba(255,215,0,0.5);
    z-index: 10001;
    text-align: center;
    animation: bounceIn 0.5s ease-out;
    font-family: inherit;
  `;
  
  toast.innerHTML = `
    <div style="font-size:60px; margin-bottom:10px;">${badge.emoji}</div>
    <div style="font-size:20px; font-weight:bold; margin-bottom:5px;">شارة جديدة!</div>
    <div style="font-size:28px; font-weight:bold; margin-bottom:5px;">${badge.name}</div>
    <div style="font-size:14px; opacity:0.8;">${badge.desc}</div>
    <div style="font-size:16px; margin-top:10px; font-weight:bold;">+${badge.points} نقطة 🎉</div>
  `;
  
  document.body.appendChild(toast);
  
  beep(880, 0.1);
  setTimeout(() => beep(1047, 0.15), 150);
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease-in';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function updatePointsDisplay() {
  const pointsEl = document.getElementById('pointsDisplay');
  if (pointsEl) {
    pointsEl.textContent = gameData.points;
  }
}

function updateGameBadge() {
  const oldBadge = document.querySelector('.game-badge');
  if (oldBadge) oldBadge.remove();
  
  const level = getCurrentLevel();
  
  const badge = document.createElement('div');
  badge.className = 'game-badge';
  badge.style.cssText = `
    position: fixed;
    top: 70px;
    left: 20px;
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(10px);
    padding: 12px 16px;
    border-radius: 50px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    z-index: 999;
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    transition: transform 0.2s;
    font-family: inherit;
  `;
  
  badge.innerHTML = `
    <span style="font-size:24px;">${level.emoji}</span>
    <div>
      <div style="font-size:11px; color:#666; font-weight:600;">${level.name}</div>
      <div style="font-size:14px; font-weight:bold; color:#333;">${gameData.points} نقطة</div>
    </div>
    ${gameData.streak > 0 ? `<div style="font-size:20px; margin-left:5px;">🔥${gameData.streak}</div>` : ''}
  `;
  
  badge.onclick = () => showGameStats();
  badge.onmouseenter = () => badge.style.transform = 'scale(1.05)';
  badge.onmouseleave = () => badge.style.transform = 'scale(1)';
  
  document.body.appendChild(badge);
  
  if (document.body.classList.contains('dark')) {
    badge.style.background = 'rgba(30,30,30,0.95)';
    badge.style.color = 'white';
  }
}

function showGameStats() {
  const level = getCurrentLevel();
  const nextLevel = getNextLevel();
  
  let statsHTML = `
    <div style="text-align:center; padding:20px;">
      <div style="font-size:60px; margin-bottom:10px;">${level.emoji}</div>
      <div style="font-size:24px; font-weight:bold; margin-bottom:5px;">${level.name}</div>
      <div style="font-size:32px; font-weight:bold; color:#667eea; margin-bottom:20px;">${gameData.points} نقطة</div>
      
      ${nextLevel ? `
        <div style="margin-bottom:20px;">
          <div style="font-size:14px; color:#666; margin-bottom:5px;">
            ${nextLevel.minPoints - gameData.points} نقطة للمستوى التالي ${nextLevel.emoji}
          </div>
          <div style="background:#eee; height:8px; border-radius:10px; overflow:hidden;">
            <div style="background:linear-gradient(90deg, #667eea, #764ba2); height:100%; width:${((gameData.points - level.minPoints) / (nextLevel.minPoints - level.minPoints) * 100)}%; transition:width 0.3s;"></div>
          </div>
        </div>
      ` : '<div style="color:#FFD700; font-weight:bold; margin-bottom:20px;">🏆 أعلى مستوى!</div>'}
      
      <div style="display:flex; justify-content:center; gap:30px; margin-bottom:20px;">
        <div>
          <div style="font-size:28px;">🔥</div>
          <div style="font-size:20px; font-weight:bold;">${gameData.streak}</div>
          <div style="font-size:12px; color:#666;">يوم</div>
        </div>
        <div>
          <div style="font-size:28px;">💊</div>
          <div style="font-size:20px; font-weight:bold;">${gameData.totalMeds}</div>
          <div style="font-size:12px; color:#666;">دواء</div>
        </div>
        <div>
          <div style="font-size:28px;">🏅</div>
          <div style="font-size:20px; font-weight:bold;">${gameData.badges.length}</div>
          <div style="font-size:12px; color:#666;">شارة</div>
        </div>
      </div>
      
      <div style="text-align:right; margin-top:20px;">
        <div style="font-weight:bold; margin-bottom:10px; font-size:16px;">🏅 الشارات (${gameData.badges.length}/${badges.length})</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; max-height:200px; overflow-y:auto;">
          ${badges.map(b => `
            <div style="padding:10px; background:${gameData.badges.includes(b.id) ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' : '#f5f5f5'}; border-radius:10px; text-align:center; ${!gameData.badges.includes(b.id) ? 'opacity:0.4; filter:grayscale(1);' : ''}">
              <div style="font-size:30px;">${b.emoji}</div>
              <div style="font-size:12px; font-weight:bold; margin-top:5px;">${b.name}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.7);
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: fadeIn 0.2s;
  `;
  
  const modal = document.createElement('div');
  modal.style.cssText = `
    background: white;
    border-radius: 20px;
    max-width: 500px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
    position: relative;
    animation: slideUp 0.3s;
  `;
  
  modal.innerHTML = statsHTML;
  
  const closeBtn = document.createElement('button');
  closeBtn.textContent = '✕';
  closeBtn.style.cssText = `
    position: absolute;
    top: 15px;
    left: 15px;
    background: #f5f5f5;
    border: none;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    font-size: 20px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  `;
  closeBtn.onclick = () => overlay.remove();
  
  modal.appendChild(closeBtn);
  overlay.appendChild(modal);
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  
  document.body.appendChild(overlay);
}

const gameStyle = document.createElement('style');
gameStyle.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
  @keyframes levelUp {
    from { transform: translate(-50%, -50%) scale(0); opacity: 0; }
    to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
  }
  @keyframes bounceIn {
    0% { transform: translate(-50%, -50%) scale(0); }
    50% { transform: translate(-50%, -50%) scale(1.1); }
    100% { transform: translate(-50%, -50%) scale(1); }
  }
  @keyframes fadeOut {
    to { opacity: 0; }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slideUp {
    from { transform: translateY(50px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
`;
document.head.appendChild(gameStyle);

// ════════════════════════════════════════════════════════════════
// انتهى نظام النقاط
// ════════════════════════════════════════════════════════════════

/* ===== Start App ===== */
if(startBtn) {
  startBtn.addEventListener('click', async () => {
    document.body.classList.remove('no-scroll');
    
    if(intro) intro.style.display='none';
    if(app) app.classList.remove('hidden');
    
    if(audioCtx && audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
    
    if(alarmRing) {
      try {
        alarmRing.load();
        alarmRing.volume = 0;
        const playPromise = alarmRing.play();
        if (playPromise !== undefined) {
          await playPromise;
          alarmRing.pause();
          alarmRing.currentTime = 0;
          alarmRing.volume = 1.0;
        }
      } catch(err) {
        console.warn('⚠️ فشل فتح القفل:', err);
      }
    }
    
    const musicSwitch = $('musicSwitch');
    if(musicSwitch && musicSwitch.checked && music) {
      try {
        music.load();
        music.volume = 0.15;
        await music.play();
      } catch(err) {}
    }
    
    showPage('page-meds');
    beep(660, 0.06);
  });
}

/* ===== Navigation ===== */
function toggleSidebar(){ 
  sidebar.classList.toggle('active'); 
  document.body.classList.toggle('menu-open'); 
}

menuBtn.addEventListener('click', toggleSidebar);
closeSidebar.addEventListener('click', toggleSidebar);

$$('.sidebar-link').forEach(btn => {
  btn.addEventListener('click', () => { 
    toggleSidebar(); 
    showPage(btn.dataset.page);
    beep(800, 0.05);
  });
});

document.body.addEventListener('click', (e) => {
  if(document.body.classList.contains('menu-open') && 
     !sidebar.contains(e.target) && 
     !menuBtn.contains(e.target)) {
    toggleSidebar();
  }
});

$$('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.nav-btn').forEach(b=> b.classList.remove('active'));
    btn.classList.add('active');
    showPage(btn.dataset.page);
    beep(900,0.04);
  });
});

function showPage(id){
  $$('.page').forEach(p=> p.classList.remove('active'));
  const el = $(id);
  if(el) el.classList.add('active');
  
  const videoDialog = $('videoDialog');
  if(videoDialog && videoDialog.open){ 
    $('videoIframe').src=''; 
    videoDialog.close(); 
  }
}

$('fab').addEventListener('click', ()=>{ 
  showPage('page-meds'); 
  $('medName').focus(); 
  beep(720,0.05); 
});

$('settingsBtn').addEventListener('click', ()=> showPage('page-settings'));

/* ===== Dark Mode ===== */
$('darkToggle').addEventListener('click', ()=> {
  const isDark = document.body.classList.toggle('dark');
  localStorage.setItem('darkMode', isDark ? '1' : '0');
  $('darkModeSwitch').checked = isDark;
});

$('darkModeSwitch').addEventListener('change', (e)=> {
  document.body.classList.toggle('dark', e.target.checked);
  localStorage.setItem('darkMode', e.target.checked ? '1' : '0');
});

function autoDark(){
  const pref = localStorage.getItem('darkMode');
  if(pref === '1'){ 
    document.body.classList.add('dark'); 
    $('darkModeSwitch').checked = true; 
    return; 
  }
  if(pref === '0'){ 
    document.body.classList.remove('dark'); 
    $('darkModeSwitch').checked = false; 
    return; 
  }
  const h = new Date().getHours();
  const auto = (h>=19 || h<7);
  document.body.classList.toggle('dark', auto);
  $('darkModeSwitch').checked = auto;
}

/* ===== Music ===== */
const tracks = [
  "https://cdn.pixabay.com/download/audio/2022/03/15/audio_6e9e792fc3.mp3",
  "https://cdn.pixabay.com/download/audio/2021/09/06/audio_7302d6ce02.mp3",
  "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3"
];
let curTrack = 0;

function loadMusicTrack(idx){
  curTrack = idx % tracks.length;
  music.src = tracks[curTrack];
  music.volume = 0.15;
  music.load();
}

loadMusicTrack(0);

$('musicSwitch').addEventListener('change', (e)=> {
  if(e.target.checked) {
    music.play().catch(()=> alert('اضغط في أي مكان بالتطبيق أولاً لتشغيل الموسيقى'));
  } else {
    music.pause();
  }
});

$('changeMusicBtn').addEventListener('click', ()=> {
  loadMusicTrack(curTrack + 1);
  if($('musicSwitch').checked) {
    music.play().catch(()=>{});
  }
  addLog(`تغيير موسيقى: مقطع ${curTrack+1}`);
  beep(1000, 0.06);
});

/* ===== Notifications ===== */
function requestNotif(){ 
  if('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
    Notification.requestPermission(); 
  }
}
/* ═══════════════════════════════════════════════════════════════
   🔔 نظام الإشعارات الحقيقي - محسّن
   ═══════════════════════════════════════════════════════════════ */

let scheduledNotifications = [];

function updateNotificationStatus() {
  const statusDiv = $('notificationStatus');
  const enableBtn = $('enableNotificationsBtn');
  const testBtn = $('testNotificationBtn');
  
  if (!statusDiv || !enableBtn) return;
  
  if (!('Notification' in window)) {
    statusDiv.className = 'notification-status denied';
    statusDiv.innerHTML = '❌ متصفحك لا يدعم الإشعارات';
    enableBtn.disabled = true;
    return;
  }
  
  const permission = Notification.permission;
  
  if (permission === 'granted') {
    statusDiv.className = 'notification-status granted';
    statusDiv.innerHTML = '✅ <strong>الإشعارات مفعلة!</strong><br>ستصلك التذكيرات في الوقت المحدد';
    enableBtn.textContent = '✓ مفعّل';
    enableBtn.disabled = true;
    enableBtn.style.opacity = '0.7';
    testBtn.style.display = 'inline-block';
    
    // جدولة إشعارات الأدوية الموجودة
    scheduleAllMedications();
    
  } else if (permission === 'denied') {
    statusDiv.className = 'notification-status denied';
    statusDiv.innerHTML = `
      ❌ <strong>الإشعارات محظورة</strong><br>
      <small style="opacity:0.9;">للتفعيل: اضغط 🔒 في شريط العنوان ← الإشعارات ← السماح</small>
    `;
    enableBtn.textContent = '⚠️ محظور';
    enableBtn.disabled = true;
  } else {
    statusDiv.className = 'notification-status default';
    statusDiv.innerHTML = '⚠️ الإشعارات غير مفعلة. فعّلها الآن!';
    enableBtn.textContent = '🔔 تفعيل الإشعارات';
    enableBtn.disabled = false;
  }
}

function requestNotificationPermission() {
  if (!('Notification' in window)) {
    alert('❌ متصفحك لا يدعم الإشعارات');
    return;
  }
  
  if (Notification.permission === 'granted') {
    sendTestNotification();
    updateNotificationStatus();
    return;
  }
  
  if (Notification.permission === 'denied') {
    alert('⚠️ الإشعارات محظورة.\n\nللتفعيل:\n1. اضغط 🔒 في شريط العنوان\n2. ابحث عن "الإشعارات"\n3. غيّر إلى "السماح"\n4. أعد تحميل الصفحة');
    return;
  }
  
  Notification.requestPermission().then(permission => {
    if (permission === 'granted') {
      sendTestNotification();
      addLog('تفعيل الإشعارات');
      addPoints(10, '🔔 تفعيل الإشعارات');
    }
    updateNotificationStatus();
  });
}

function sendTestNotification() {
  new Notification('🎉 ممتاز!', {
    body: 'الإشعارات تعمل بنجاح! ستصلك التذكيرات في الوقت المحدد ⏰',
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="75" font-size="75">💊</text></svg>',
    vibrate: [200, 100, 200],
    tag: 'test-notification'
  });
}

// جدولة إشعار لدواء معين
function scheduleMedicationNotification(med) {
  if (Notification.permission !== 'granted' || !med.time) return;
  
  const now = new Date();
  const [hours, minutes] = med.time.split(':').map(Number);
  
  const targetTime = new Date();
  targetTime.setHours(hours, minutes, 0, 0);
  
  // لو الوقت فات، جدولة لبكرة
  if (targetTime <= now) {
    targetTime.setDate(targetTime.getDate() + 1);
  }
  
  const delay = targetTime - now;
  
  console.log(`⏰ جدولة إشعار: ${med.name} بعد ${Math.round(delay/1000/60)} دقيقة`);
  
  const timeoutId = setTimeout(() => {
    // إرسال إشعار
    const notification = new Notification('⏰ HEAL MATE — حان وقت الدواء', {
      body: `💊 ${med.name}\n⏰ ${med.time}`,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="75" font-size="75">💊</text></svg>',
      vibrate: [300, 100, 300, 100, 300],
      requireInteraction: true,
      tag: `med-${med.name}`,
      actions: [
        { action: 'taken', title: '✓ أخذته' },
        { action: 'snooze', title: '⏰ تأجيل 5 دقائق' }
      ]
    });
    
    // تشغيل المنبه داخل التطبيق
    startAlarm(med.name);
    
    // إعادة الجدولة لليوم التالي
    setTimeout(() => {
      scheduleMedicationNotification(med);
    }, 1000);
    
  }, delay);
  
  scheduledNotifications.push({
    medName: med.name,
    timeoutId: timeoutId
  });
}

// جدولة كل الأدوية
function scheduleAllMedications() {
  // مسح الجدولة القديمة
  scheduledNotifications.forEach(n => clearTimeout(n.timeoutId));
  scheduledNotifications = [];
  
  // جدولة جديدة
  meds.forEach(med => {
    if (med.time) {
      scheduleMedicationNotification(med);
    }
  });
  
  console.log(`✅ تم جدولة ${scheduledNotifications.length} إشعار`);
}

// Event Listeners
if ($('enableNotificationsBtn')) {
  $('enableNotificationsBtn').addEventListener('click', requestNotificationPermission);
}

if ($('testNotificationBtn')) {
  $('testNotificationBtn').addEventListener('click', () => {
    sendTestNotification();
    addLog('إشعار تجريبي');
  });
}
// تحديث الحالة عند تحميل الصفحة
if ($('enableNotificationsBtn')) {
  $('enableNotificationsBtn').addEventListener('click', requestNotificationPermission);
  updateNotificationStatus();
}
/* ===== Alarm System ===== */
let voiceTimeoutId = null;
let currentAlarmMed = null;
let isAlarmRinging = false;

function playVoice(text){
  if(!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = 'ar-SA';
  msg.volume = 1.0;
  msg.rate = 0.88;
  window.speechSynthesis.speak(msg);
}

function continuousVoice(text, delay = 7000) {
  clearTimeout(voiceTimeoutId);
  function speakLoop() {
    if (isAlarmRinging) {
      playVoice(text);
      voiceTimeoutId = setTimeout(speakLoop, delay);
    }
  }
  speakLoop();
}

function startAlarm(medName) {
  if(isAlarmRinging) return;
  
  isAlarmRinging = true;
  currentAlarmMed = medName;
  
  if (music && !music.paused) music.pause();
  
  if(alarmRing) {
    alarmRing.volume = 1.0;
    alarmRing.currentTime = 0;
    
    const playPromise = alarmRing.play();
    
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          console.log('✅ صوت المنبه يعمل!');
        })
        .catch(err => {
          console.error('❌ صوت المنبه فشل:', err);
          setTimeout(() => {
            alarmRing.play().catch(() => {
              for(let i = 0; i < 5; i++) {
                setTimeout(() => beep(880, 0.3), i * 500);
              }
              if ('vibrate' in navigator) {
                navigator.vibrate([300, 100, 300, 100, 300, 100, 300]);
              }
              alert('⏰ حان وقت الدواء: ' + medName);
            });
          }, 100);
        });
    }
  }
  
  const textToSay = `تنبيه مهم! حان وقت أخذ دواء ${medName} الآن! يرجى أخذ الدواء فوراً`;
  continuousVoice(textToSay, 7000);
  
  const alarmMedName = $('alarmMedName');
  const alarmTime = $('alarmTime');
  if(alarmMedName) alarmMedName.textContent = `⏰ حان وقت: ${medName}`;
  const now = new Date();
  if(alarmTime) alarmTime.textContent = now.toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'});
  if(alarmOverlay) alarmOverlay.style.display = 'flex';
  
  if('Notification' in window && Notification.permission === 'granted'){
    const notification = new Notification('⏰ HEAL MATE — تذكير دواء', {
      body: `حان وقت أخذ: ${medName}`,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="75" font-size="75">💊</text></svg>',
      vibrate: [300, 100, 300, 100, 300],
      requireInteraction: true,
      tag: 'med-alarm',
      silent: false
    });
    
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }
  
  if ('vibrate' in navigator) {
    const vibratePattern = [300, 100, 300, 100, 300];
    navigator.vibrate(vibratePattern);
    
    const vibrateInterval = setInterval(() => {
      if (isAlarmRinging) {
        navigator.vibrate(vibratePattern);
      } else {
        clearInterval(vibrateInterval);
      }
    }, 5000);
  }
}

function stopAlarm(){ 
  isAlarmRinging = false;
  alarmRing.pause(); 
  alarmRing.currentTime = 0; 
  window.speechSynthesis.cancel(); 
  clearTimeout(voiceTimeoutId); 
  alarmOverlay.style.display = 'none';
  currentAlarmMed = null;
  
  if($('musicSwitch').checked && music.paused) {
    music.play().catch(()=>{});
  }
}

$('stopAlarmBtn').addEventListener('click', () => {
  if(currentAlarmMed) {
    addLog(`إيقاف منبه: ${currentAlarmMed}`);
    addPoints(15, 'أخذت الدواء في وقته');
  }
  stopAlarm();
  beep(1200, 0.08);
});

$('snoozeAlarmBtn').addEventListener('click', () => {
  const medName = currentAlarmMed;
  stopAlarm();
  addLog(`تأجيل: ${medName} لـ 5 دقائق`);
  
  setTimeout(() => {
    startAlarm(medName);
    addLog(`تذكير مؤجل: ${medName}`);
  }, 5 * 60 * 1000);
  
  beep(880, 0.06);
});

/* ===== Medications ===== */
let meds = JSON.parse(localStorage.getItem('meds_v3') || '[]');
const medList = $('medList');

function renderMeds(){
  medList.innerHTML = '';
  if(!meds.length){ 
    medList.innerHTML = '<li class="muted" style="list-style:none;text-align:center;padding:20px">لا توجد أدوية. اضغط "إضافة" لبدء التسجيل</li>'; 
    return; 
  }
  
  meds.forEach((m, idx) => {
    const li = document.createElement('li');
    li.innerHTML = `<div><strong style="font-size:16px">${m.name}</strong>${m.time ? ` <span style="color:var(--muted)">— ${m.time}</span>` : ''}</div>`;
    
    const actions = document.createElement('div');
    actions.style.display='flex';
    actions.style.gap='8px';
    
    const takenBtn = document.createElement('button');
    takenBtn.textContent='✓';
    takenBtn.className='btn small-btn success';
    takenBtn.style.padding='8px 12px';
    takenBtn.addEventListener('click', ()=>{
      addLog(`أخذ: ${m.name}`);
      stopAlarm();
      playVoice(`تم أخذ دواء ${m.name} بنجاح`);
      beep(1200,0.05);
      li.style.opacity='0.5';
      setTimeout(()=> li.style.opacity='1', 2000);
    });
    
    const delBtn = document.createElement('button');
    delBtn.textContent='✕';
    delBtn.className='btn small-btn danger';
    delBtn.style.padding='8px 12px';
    delBtn.addEventListener('click', ()=> {
      if(confirm(`حذف: ${m.name}؟`)){
        meds.splice(idx,1);
        saveMeds();
        renderMeds();
        addLog(`حذف: ${m.name}`);
        beep(600, 0.05);
      }
    });
    
    actions.appendChild(takenBtn);
    actions.appendChild(delBtn);
    li.appendChild(actions);
    medList.appendChild(li);
  });
}

function saveMeds() {
  localStorage.setItem('meds_v3', JSON.stringify(meds));}
  
  // ✅ إعادة جدولة الإشعار

$('addMedBtn').addEventListener('click', ()=>{
  const name = $('medName').value.trim();
  const time = $('medTime').value;
  
  if(!name) return alert('اكتب اسم الدواء');
  
  alarmRing.volume = 1.0;
  alarmRing.play().then(() => {
    setTimeout(() => {
      alarmRing.pause();
      alarmRing.currentTime = 0;
    }, 300);
  }).catch(()=>{});
  
  meds.push({name, time, notified:false});
  saveMeds();
  renderMeds();
  addLog(`إضافة: ${name} — ${time || 'بدون وقت'}`);
  
  gameData.totalMeds++;
  addPoints(10, 'إضافة دواء جديد');
  if(gameData.totalMeds === 1) unlockBadge('first_med');
  if(gameData.totalMeds >= 100) unlockBadge('health_master'); 
  
  $('medName').value='';
  $('medTime').value='';
  $('medName').placeholder = '✅ تمت الإضافة بنجاح';
  setTimeout(()=> $('medName').placeholder='اسم الدواء', 1500);
  beep(1000,0.06);
});

$('clearMedsBtn').addEventListener('click', ()=> {
  if(confirm('مسح كل الأدوية؟')){
    meds=[];
    saveMeds();
    renderMeds();
    addLog('مسح جميع الأدوية');
    beep(600, 0.06);
  }
});

// ════════════════════════════════════════════════════════════════
// 🔔 نظام فحص الأدوية المحسّن (يمنع التكرار)
// ════════════════════════════════════════════════════════════════

// 🛡️ متغير لتتبع المنبهات التي رنّت (حماية إضافية)
let alreadyRang = {};

setInterval(checkMeds, 30*1000);

function checkMeds(){
  // 🚫 لو المنبه شغال دلوقتي، متشغلش حاجة تانية!
  if(isAlarmRinging) {
    console.log('⏸️ المنبه شغال - تم تجاهل الفحص');
    return;
  }
  
  const now = new Date();
  const currentMinute = now.getHours()*60 + now.getMinutes();
  const today = now.toISOString().slice(0,10);
  const currentHourMinute = `${now.getHours()}:${now.getMinutes()}`; // مثال: "14:30"
  
  meds.forEach((m, index)=>{
    if(!m.time) return;
    const [h,min] = m.time.split(':').map(Number);
    if(isNaN(h)) return;
    
    const targetMinute = h*60 + min;
    
    // ✅ شرط 1: الوقت مظبوط (نفس الدقيقة أو الدقيقة اللي قبلها)
    if(Math.abs(currentMinute - targetMinute) <= 1){
      
      // ✅ شرط 2: الدواء مرنش النهارده
      const lastDate = m.lastNotified ? m.lastNotified.slice(0,10) : '';
      if(lastDate === today){
        return; // ✋ رن النهارده خلاص، استنى بكره
      }
      
      // ✅ شرط 3: مرنش في الساعة والدقيقة دي (حماية إضافية)
      const alarmKey = `${m.name}-${currentHourMinute}`;
      if(alreadyRang[alarmKey]){
        return; // ✋ رن في الدقيقة دي خلاص
      }
      
      // 🎯 كل الشروط تمام - شغّل المنبه!
      console.log(`🔔 تشغيل منبه: ${m.name} في ${currentHourMinute}`);
      
      startAlarm(m.name);
      addLog(`تذكير: ${m.name}`);
      
      // 💾 احفظ التاريخ والوقت
      m.lastNotified = now.toISOString();
      saveMeds();
      
      // 🛡️ سجّل في الحماية الإضافية
      alreadyRang[alarmKey] = true;
      
      // 🧹 امسح السجل بعد 3 دقائق (عشان الذاكرة)
      setTimeout(() => {
        delete alreadyRang[alarmKey];
      }, 3 * 60 * 1000);
    }
  });
}

// ════════════════════════════════════════════════════════════════
// 🧹 تنظيف يومي للحماية الإضافية (كل يوم الساعة 12 بالليل)
// ════════════════════════════════════════════════════════════════
setInterval(() => {
  const now = new Date();
  if(now.getHours() === 0 && now.getMinutes() === 0){
    alreadyRang = {};
    console.log('🧹 تم تنظيف سجل المنبهات - يوم جديد!');
  }
}, 60 * 1000); // كل دقيقة نشيك

/* ===== Vitals ===== */
let vitals = JSON.parse(localStorage.getItem('vitals_v3') || '[]');
const vitalsList = $('vitalsLogList');

function renderVitals(){
  const vitalsList = $('vitalsLogList');
  const progressSummary = $('progressSummary');
  
  vitalsList.innerHTML = '';
  
  if(!vitals.length){
    vitalsList.innerHTML = '<li class="muted" style="list-style:none;text-align:center;padding:20px;">لا توجد قراءات مسجلة</li>';
    progressSummary.innerHTML = '<div class="muted" style="text-align:center; padding:20px;">سجل قراءات لمدة يومين على الأقل لرؤية التطور</div>';
    return;
  }
  
  vitals.sort((a,b)=> new Date(b.time) - new Date(a.time));
  
  const latest = vitals[0];
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  
  const oldReading = vitals.find(v => new Date(v.time) <= weekAgo);
  
  if(oldReading && vitals.length >= 2) {
    const weightChange = latest.weight && oldReading.weight 
      ? (latest.weight - oldReading.weight).toFixed(1) 
      : null;
    
    const bpChange = latest.bpSys && oldReading.bpSys
      ? latest.bpSys - oldReading.bpSys
      : null;
    
    const sugarChange = latest.sugar && oldReading.sugar
      ? latest.sugar - oldReading.sugar
      : null;
    
    let statsHTML = '<div class="stat-grid">';
    
    if(latest.weight) {
      const changeClass = !weightChange ? 'neutral' : 
                         parseFloat(weightChange) < 0 ? 'positive' : 'negative';
      const changeIcon = !weightChange ? '➖' : 
                        parseFloat(weightChange) < 0 ? '📉' : '📈';
      
      statsHTML += `
        <div class="stat-box">
          <div class="stat-icon">⚖️</div>
          <div class="stat-label">الوزن الحالي</div>
          <div class="stat-value">${latest.weight} كجم</div>
          ${weightChange ? `
            <div class="stat-change ${changeClass}">
              ${changeIcon} ${weightChange > 0 ? '+' : ''}${weightChange} كجم
            </div>
          ` : '<div class="stat-change neutral">➖ لا تغيير</div>'}
        </div>
      `;
    }
    
    if(latest.bpSys && latest.bpDia) {
      const changeClass = !bpChange ? 'neutral' : 
                         bpChange < 0 ? 'positive' : 'negative';
      const changeIcon = !bpChange ? '➖' : 
                        bpChange < 0 ? '📉' : '📈';
      
      statsHTML += `
        <div class="stat-box">
          <div class="stat-icon">🩸</div>
          <div class="stat-label">ضغط الدم</div>
          <div class="stat-value">${latest.bpSys}/${latest.bpDia}</div>
          ${bpChange ? `
            <div class="stat-change ${changeClass}">
              ${changeIcon} ${bpChange > 0 ? '+' : ''}${bpChange}
            </div>
          ` : '<div class="stat-change neutral">➖ لا تغيير</div>'}
        </div>
      `;
    }
    
    if(latest.sugar) {
      const changeClass = !sugarChange ? 'neutral' : 
                         sugarChange < 0 ? 'positive' : 'negative';
      const changeIcon = !sugarChange ? '➖' : 
                        sugarChange < 0 ? '📉' : '📈';
      
      statsHTML += `
        <div class="stat-box">
          <div class="stat-icon">🍬</div>
          <div class="stat-label">السكر</div>
          <div class="stat-value">${latest.sugar}</div>
          ${sugarChange ? `
            <div class="stat-change ${changeClass}">
              ${changeIcon} ${sugarChange > 0 ? '+' : ''}${sugarChange}
            </div>
          ` : '<div class="stat-change neutral">➖ لا تغيير</div>'}
        </div>
      `;
    }
    
    statsHTML += '</div>';
    
    let motivationMsg = '';
    let msgClass = 'success';
    
    if(weightChange) {
      const change = parseFloat(weightChange);
      if(change < -2) {
        motivationMsg = `🎉 <strong>ممتاز!</strong> خسرت ${Math.abs(change)} كجم في أسبوع! استمر على نفس النظام.`;
        msgClass = 'success';
      } else if(change < 0) {
        motivationMsg = `👍 <strong>تقدم جيد!</strong> خسرت ${Math.abs(change)} كجم. الاستمرارية هي المفتاح!`;
        msgClass = 'success';
      } else if(change === 0) {
        motivationMsg = `💪 <strong>ثبات!</strong> وزنك ثابت. حاول زيادة النشاط البدني قليلاً.`;
        msgClass = 'warning';
      } else if(change < 2) {
        motivationMsg = `⚠️ <strong>انتبه!</strong> زاد وزنك ${change} كجم. راجع نظامك الغذائي.`;
        msgClass = 'warning';
      } else {
        motivationMsg = `🚨 <strong>تحذير!</strong> زيادة ملحوظة (${change} كجم). استشر أخصائي تغذية.`;
        msgClass = 'danger';
      }
    }
    
    if(latest.bpSys) {
      if(latest.bpSys > 140 || latest.bpDia > 90) {
        motivationMsg += `<br>🩸 <strong>ضغط الدم مرتفع!</strong> (${latest.bpSys}/${latest.bpDia}) راجع طبيبك.`;
        msgClass = 'danger';
      } else if(latest.bpSys < 90 || latest.bpDia < 60) {
        motivationMsg += `<br>🩸 ضغط الدم منخفض. اشرب سوائل وراجع طبيبك لو شعرت بدوخة.`;
        msgClass = 'warning';
      }
    }
    
    if(latest.sugar) {
      if(latest.sugar > 140) {
        motivationMsg += `<br>🍬 <strong>السكر عالي!</strong> (${latest.sugar}) قلل النشويات والسكريات.`;
        msgClass = 'danger';
      } else if(latest.sugar < 70) {
        motivationMsg += `<br>🍬 السكر منخفض. تناول شيء حلو فوراً.`;
        msgClass = 'danger';
      }
    }
    
    if(motivationMsg) {
      statsHTML += `<div class="trend-message ${msgClass}">${motivationMsg}</div>`;
    }
    
    progressSummary.innerHTML = statsHTML;
    
  } else if(vitals.length >= 2) {
    progressSummary.innerHTML = `
      <div class="muted" style="text-align:center; padding:20px;">
        ✅ عندك ${vitals.length} قراءة. سجل بانتظام لمدة أسبوع لرؤية التطور الكامل!
      </div>
    `;
  }
  
  vitals.slice(0, 30).forEach((v)=>{
    const date = new Date(v.time).toLocaleDateString('ar-EG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    const time = new Date(v.time).toLocaleTimeString('ar-EG', {
      hour:'2-digit', 
      minute:'2-digit'
    });
    
    let content = `
      <div>
        <strong>${date}</strong> 
        <span style="color:var(--muted); font-size:13px;">${time}</span>
        <br>
    `;
    
    const parts = [];
    if(v.bpSys && v.bpDia) {
      const bpStatus = v.bpSys > 140 || v.bpDia > 90 ? '🔴' : 
                       v.bpSys < 90 || v.bpDia < 60 ? '🟡' : '🟢';
      parts.push(`${bpStatus} ضغط: ${v.bpSys}/${v.bpDia}`);
    }
    if(v.sugar) {
      const sugarStatus = v.sugar > 140 ? '🔴' : v.sugar < 70 ? '🟡' : '🟢';
      parts.push(`${sugarStatus} سكر: ${v.sugar}`);
    }
    if(v.weight) {
      parts.push(`⚖️ وزن: ${v.weight} كجم`);
    }
    
    content += `<span style="font-size:14px;">${parts.join(' • ')}</span>`;
    content += '</div>';
    
    const li = document.createElement('li');
    li.innerHTML = content;
    vitalsList.appendChild(li);
  });
}

function saveVitals(){ localStorage.setItem('vitals_v3', JSON.stringify(vitals)); }

$('saveVitalsBtn').addEventListener('click', ()=>{
  const bpSys = $('bpSys').value;
  const bpDia = $('bpDia').value;
  const sugar = $('sugar').value;
  const weight = $('weight').value;
  
  if(!bpSys && !bpDia && !sugar && !weight) {
    return alert('أدخل قراءة واحدة على الأقل');
  }
  
  const entry = {
    time: new Date().toISOString(),
    bpSys: bpSys ? Number(bpSys) : null,
    bpDia: bpDia ? Number(bpDia) : null,
    sugar: sugar ? Number(sugar) : null,
    weight: weight ? Number(weight) : null
  };
  
  vitals.push(entry);
  saveVitals();
  renderVitals();
  addLog('حفظ قراءة حيوية');
  
  $('bpSys').value='';
  $('bpDia').value='';
  $('sugar').value='';
  $('weight').value='';
  
  beep(1000,0.06);
  alert('✅ تم الحفظ بنجاح');
});

$('exportVitalsBtn').addEventListener('click', ()=>{
  const data = JSON.stringify(vitals, null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href=url;
  a.download=`Vitals_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  addLog('تصدير القياسات');
});

/* ===== Activity Log ===== */
let activity = JSON.parse(localStorage.getItem('activity_v3') || '[]');
const activityLog = $('activityLog');

function addLog(text){ 
  const entry = {text, time: new Date().toISOString()}; 
  activity.unshift(entry); 
  if(activity.length > 500) activity.pop(); 
  localStorage.setItem('activity_v3', JSON.stringify(activity)); 
  renderActivity(); 
}

function renderActivity(){
  activityLog.innerHTML='';
  if(!activity.length){
    activityLog.innerHTML = '<li class="muted" style="list-style:none;text-align:center;padding:20px">لا يوجد نشاط</li>';
    return;
  }
  
  activity.slice(0,100).forEach(a=>{
    const li=document.createElement('li');
    const date = new Date(a.time).toLocaleDateString('ar-EG');
    const time = new Date(a.time).toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'});
    li.innerHTML = `<div><strong>${date}</strong> <span style="color:var(--muted)">${time}</span><br>${a.text}</div>`;
    activityLog.appendChild(li);
  });
}

$('clearHistoryBtn').addEventListener('click', ()=> {
  if(confirm('مسح السجل كاملاً؟')){
    activity=[];
    localStorage.removeItem('activity_v3');
    renderActivity();
    beep(600, 0.05);
  }
});

$('exportHistoryBtn').addEventListener('click', ()=> {
  const blob=new Blob([JSON.stringify(activity, null, 2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=`Activity_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  addLog('تصدير السجل');
});

/* ===== CALORIES ===== */
const foodDB = [
// خبز ورغيف
  {n:"رغيف عيش بلدي",k:150,t:["رغيف","عيش بلدي","خبز بلدي","bread"]},
  {n:"رغيف عيش فينو",k:85,t:["فينو","fino","رغيف فينو"]},
  {n:"رغيف عيش شامي",k:165,t:["شامي","خبز شامي","رغيف شامي"]},
  {n:"توست أبيض",k:75,t:["توست","toast","عيش توست"]},
 // ساندوتشات ووجبات
  {n:"رغيف طعمية",k:320,t:["رغيف طعمية","ساندوتش طعمية","سندوتش فلافل"]},
  {n:"رغيف فول",k:290,t:["رغيف فول","ساندوتش فول"]},
  {n:"رغيف جبنة",k:250,t:["رغيف جبنة","ساندوتش جبنة"]},
  // أساسيات مصرية
  {n:"كشري",k:760,t:["كشري","كشري","kushary","kushari"]},
  {n:"مكرونة",k:220,t:["مكرونة","معكرونة","مكرونه","pasta","macaroni"]},
  {n:"أرز",k:130,t:["رز","ارز","ريز","rice"]},
  {n:"فول مدمس",k:170,t:["فول","فول مدمس","فول","beans"]},
  {n:"طعمية",k:170,t:["طعمية","فلافل","طعميه","falafel"]},
  {n:"بيض",k:78,t:["بيضة","بيض","بيضه","egg"]},
  {n:"فراخ مشوية",k:165,t:["فراخ","فرخة","دجاج","chicken"]},
  {n:"لحم بقري",k:250,t:["لحمة","لحم","لحمه","beef","meat"]},
  {n:"سمك",k:130,t:["سمك","سمكة","سمكه","fish"]},
  {n:"خبز بلدي",k:150,t:["عيش","خبز","رغيف","bread"]},
  {n:"خبز فينو",k:85,t:["فينو","fino"]},
  {n:"محشي ورق عنب",k:85,t:["محشي","ورق عنب","dolma"]},
  {n:"ملوخية",k:60,t:["ملوخية","ملوخيه","molokhia"]},
  {n:"كفتة",k:280,t:["كفتة","كفته","kofta"]},
  {n:"شاورما",k:450,t:["شاورما","شورما","shawarma"]},
  {n:"برجر",k:520,t:["برجر","برغر","burger"]},
  {n:"بيتزا",k:285,t:["بيتزا","بتزا","pizza"]},
  {n:"بطاطس محمرة",k:312,t:["بطاطس","محمرة","فرايز","chips","fries"]},
  // بروتينات
  {n:"فول مدمس",k:170,t:["فول","فول مدمس","beans"]},
  {n:"طعمية",k:85,t:["طعمية","فلافل","falafel"]},
  {n:"بيضة مسلوقة",k:78,t:["بيضة","بيض مسلوق","egg"]},
  {n:"بيضة مقلية",k:95,t:["بيض مقلي","بيضة مقلية"]},
  {n:"فراخ مشوية",k:165,t:["فراخ","دجاج","chicken"]},
  {n:"لحمة بقري",k:250,t:["لحمة","لحم","beef"]},
  {n:"كفتة",k:280,t:["كفتة","kofta"]},
  {n:"سمك مشوي",k:130,t:["سمك","fish"]},
  {n:"شاورما فراخ",k:450,t:["شاورما","شورما","shawarma"]},
  // وجبات سريعة
  {n:"برجر",k:520,t:["برجر","برغر","burger"]},
  {n:"بيتزا شريحة",k:285,t:["بيتزا","بتزا","pizza"]},
  {n:"بطاطس محمرة",k:312,t:["بطاطس","محمرة","chips","fries"]},
  
  // فواكه
 {n:"تفاحة",k:95,t:["تفاح","تفاحة","apple"]},
  {n:"موزة",k:105,t:["موز","موزة","banana"]},
  {n:"برتقانة",k:62,t:["برتقان","برتقالة","orange"]},
  {n:"مانجو",k:99,t:["مانجو","مانجا","mango"]},
  {n:"عنب",k:69,t:["عنب","grape"]},
  {n:"فراولة",k:33,t:["فراولة","strawberry"]},
  {n:"بطيخ",k:30,t:["بطيخ","watermelon"]},
  {n:"كمثرى",k:57,t:["كمثرى","إجاص","pear"]},
  {n:"خوخ",k:39,t:["خوخ","peach"]},
  {n:"مشمش",k:17,t:["مشمش","apricot"]},
  {n:"يوسفي",k:47,t:["يوسفي","mandarin"]},
  {n:"جوافة",k:68,t:["جوافة","guava"]},
  {n:"رمان",k:83,t:["رمان","pomegranate"]},
  {n:"كيوي",k:42,t:["كيوي","kiwi"]},
  {n:"بلح",k:20,t:["بلح","تمر","dates"]},
  // خضروات
  {n:"سلطة خضراء",k:35,t:["سلطة","salad"]},
  {n:"طماطم",k:22,t:["طماطم","طماطة","قوطة","tomato"]},
  {n:"خيار",k:16,t:["خيار","cucumber"]},
  {n:"جزر",k:41,t:["جزر","carrot"]},
  {n:"خس",k:14,t:["خس","lettuce"]},
  {n:"فلفل",k:31,t:["فلفل","pepper"]},
  {n:"بطاطس",k:87,t:["بطاطس","potato"]},
  {n:"كوسة",k:17,t:["كوسة","zucchini"]},
  {n:"باذنجان",k:25,t:["باذنجان","بتنجان","eggplant"]},
  {n:"بروكلي",k:34,t:["بروكلي","broccoli"]},
  // مشروبات ساخنة
  {n:"شاي",k:2,t:["شاي","tea"]},
  {n:"شاي بسكر",k:18,t:["شاي بسكر","شاي محلى"]},
  {n:"شاي بحليب",k:35,t:["شاي حليب","شاي باللبن"]},
  {n:"قهوة",k:2,t:["قهوة","coffee"]},
  {n:"قهوة بحليب",k:38,t:["قهوة حليب","كوفي لاتيه"]},
  {n:"نسكافيه",k:55,t:["نسكافيه","nescafe"]},
  {n:"كابتشينو",k:80,t:["كابتشينو","cappuccino"]},
  {n:"كاكاو",k:110,t:["كاكاو","شوكولاتة ساخنة","cocoa"]},
  // مشروبات باردة
  {n:"ماء",k:0,t:["ماء","مية","water"]},
  {n:"كوب عصير برتقان",k:112,t:["عصير برتقان","عصير برتقال","orange juice"]},
  {n:"كوب عصير تفاح",k:114,t:["عصير تفاح","apple juice"]},
  {n:"كوب عصير مانجو",k:128,t:["عصير مانجو","mango juice"]},
  {n:"كوب عصير جوافة",k:94,t:["عصير جوافة"]},
  {n:"كوب عصير قصب",k:180,t:["عصير قصب","قصب"]},
  {n:"كوب عصير ليمون",k:60,t:["عصير ليمون","ليموناضة","lemonade"]},
  {n:"كوكاكولا",k:140,t:["كوكا","كولا","pepsi","cola","بيبسي"]},
  {n:"سفن اب",k:140,t:["سفن اب","seven up","sprite"]},
  {n:"ميراندا",k:145,t:["ميراندا","miranda"]},
  {n:"حليب كامل الدسم",k:150,t:["لبن","حليب","milk"]},
  {n:"حليب منزوع الدسم",k:83,t:["لبن خالي","حليب خالي"]},
  {n:"زبادي",k:59,t:["زبادي","يوغرت","yogurt"]},
   // حلويات
  {n:"كنافة",k:350,t:["كنافة","kunafa"]},
  {n:"بسبوسة",k:320,t:["بسبوسة","basbousa"]},
  {n:"بقلاوة",k:330,t:["بقلاوة","baklava"]},
  {n:"شوكولاتة",k:235,t:["شوكولاتة","chocolate"]},
  {n:"آيس كريم",k:207,t:["ايس كريم","جيلاتي","ice cream"]},
  {n:"كيك",k:257,t:["كيك","كيكة","cake"]},
  {n:"دونات",k:290,t:["دونات","دوناتس","donut"]},
  // وجبات سريعة إضافية
  {n:"دجاج مقرمش",k:480,t:["دجاج كرسبي","crispy chicken"]},
  {n:"تشيكن ناجتس",k:280,t:["ناجتس","nuggets"]},
  {n:"هوت دوج",k:290,t:["هوت دوج","hot dog"]},
  {n:"ساندوتش سمك",k:380,t:["فيش برجر","fish sandwich"]},
  {n:"تاكو",k:210,t:["تاكو","taco"]},
  {n:"بوريتو",k:510,t:["بوريتو","burrito"]},
  {n:"ناتشوز",k:346,t:["ناتشوز","nachos"]},
// عصائر إضافية
  {n:"عصير فراولة",k:90,t:["عصير فراوله","strawberry juice"]},
  {n:"عصير كوكتيل",k:110,t:["كوكتيل","عصير مشكل"]},
  {n:"عصير موز باللبن",k:190,t:["موز بلبن","banana milk"]},
  {n:"عصير أفوكادو",k:234,t:["عصير افوكادو","avocado juice"]},
  {n:"سموزي",k:150,t:["سموزي","smoothie"]},
  {n:"ميلك شيك فانيليا",k:350,t:["ميلك شيك","milkshake"]},
  {n:"ميلك شيك شوكولاتة",k:390,t:["شيك شوكولاته"]},
  {n:"فرابتشينو",k:240,t:["فرابتشينو","frappuccino"]},
  // مشروبات ساخنة إضافية
  {n:"قهوة تركي",k:5,t:["قهوة تركية","turkish coffee"]},
  {n:"شاي أخضر",k:2,t:["شاي اخضر","green tea"]},
  {n:"شاي أحمر",k:2,t:["شاي احمر","black tea"]},
  {n:"ينسون",k:12,t:["ينسون","يانسون","anise"]},
  {n:"كركديه",k:15,t:["كركديه","كركدية","hibiscus"]},
  {n:"قرفة",k:19,t:["قرفة","cinnamon"]},
  {n:"حلبة",k:36,t:["حلبة","حلبه","fenugreek"]},
  {n:"زنجبيل",k:20,t:["زنجبيل","ginger"]},
  // حلويات عالمية إضافية
  {n:"براونيز",k:466,t:["براونيز","brownies"]},
  {n:"كوكيز",k:140,t:["كوكيز","cookies","بسكويت"]},
  {n:"مافن",k:290,t:["مافن","muffin"]},
  {n:"كب كيك",k:305,t:["كب كيك","cupcake"]},
  {n:"تيراميسو",k:240,t:["تيراميسو","tiramisu"]},
  {n:"بان كيك",k:227,t:["بان كيك","pancake"]},
  {n:"وافل",k:291,t:["وافل","waffle"]},
  {n:"كريب",k:112,t:["كريب","crepe"]},
  {n:"فطيرة تفاح",k:237,t:["فطيرة تفاح","apple pie"]},
  // مقبلات إضافية
  {n:"جبنة حلومي مشوية",k:280,t:["حلومي","halloumi"]},
  {n:"بطاطا ودجز",k:240,t:["ودجز","wedges","بطاطا ودجز"]},
  {n:"أصابع موزاريلا",k:280,t:["موزاريلا ستيكس","mozzarella sticks"]},
  {n:"بصل مقلي حلقات",k:310,t:["onion rings","حلقات بصل"]},
  {n:"كول سلو",k:150,t:["كول سلو","coleslaw"]},
   // أكلات آسيوية
  {n:"سوشي",k:140,t:["سوشي","sushi"]},
  {n:"رامن",k:380,t:["رامن","ramen","نودلز"]},
  {n:"تشاو مين",k:400,t:["تشاو مين","chow mein"]},
  {n:"دجاج كونغ باو",k:360,t:["كونج باو","kung pao"]},
  {n:"كاري دجاج",k:340,t:["كاري","curry"]},
  {n:"بيض مقلي",k:95,t:["بيضة مقليه","fried egg"]},
   // مكسرات
  {n:"لوز",k:164,t:["لوز","almond"]},
  {n:"فستق",k:159,t:["فستق","pistachio"]},
  {n:"كاجو",k:157,t:["كاجو","cashew"]},
  {n:"فول سوداني",k:161,t:["فول سوداني","peanut"]},
  {n:"جوز",k:185,t:["جوز","عين جمل","walnut"]},
  {n:"بندق",k:178,t:["بندق","hazelnut"]},
  {n:"سوداني محمص",k:166,t:["سوداني","فستق سوداني"]},
  
  // معجنات وحلويات مصرية
  {n:"فطير مشلتت",k:450,t:["فطير","مشلتت","فطير مشلتت"]},
  {n:"سمبوسك",k:180,t:["سمبوسك","سمبوسة","sambousek"]},
  {n:"غريبة",k:120,t:["غريبة","كعك غريبة"]},
  {n:"بيتي فور",k:95,t:["بيتي فور","petit four"]},
  {n:"لقمة القاضي",k:75,t:["لقمة القاضي","عوامة","لقيمات"]},
  {n:"زلابية",k:280,t:["زلابية","مشبك"]},
  {n:"أم علي",k:380,t:["ام علي","om ali"]},
  {n:"مهلبية",k:150,t:["مهلبية","مهلبيه"]},
  {n:"أرز بلبن",k:160,t:["رز بلبن","ارز باللبن","rice pudding"]},
  {n:"بودينج",k:140,t:["بودينج","بودنج","pudding"]},
  {n:"جيلي",k:80,t:["جيلي","جيلاتين","jelly"]},
  {n:"كريم كراميل",k:200,t:["كريم كراميل","creme caramel"]},
  {n:"تشيز كيك",k:320,t:["تشيز كيك","cheesecake"]},
  
  // أكلات مصرية شعبية
  {n:"فول بالزيت",k:220,t:["فول بزيت","فول مصري"]},
  {n:"فلافل ساندوتش",k:320,t:["فلافل ساندوتش","ساندوتش فلافل"]},
  {n:"كباب",k:310,t:["كباب","لحم مشوي","kebab"]},
  {n:"حواوشي",k:380,t:["حواوشي","hawawshi"]},
  {n:"فتة",k:420,t:["فتة","فته"]},
  {n:"مسقعة",k:180,t:["مسقعة","مساقعة"]},
  {n:"بامية",k:95,t:["بامية","بامياه"]},
  {n:"فاصوليا",k:110,t:["فاصوليا","فاصوليه","لوبيا"]},
  {n:"كوارع",k:290,t:["كوارع","ممبار"]},
  {n:"ممبار",k:340,t:["ممبار","mombar"]},
  {n:"كبدة اسكندراني",k:260,t:["كبدة","كبده","liver"]},
  {n:"شكشوكة",k:190,t:["شكشوكة","شكشوكه","بيض بالطماطم"]},
  
  // أرز ومكرونات
  {n:"أرز أبيض مطبوخ",k:130,t:["رز ابيض","ارز مطبوخ"]},
  {n:"أرز بسمتي",k:120,t:["رز بسمتي","basmati"]},
  {n:"مكرونة بالصلصة",k:280,t:["مكرونة صلصة","باستا"]},
  {n:"مكرونة بالبشاميل",k:350,t:["مكرونة بشاميل","مكرونه فرن"]},
  {n:"لازانيا",k:380,t:["لازانيا","lasagna"]},
  {n:"سباغيتي بولونيز",k:320,t:["سباجيتي","spaghetti"]},
  
  // شوربات
  {n:"شوربة عدس",k:116,t:["شوربة عدس","شوربه عدس","lentil soup"]},
  {n:"شوربة خضار",k:67,t:["شوربة خضار","vegetable soup"]},
  {n:"شوربة فراخ",k:86,t:["شوربة فراخ","chicken soup"]},
  {n:"شوربة لحم",k:125,t:["شوربة لحم","beef soup"]},
  {n:"شوربة طماطم",k:74,t:["شوربة طماطم","tomato soup"]},
  {n:"شوربة مشروم",k:95,t:["شوربة مشروم","mushroom soup"]},
  
  // أكلات خليجية
  {n:"كبسة",k:450,t:["كبسة","كبسه","kabsa"]},
  {n:"مندي",k:480,t:["مندي","mandi"]},
  {n:"مظبي",k:460,t:["مظبي","madhbi"]},
  {n:"مرقوق",k:380,t:["مرقوق","markouk"]},
  {n:"جريش",k:220,t:["جريش","jareesh"]},
  {n:"هريس",k:190,t:["هريس","harees"]},
  {n:"لقيمات",k:75,t:["لقيمات","luqaimat"]},
  {n:"بلاليط",k:340,t:["بلاليط","balaleet"]},
  
  // أكلات شامية
  {n:"كبة",k:280,t:["كبة","kibbeh"]},
  {n:"محاشي",k:220,t:["محاشي","محشي","dolma"]},
  {n:"ورق عنب محشي",k:85,t:["ورق عنب","محشي ورق عنب"]},
  {n:"كبة نية",k:310,t:["كبة نيه","كبه نيه"]},
  {n:"فتوش",k:120,t:["فتوش","فتوشة","fattoush"]},
  {n:"تبولة",k:90,t:["تبولة","تبوله","tabbouleh"]},
  {n:"حمص",k:166,t:["حمص","حمص بطحينة","hummus"]},
  {n:"متبل",k:110,t:["متبل","بابا غنوج","muttabal"]},
  {n:"فلافل",k:85,t:["فلافل سوري","فلافل شامي"]},
  {n:"شاورما لحم",k:480,t:["شاورما لحمة","beef shawarma"]},
  {n:"منسف",k:520,t:["منسف","mansaf"]},
  
  // أكلات تركية ويونانية
  {n:"شيش طاووق",k:310,t:["شيش طاووق","shish tawook"]},
  {n:"دونر كباب",k:450,t:["دونر","doner","دونر كباب"]},
  {n:"سمبوسة",k:180,t:["سمبوسه لحم","سمبوسة جبن"]},
  {n:"يالانجي",k:95,t:["يالانجي","ورق عنب بارد"]},
  // وجبات صحية
  {n:"سلطة يونانية",k:110,t:["سلطة يونانيه","greek salad"]},
  {n:"سلطة سيزر",k:180,t:["سلطة سيزر","caesar salad"]},
  {n:"سلطة تونة",k:190,t:["سلطة تونه","tuna salad"]},
  {n:"كينوا مطبوخة",k:120,t:["كينوا","quinoa"]},
  {n:"أفوكادو توست",k:250,t:["افوكادو توست","avocado toast"]},
  {n:"بيض مسلوق",k:78,t:["بيضة مسلوقه","boiled egg"]},
  {n:"صدر دجاج مشوي",k:165,t:["صدر فراخ","grilled chicken breast"]},
  {n:"سلمون مشوي",k:206,t:["سلمون","salmon"]},
  {n:"تونة معلبة",k:116,t:["تونه","canned tuna"]},
  {n:"جمبري مشوي",k:99,t:["جمبري","قريدس","shrimp"]},
  // ════════ 🍗 فراخ بطرق طبخ مختلفة ════════
  {n:"فراخ بانيه مقلية",k:320,t:["فراخ بانيه","بانيه مقلي","دجاج بانيه مقلي"]},
  {n:"فراخ بانيه إير فراير",k:220,t:["بانيه اير فراير","بانيه صحي","air fryer chicken"]},
  {n:"فراخ بانيه فرن",k:250,t:["بانيه فرن","بانيه مشوي"]},
  {n:"فراخ مشوية بالفرن",k:165,t:["فراخ فرن","دجاج فرن مشوي"]},
  {n:"فراخ مشوية على الفحم",k:185,t:["فراخ فحم","دجاج مشوي فحم","bbq chicken"]},
  {n:"فراخ بالكاري",k:280,t:["فراخ كاري","دجاج كاري","chicken curry"]},
  {n:"فراخ بالزبدة (هندي)",k:350,t:["فراخ زبدة","butter chicken","دجاج بالزبدة"]},
  {n:"فراخ تكا مسالا",k:320,t:["تكا مسالا","tikka masala","دجاج تكا"]},
  {n:"فراخ ستروجانوف",k:290,t:["ستروجانوف","stroganoff","دجاج ستروجانوف"]},
  {n:"فراخ تندوري",k:230,t:["تندوري","tandoori","دجاج تندوري"]},
  {n:"فراخ بروستد",k:380,t:["بروستد","broasted","دجاج بروستد"]},
  {n:"فراخ كنتاكي",k:400,t:["كنتاكي","kfc","دجاج كنتاكي"]},
  {n:"فراخ مقرمشة كورية",k:420,t:["فراخ كورية","korean fried chicken","دجاج كوري"]},
  {n:"فراخ بالبرتقال (صيني)",k:340,t:["فراخ برتقال","orange chicken","دجاج برتقال"]},
  {n:"فراخ حلو حار",k:360,t:["sweet chili chicken","فراخ حلو وحار"]},
  {n:"فراخ بالعسل والخردل",k:310,t:["honey mustard chicken","فراخ عسل"]},
  {n:"فراخ بالباربكيو",k:290,t:["فراخ باربكيو","bbq chicken","دجاج شواء"]},
  {n:"فراخ بالليمون والثوم",k:210,t:["فراخ ليمون","lemon garlic chicken"]},
  {n:"فراخ سويت أند ساور",k:350,t:["sweet and sour chicken","حلو وحامض"]},
  {n:"فراخ تيرياكي",k:280,t:["تيرياكي","teriyaki chicken","دجاج ترياكي"]},
  {n:"فراخ بالفلفل الأسود",k:240,t:["black pepper chicken","فراخ فلفل اسود"]},
  {n:"فراخ كاجو (صيني)",k:380,t:["فراخ كاجو","cashew chicken"]},
  {n:"فراخ كونغ باو (صيني)",k:360,t:["كونغ باو فراخ","kung pao"]},
  {n:"فراخ جنرال تاو",k:385,t:["جنرال تاو","general tso","دجاج جنرال"]},
  {n:"فراخ سيسلر",k:340,t:["سيسلر","sizzler","دجاج سيسلر"]},
  {n:"فراخ بالكريمة والمشروم",k:320,t:["فراخ كريمة","creamy mushroom chicken"]},
  {n:"فراخ بالجبنة (فرن)",k:380,t:["فراخ جبنة","cheesy chicken"]},
  {n:"فراخ محشية أرز",k:420,t:["فراخ محشيه","stuffed chicken"]},
  {n:"فراخ رول مقلي",k:310,t:["فراخ رول","chicken roll","رولات فراخ"]},
  {n:"فراخ رول إير فراير",k:240,t:["رول اير فراير","healthy chicken roll"]},
  {n:"أجنحة فراخ مقرمشة",k:290,t:["اجنحة فراخ","wings","chicken wings"]},
  {n:"أجنحة بافلو",k:320,t:["بافلو وينجز","buffalo wings","اجنحة بافلو"]},
  {n:"بوب كورن تشيكن",k:350,t:["بوب كورن","popcorn chicken"]},
  {n:"تندر فراخ مقلي",k:340,t:["تندر","chicken tenders","strips"]},
  {n:"تندر فراخ إير فراير",k:250,t:["تندر صحي","air fryer tenders"]},
  
  // ════════ 🥩 لحوم بطرق مختلفة ════════
  {n:"لحم بقري مشوي",k:250,t:["لحم مشوي","grilled beef","لحمة مشوية"]},
  {n:"لحم بالفرن",k:280,t:["لحم فرن","roast beef"]},
  {n:"لحم ستيك مشوي",k:271,t:["ستيك","steak","شريحة لحم"]},
  {n:"لحم ريب آي",k:310,t:["ريب اي","ribeye","ريب"]},
  {n:"لحم فيليه",k:227,t:["فيليه","filet mignon","لحم فيليه"]},
  {n:"لحم سرلوين",k:243,t:["سيرلوين","sirloin"]},
  {n:"لحم تي بون",k:294,t:["تي بون","t-bone"]},
  {n:"برجر لحم مشوي",k:295,t:["برجر مشوي","grilled burger","همبرجر صحي"]},
  {n:"برجر لحم مقلي",k:520,t:["برجر مقلي","fried burger"]},
  {n:"لحم بالبصل والفلفل",k:290,t:["لحم بصل","beef and peppers"]},
  {n:"لحم مونجولي",k:380,t:["مونجولي بيف","mongolian beef"]},
  {n:"لحم بروكلي (صيني)",k:310,t:["beef broccoli","لحم بروكلي"]},
  {n:"لحم بالفلفل الأسود",k:320,t:["black pepper beef","لحم فلفل"]},
  {n:"لحم ستروجانوف",k:340,t:["beef stroganoff","ستروجانوف لحم"]},
  {n:"لحم بالكاري",k:360,t:["beef curry","كاري لحم"]},
  {n:"لحم ساتيه",k:280,t:["ساتيه","satay","سيخ لحم"]},
  {n:"لحم تاكو",k:240,t:["beef taco","تاكو لحم"]},
  {n:"كفتة مشوية",k:280,t:["كفتة مشويه","grilled kofta"]},
  {n:"كفتة بالفرن",k:260,t:["كفتة فرن","baked kofta"]},
  {n:"كفتة مقلية",k:340,t:["كفتة مقليه","fried kofta"]},
  {n:"كفتة بالطحينة",k:320,t:["كفتة طحينة","kofta with tahini"]},
  {n:"كبدة مقلية",k:260,t:["كبدة مقليه","fried liver"]},
  {n:"كبدة بالبصل",k:240,t:["كبدة بصل","liver with onions"]},
  
  // ════════ 🐟 أسماك بأنواع وطرق طبخ ════════
  {n:"سمك بلطي مقلي",k:220,t:["بلطي مقلي","fried tilapia","بلطي"]},
  {n:"سمك بلطي مشوي",k:130,t:["بلطي مشوي","grilled tilapia"]},
  {n:"سمك بلطي بالفرن",k:150,t:["بلطي فرن","baked tilapia"]},
  {n:"سمك بوري مشوي",k:180,t:["بوري","بوري مشوي","mullet"]},
  {n:"سمك دنيس مشوي",k:145,t:["دنيس","sea bream","دينيس"]},
  {n:"سمك قاروص مشوي",k:155,t:["قاروص","sea bass","لوت"]},
  {n:"سمك مرجان مشوي",k:135,t:["مرجان","red snapper"]},
  {n:"سمك سلمون مشوي",k:206,t:["سلمون مشوي","grilled salmon"]},
  {n:"سمك سلمون بالفرن",k:240,t:["سلمون فرن","baked salmon"]},
  {n:"سمك سلمون مدخن",k:117,t:["سلمون مدخن","smoked salmon"]},
  {n:"سمك تونة طازجة مشوية",k:130,t:["تونة طازجة","tuna steak"]},
  {n:"سمك فيليه مقلي",k:280,t:["فيليه سمك مقلي","fried fish fillet"]},
  {n:"سمك فيليه إير فراير",k:180,t:["فيليه اير فراير","air fryer fish"]},
  {n:"سمك بالزبدة والليمون",k:220,t:["سمك زبدة","lemon butter fish"]},
  {n:"سمك بالكاري",k:250,t:["fish curry","كاري سمك"]},
  {n:"سمك صيادية",k:320,t:["صيادية","صياديه","sayadieh"]},
  {n:"سمك بالطحينة",k:280,t:["سمك طحينة","fish tahini"]},
  {n:"سمك مشوي بالفرن بالخضار",k:210,t:["سمك خضار فرن"]},
  {n:"سمك ماكريل مشوي",k:190,t:["ماكريل","mackerel"]},
  {n:"سمك هامور مشوي",k:110,t:["هامور","hamour","grouper"]},
  {n:"سمك سبيط مقلي",k:260,t:["سبيط","calamari","كاليماري"]},
  {n:"سمك سبيط مشوي",k:175,t:["سبيط مشوي","grilled squid"]},
  {n:"جمبري مقلي",k:240,t:["جمبري مقلي","fried shrimp"]},
  {n:"جمبري بالثوم والزبدة",k:210,t:["جمبري ثوم","garlic butter shrimp"]},
  {n:"جمبري بالكاري",k:230,t:["shrimp curry","كاري جمبري"]},
  {n:"جمبري كرسبي",k:310,t:["جمبري مقرمش","crispy shrimp"]},
  {n:"كابوريا مسلوقة",k:97,t:["كابوريا","سلطعون","crab"]},
  {n:"استاكوزا مشوية",k:127,t:["استاكوزا","لوبستر","lobster"]},
  {n:"بلح بحر مطبوخ",k:172,t:["بلح البحر","mussels"]},
  {n:"محار",k:69,t:["محار","oysters"]},
  {n:"فيش آند تشيبس",k:480,t:["fish and chips","سمك بطاطس"]},
  {n:"شوربة سي فود",k:140,t:["شوربة سي فود","seafood soup"]},
  {n:"باييلا سي فود",k:380,t:["بايلا","paella","ارز سي فود"]},
  {n:"سوشي سلمون",k:145,t:["سوشي سلمون","salmon sushi"]},
  {n:"سوشي تونة",k:140,t:["سوشي تونة","tuna sushi"]},
  {n:"ساشيمي",k:100,t:["ساشيمي","sashimi","سمك نيء"]},
  
  // ════════ 🍖 لحم ضاني وماعز ════════
  {n:"لحم ضاني مشوي",k:294,t:["لحم ضاني","لحم خروف","lamb"]},
  {n:"ريش ضاني مشوية",k:360,t:["ريش ضاني","lamb chops","ريش خروف"]},
  {n:"لحم ضاني بالفرن",k:320,t:["ضاني فرن","roasted lamb"]},
  {n:"شاورما ضاني",k:350,t:["شاورما لحم ضاني"]},
  {n:"لحم ماعز مطبوخ",k:270,t:["لحم ماعز","goat meat"]},
  {n:"كبسة لحم ضاني",k:480,t:["كبسة ضاني","lamb kabsa"]},
  {n:"مندي لحم ضاني",k:510,t:["مندي ضاني","lamb mandi"]},
  {n:"مرقة لحم ضاني",k:340,t:["مرقة ضاني","lamb stew"]},
  
  // ════════ 🦃 ديك رومي وحمام ════════
  {n:"ديك رومي مشوي",k:189,t:["ديك رومي","تركي","turkey"]},
  {n:"صدر ديك رومي",k:135,t:["صدر تركي","turkey breast"]},
  {n:"برجر ديك رومي",k:200,t:["برجر تركي","turkey burger"]},
  {n:"حمام محشي",k:240,t:["حمام","حمام محشي","stuffed pigeon"]},
  {n:"حمام مشوي",k:210,t:["حمام مشوي","grilled pigeon"]},
  {n:"فري (سمان) محشي",k:180,t:["فري","سمان","quail"]},
  
  // ════════ 🥚 بيض بطرق إبداعية ════════
  {n:"بيض عيون مقلي",k:90,t:["بيض عيون","sunny side up"]},
  {n:"بيض مخفوق",k:140,t:["بيض مخفوق","scrambled eggs"]},
  {n:"أومليت سادة",k:154,t:["اومليت","omelet","عجة"]},
  {n:"أومليت بالجبنة",k:220,t:["اومليت جبنة","cheese omelet"]},
  {n:"أومليت بالخضار",k:180,t:["اومليت خضار","veggie omelet"]},
  {n:"أومليت سبانخ",k:190,t:["اومليت سبانخ","spinach omelet"]},
  {n:"بيض بندكت",k:312,t:["بيض بندكت","eggs benedict"]},
  {n:"فريتاتا",k:210,t:["فريتاتا","frittata"]},
  {n:"بيض بوتشد",k:140,t:["بيض بوتشد","poached eggs"]},
  {n:"بيض بالطماطم (شكشوكة)",k:190,t:["شكشوكه","shakshuka"]},
  {n:"بيض بالسجق",k:280,t:["بيض سجق","eggs and sausage"]},
  {n:"بيض بالبسطرمة",k:240,t:["بيض بسطرمة","eggs and pastrami"]},
  {n:"بيض بالجبنة الفيتا",k:200,t:["بيض فيتا","eggs with feta"]},
  {n:"بيض ديفيلد",k:130,t:["deviled eggs","بيض محشي"]},
  {n:"كيش",k:320,t:["كيش","quiche","فطيرة بيض"]},
  
  // ════════ 🍕 بيتزا بأنواعها ════════
  {n:"بيتزا مارجريتا",k:250,t:["مارجريتا","margherita"]},
  {n:"بيتزا بيبروني",k:298,t:["بيبروني","pepperoni"]},
  {n:"بيتزا دجاج باربكيو",k:310,t:["بيتزا bbq","bbq chicken pizza"]},
  {n:"بيتزا سي فود",k:280,t:["بيتزا سي فود","seafood pizza"]},
  {n:"بيتزا خضار",k:235,t:["بيتزا خضروات","veggie pizza"]},
  {n:"بيتزا لحم",k:315,t:["بيتزا لحمة","meat pizza"]},
  {n:"بيتزا أربع أجبان",k:340,t:["four cheese pizza","بيتزا جبن"]},
  {n:"بيتزا هاواي",k:265,t:["هاواي","hawaiian pizza","اناناس"]},
  {n:"بيتزا كالزوني",k:380,t:["كالزوني","calzone"]},
  
  // ════════ 🌮 أكلات مكسيكية ════════
  {n:"بوريتو دجاج",k:480,t:["بوريتو فراخ","chicken burrito"]},
  {n:"بوريتو لحم",k:540,t:["بوريتو لحمة","beef burrito"]},
  {n:"كيساديلا دجاج",k:380,t:["كيساديلا","quesadilla"]},
  {n:"إنتشيلادا",k:320,t:["انتشيلادا","enchilada"]},
  {n:"فاهيتا دجاج",k:290,t:["فاهيتا فراخ","chicken fajitas"]},
  {n:"فاهيتا لحم",k:330,t:["فاهيتا لحم","beef fajitas"]},
  {n:"جواكامولي",k:160,t:["جواكامولي","guacamole"]},
  {n:"سالسا",k:36,t:["سالسا","salsa"]},
  {n:"تشيميتشانجا",k:520,t:["تشيميتشانجا","chimichanga"]},
  
  // ════════ 🍝 باستا بأنواع مختلفة ════════
  {n:"باستا ألفريدو",k:520,t:["الفريدو","alfredo","فيتوتشيني"]},
  {n:"باستا كاربونارا",k:540,t:["كاربونارا","carbonara"]},
  {n:"باستا أرابياتا",k:350,t:["ارابياتا","arrabiata","حارة"]},
  {n:"باستا بيستو",k:380,t:["بيستو","pesto"]},
  {n:"باستا سي فود",k:420,t:["باستا سي فود","seafood pasta"]},
  {n:"باستا بولونيز",k:320,t:["بولونيز","bolognese"]},
  {n:"باستا بالجبنة",k:450,t:["mac and cheese","ماك اند تشيز"]},
  {n:"باستا بالطماطم",k:280,t:["باستا طماطم","marinara"]},
  {n:"باستا بريمافيرا",k:320,t:["بريمافيرا","primavera","خضار"]},
  {n:"لازانيا باللحم",k:380,t:["لازانيا لحم","meat lasagna"]},
  {n:"لازانيا بالخضار",k:310,t:["لازانيا خضار","veggie lasagna"]},
  {n:"رافيولي",k:340,t:["رافيولي","ravioli"]},
  {n:"تورتيليني",k:360,t:["تورتيليني","tortellini"]},
  
  // ════════ 🥘 أطباق عالمية متنوعة ════════
  {n:"برياني دجاج",k:420,t:["برياني فراخ","chicken biryani"]},
  {n:"برياني لحم",k:480,t:["برياني لحم","beef biryani"]},
  {n:"كوردون بلو",k:440,t:["كوردون بلو","cordon bleu"]},
  {n:"ويلينجتون بيف",k:520,t:["ويلينجتون","beef wellington"]},
  {n:"ريزوتو",k:180,t:["ريزوتو","risotto"]},
  {n:"باييلا دجاج",k:360,t:["بايلا دجاج","chicken paella"]},
  {n:"كسكسي",k:190,t:["كسكسي","كسكس","couscous"]},
  {n:"تاجين مغربي",k:340,t:["تاجين","tagine"]},
  {n:"مسخن",k:420,t:["مسخن","musakhan"]},
  {n:"مجدرة",k:220,t:["مجدرة","mjadra"]},
  {n:"كبة لبنية",k:280,t:["كبة لبنيه","kibbeh labaniyeh"]},
  {n:"فته حمص",k:380,t:["فتة حمص","fatteh"]},
  {n:"مناقيش زعتر",k:280,t:["مناقيش","manakeesh","زعتر"]},
  {n:"لحم بعجين",k:320,t:["لحم بعجين","meat pie"]},
  {n:"صفيحة لحم",k:310,t:["صفيحة","sfiha"]},
  
  // ════════ 🍟 أطباق جانبية متنوعة ════════
  {n:"بطاطس مسلوقة",k:87,t:["بطاطس مسلوقه","boiled potato"]},
  {n:"بطاطس مهروسة",k:113,t:["بطاطس مهروسه","mashed potato","بوريه"]},
  {n:"بطاطس بالفرن",k:93,t:["بطاطس فرن","baked potato"]},
  {n:"بطاطس ودجز فرن",k:180,t:["ودجز فرن","baked wedges"]},
  {n:"حلقات بصل مقرمشة",k:310,t:["onion rings","حلقات بصل"]},
  {n:"فاصوليا خضراء بالزيت",k:90,t:["فاصوليا خضرا","green beans"]},
  {n:"بازلاء بالجزر",k:80,t:["بازلاء جزر","peas and carrots"]},
  {n:"ذرة مسلوقة",k:96,t:["ذرة","corn","ذره"]},
  {n:"أرز بالخلطة",k:210,t:["رز بخلطة","seasoned rice"]},
  {n:"أرز بالزعفران",k:180,t:["رز زعفران","saffron rice"]},
  {n:"أرز بالمكسرات",k:250,t:["رز مكسرات","rice with nuts"]},
  {n:"كينوا بالخضار",k:170,t:["كينوا خضار","quinoa with veggies"]},
  {n:"برغل مطبوخ",k:83,t:["برغل","bulgur"]},
  {n:"حمص بالطحينة",k:166,t:["حمص","hummus"]},
  {n:"متبل باذنجان",k:110,t:["متبل","baba ghanoush"]},
  {n:"لبنة بالثوم",k:95,t:["لبنه ثوم","labneh with garlic"]},
  {n:"زيتون",k:115,t:["زيتون","olives"]},
  {n:"مخلل مشكل",k:11,t:["مخلل","pickles"]},
  {n:"جرجير",k:5,t:["جرجير","arugula","rocket"]},
  {n:"خيار بالزبادي",k:47,t:["خيار زبادي","cucumber yogurt","تزاتزيكي"]},
  
  // ════════ 🍰 حلويات إضافية إبداعية ════════
  {n:"تشورو",k:312,t:["تشورو","churros"]},
  {n:"كريب نوتيلا",k:380,t:["كريب نوتيلا","nutella crepe"]},
  {n:"وافل بالآيس كريم",k:450,t:["وافل ايس كريم","waffle ice cream"]},
  {n:"بان كيك بالعسل",k:280,t:["بان كيك عسل","honey pancakes"]},
  {n:"فرينش توست",k:250,t:["فرينش توست","french toast"]},
  {n:"سينابون",k:880,t:["سينابون","cinnabon"]},
  {n:"دونات جيلي",k:310,t:["دونات جيلي","jelly donut"]},
  {n:"دونات شوكولاتة",k:340,t:["دونات شوكولاته","chocolate donut"]},
  {n:"كروسان سادة",k:231,t:["كروسان","croissant"]},
  {n:"كروسان بالجبنة",k:280,t:["كروسان جبنة","cheese croissant"]},
  {n:"كروسان بالشوكولاتة",k:320,t:["كروسان شوكولاته","chocolate croissant"]},
  {n:"ماكرون",k:90,t:["ماكرون","macarons"]},
  {n:"إكلير",k:262,t:["ايكلير","eclair"]},
  {n:"بروفيترول",k:180,t:["بروفيترول","profiterole"]},
  {n:"ميل فاي",k:340,t:["ميل فاي","mille-feuille"]},
  {n:"تارت فواكه",k:220,t:["تارت","fruit tart"]},
  {n:"موس شوكولاتة",k:310,t:["موس","chocolate mousse"]},
  // ألبان وجبن
  {n:"جبنة بيضاء",k:100,t:["جبنة","جبنه","cheese"]},
  {n:"جبنة شيدر",k:113,t:["شيدر","cheddar"]},
  {n:"جبنة موتزاريلا",k:85,t:["موتزاريلا","mozzarella"]},
  {n:"جبنة قريش",k:98,t:["قريش"]},
  {n:"لبنة",k:79,t:["لبنة","labneh"]},
  // إضافات
  {n:"معلقة سكر",k:16,t:["سكر","sugar"]},
  {n:"معلقة عسل",k:64,t:["عسل","honey"]},
  {n:"معلقة زيت",k:120,t:["زيت","oil"]},
  {n:"معلقة زبدة",k:102,t:["زبدة","سمنة","butter"]},
  {n:"معلقة مربى",k:56,t:["مربى","jam"]},
  {n:"معلقة مايونيز",k:94,t:["مايونيز","mayo"]},
  {n:"معلقة كاتشب",k:15,t:["كاتشب","ketchup"]},
  
  // مكسرات
  {n:"لوز",k:164,t:["لوز","almond"]},
  {n:"فستق",k:159,t:["فستق","pistachio"]},
  {n:"كاجو",k:157,t:["كاجو","cashew"]},
  {n:"فول سوداني",k:161,t:["فول سوداني","peanut"]}
];

// توليد قاعدة بيانات أكبر
const variants = [
  {p:"طبق",m:2.5},{p:"صحن",m:2.5},{p:"طبق كبير",m:3.5},{p:"طبق صغير",m:1.5},
  {p:"كوب",m:1},{p:"كوباية",m:1},{p:"كأس",m:1},
  {p:"معلقة",m:0.15},{p:"معلقتين",m:0.3},{p:"ملعقة",m:0.15},
  {p:"حبة",m:1},{p:"حبتين",m:2},{p:"قطعة",m:1},{p:"قطعتين",m:2},
  {p:"نص",m:0.5},{p:"ربع",m:0.25},{p:"تلت",m:0.33},
  {p:"100 جرام",m:0.8},{p:"200 جرام",m:1.6},{p:"50 جرام",m:0.4}
];
const quantityVariants = [
  {p:"طبق كبير",m:3},{p:"طبق",m:2},{p:"طبق صغير",m:1.3},{p:"صحن",m:2},
  {p:"كوب كبير",m:1.5},{p:"كوب",m:1},{p:"كوباية",m:1},{p:"كأس",m:1},
  {p:"معلقتين",m:2},{p:"معلقة",m:1},{p:"ملعقة",m:1},
  {p:"حبتين",m:2},{p:"حبة",m:1},{p:"قطعتين",m:2},{p:"قطعة",m:1},
  {p:"نص",m:0.5},{p:"نصف",m:0.5},{p:"ربع",m:0.25},{p:"تلت",m:0.33},
  {p:"كبير",m:1.5},{p:"صغير",m:0.7},{p:"وسط",m:1}
];

function normalizeArabic(str){
  if(!str) return '';
  return str.toLowerCase()
    .replace(/أ|إ|آ/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\u0600-\u06FFa-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ✨ دالة جديدة للبحث الذكي بالتشابه
function fuzzyMatch(keyword, query) {
  keyword = normalizeArabic(keyword);
  query = normalizeArabic(query);
  
  if (query.includes(keyword) || keyword.includes(query)) return 100;
  
  let matches = 0;
  const minLen = Math.min(keyword.length, query.length);
  
  for (let i = 0; i < minLen; i++) {
    if (keyword[i] === query[i]) matches++;
  }
  
  const similarity = (matches / Math.max(keyword.length, query.length)) * 100;
  
  if (keyword.startsWith(query.slice(0, 3)) || query.startsWith(keyword.slice(0, 3))) {
    return Math.max(similarity, 70);
  }
  
  return similarity;
}

// 🧠 دالة ذكية لفهم الجمل الطبيعية
function extractSymptoms(query) {
  const q = normalizeArabic(query);
  const symptoms = [];
  
  // 🎯 أنماط الأعراض الشائعة
  const patterns = {
    // الألم
    pain: ["وجع", "الم", "يوجع","وجعني","بيوجع", "يولم", "موجوع", "مولوم", "حارق", "واجع"],
    // الصداع
    headache: ["راس", "راسي", "دماغ", "صداع", "شقيقة", "راس وجعان"],
    // البطن
    stomach: ["بطن", "بطني", "معده", "معدتي", "كرش", "بطني وجعاني"],
    // الظهر
    back: ["ظهر", "ظهري", "ضهر", "ضهري", "فقرات"],
    // الحلق
    throat: ["زور", "زوري", "حلق", "حلقي", "بلعوم"],
    // السعال
    cough: ["كحه", "كحة", "سعال", "سعله", "بكح"],
    // الحمى
    fever: ["حراره", "حرارة", "سخونه", "سخونة", "حمى"],
    // الغثيان
    nausea: ["غثيان", "دوخه", "دوخة", "عايز ارجع", "نفسي ارجع"],
    // الإسهال
    diarrhea: ["اسهال", "إسهال", "بطني سايبه", "مسهل"],
    // الإمساك
    constipation: ["امساك", "إمساك", "ممساك", "مش عارف اخرج"],
    // الحكة
    itch: ["حكه", "حكة", "هرش", "حكاك"],
    // الطفح
    rash: ["طفح", "حبوب", "بقع", "بثور"],
    // التعب
    fatigue: ["تعب", "تعبان", "خمول", "كسلان", "مرهق"],
    // الدوخة
    dizzy: ["دوخه", "دوخة", "دايخ", "راسي بيدور"],
    // ضيق التنفس
    breathless: ["ضيق نفس", "مختنق", "صعوبة تنفس", "نفسي قصير"]
  };
  
  // 🔍 البحث عن الأعراض في الجملة
  for (let [symptom, keywords] of Object.entries(patterns)) {
    for (let keyword of keywords) {
      if (q.includes(keyword)) {
        symptoms.push(symptom);
        break;
      }
    }
  }
  
  return symptoms;
}

// 🎯 ربط الأعراض بالأمراض المحتملة
function symptomToDisease(symptoms) {
  const mapping = {
    headache: ["صداع_نصفي", "انفلونزا", "ضغط_دم", "جيوب_انفية"],
    stomach: ["قرحة", "قولون", "اسهال", "امساك", "حصى_مرارة"],
    back: ["خشونة", "فتاق", "حصوات"],
    throat: ["انفلونزا", "التهاب_حلق"],
    cough: ["كحة", "انفلونزا", "ربو", "حساسية"],
    fever: ["انفلونزا", "التهاب_مسالك", "جدري_الماء"],
    nausea: ["قرحة", "حصى_مرارة", "اسهال"],
    diarrhea: ["اسهال", "قولون", "التهاب_معوي"],
    constipation: ["امساك", "قولون"],
    itch: ["حساسية", "اكزيما", "صدفية", "فطريات"],
    rash: ["حساسية", "اكزيما", "صدفية", "جدري_الماء", "حب_شباب"],
    fatigue: ["انيميا", "غدة_درقية", "اكتئاب"],
    dizzy: ["ضغط_دم", "انيميا", "قلق"],
    breathless: ["ربو", "حساسية", "قلق"]
  };
  
  const diseases = new Set();
  symptoms.forEach(symptom => {
    if (mapping[symptom]) {
      mapping[symptom].forEach(disease => diseases.add(disease));
    }
  });
  
  return Array.from(diseases);
}

function smartSearch(query){
  const q = normalizeArabic(query);
  if(!q) return [];
  
  let results = [];
  foodDB.forEach(food => {
    food.t.forEach(term => {
      const t = normalizeArabic(term);
      if(t === q || t.includes(q) || q.includes(t)) {
        results.push(food);
      }
    });
  });
  
  return results.slice(0, 10);
}

function parseCalInput(input){
  input = normalizeArabic(input);
  let multiplier = 1;
  let foodName = input;
  
  const numMatch = input.match(/(\d+(?:[.,]\d+)?)/);
  if(numMatch){
    const num = parseFloat(numMatch[1].replace(',', '.'));
    multiplier *= num;
    foodName = foodName.replace(numMatch[0], '').trim();
  }
  
  return {query: foodName, multiplier};
}

function initCalories(){
  const calInput = $('calInput');
  const calResult = $('calResult');
  const calItemsList = $('calItemsList');
  
  let debounce = null;
  
  calInput.addEventListener('input', ()=> {
    clearTimeout(debounce);
    debounce = setTimeout(()=> {
      const input = calInput.value.trim();
      
      if(!input){
        calResult.innerHTML = '<p class="muted">اكتب عدة أصناف مفصولة بفاصلة...</p>';
        calItemsList.style.display = 'none';
        return;
      }
      
      const items = input.split(/،|,/).map(i => i.trim()).filter(i => i);
      
      if(items.length === 0){
        calResult.innerHTML = '<p class="muted">❌ اكتب اسم طعام صحيح</p>';
        return;
      }
      
      let totalCalories = 0;
      let itemsHTML = '';
      
      items.forEach(item => {
        const parsed = parseCalInput(item);
        const matches = smartSearch(parsed.query);
        
        if(matches.length > 0){
          const best = matches[0];
          const itemCal = Math.round(best.k * parsed.multiplier);
          totalCalories += itemCal;
          
          itemsHTML += `
            <div style="background: var(--accent-light); padding: 10px; border-radius: 10px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; border-right: 3px solid var(--accent);">
              <div>
                <strong>${best.n}</strong>
                ${parsed.multiplier !== 1 ? `<span style="color: var(--muted); font-size: 13px;">× ${parsed.multiplier.toFixed(1)}</span>` : ''}
              </div>
              <div style="font-weight: bold; color: var(--accent); font-size: 16px;">${itemCal} سعرة</div>
            </div>
          `;
        } else {
          itemsHTML += `
            <div style="background: #ffebee; padding: 10px; border-radius: 10px; margin-bottom: 8px; border-right: 3px solid #f44336;">
              <span style="color: #d32f2f;">❌ لم أجد: ${item}</span>
            </div>
          `;
        }
      });
      
      calResult.innerHTML = `
        <div style="text-align: center; margin-bottom: 15px;">
          <div style="font-size: 18px; margin-bottom: 8px; color: var(--text);">
            <strong>المجموع الكلي</strong>
          </div>
          <div class="total">${totalCalories} سعرة حرارية</div>
          <div style="font-size: 13px; color: var(--muted); margin-top: 5px;">
            ${items.length} صنف
          </div>
        </div>
      `;
      
      calItemsList.innerHTML = itemsHTML;
      calItemsList.style.display = 'block';
      
      addLog(`حساب سعرات: ${items.join(' + ')} = ${totalCalories} kcal`);
      
    }, 300);
  });
}

/* ===== EXERCISES ===== */
const exercises = {
 morning: [
    {
      name:"المشي السريع",
      desc:"تمرين كارديو خفيف لبدء اليوم بنشاط وتحفيز الدورة الدموية.",
      video:"https://www.youtube.com/embed/tVj2N6eWev0"
    },
    {
      name:"تمارين الإطالة",
      desc:"إطالة العضلات والمفاصل لتحسين المرونة وتجنب الإصابات.",
      video:"https://www.youtube.com/embed/L_xrDAtykMI"
    },
    {
      name:"تمارين الكارديو الخفيف",
      desc:"رفع معدل ضربات القلب بتمارين بسيطة مثل القفز والجري في المكان.",
      video:"https://www.youtube.com/embed/M0uO8X3_tEA"
    },
    {
      name:"اليوغا الصباحية",
      desc:"وضعيات يوغا لطيفة لتنشيط الجسم والعقل.",
      video:"https://www.youtube.com/embed/VaoV1PrYft4"
    },
    { 
      name:"تمارين الكارديو HIIT صباحي",
      desc:"10 دقائق فقط! تمارين عالية الشدة بفترات راحة قصيرة. فعالية مضاعفة.",
      benefits:"⚡ وقت قصير\n🔥 حرق عالي جداً\n💪 يستمر ساعات",
      calories:"150-200 kcal",
      video:"https://www.youtube.com/embed/M0uO8X3_tEA"
    },
    { 
      name:"الجري في المكان - 15 دقيقة",
      desc:"كارديو قوي لحرق السعرات ورفع اللياقة. ارفع الركب عالي!",
      benefits:"🔥 حرق سريع\n💨 قدرة تحمل\n🏃 لياقة عالية",
      calories:"150-200 kcal",
      video:"https://www.youtube.com/embed/5c8sLv145ko"
    },
    {
      name:"تمرين الدراجة الهوائية الثابتة",
      desc:"دراجة المنزل أو صالة الجيم. 20-30 دقيقة مقاومة متوسطة.",
      benefits:"🚴 حرق ممتاز\n🦵 تقوية أرجل\n❤️ صحة قلبية",
      calories:"200-300 kcal",
      video:"https://www.youtube.com/embed/Ek0_auNE-N4"
    },
    {
      name:"تمارين التوازن - Balance Training",
      desc:"الوقوف على رجل واحدة وتمارين توازن. مهم لكبار السن ومنع السقوط.",
      benefits:"⚖️ توازن أفضل\n🧘 استقرار جذع\n🛡️ يمنع السقوط",
      calories:"40-50 kcal",
      video:"https://www.youtube.com/embed/wz1RLw3ToFI"
    },
    { 
      name:"تمارين الذراعين بزجاجات الماء",
      desc:"استخدم زجاجتين ماء كدمبلز. تمارين باي وتراي وأكتاف. 3 مجموعات × 15.",
      benefits:"💪 ذراعين مشدودة\n🏋️ قوة عضلية\n🎯 تنحيف وتقوية",
      calories:"60-80 kcal",
      video:"https://www.youtube.com/embed/ci1TIGHAo0E"
    },
  ],
 noon: [
    {
      name:"تمارين القوة",
      desc:"تقوية العضلات باستخدام وزن الجسم - بوش أب، سكوات، لانجز.",
      video:"https://www.youtube.com/embed/IODxDxX7oi4"
    },
    {
      name:"البلانك",
      desc:"تمرين ثبات يقوي عضلات البطن والظهر والكتفين.",
      video:"https://www.youtube.com/embed/pSHjTRCQxIw"
    },
    {
      name:"تمارين البطن",
      desc:"كرنشز ورفع الأرجل لتقوية عضلات البطن.",
      video:"https://www.youtube.com/embed/1919eTCoESo"
    },
    {
      name:"السكوات",
      desc:"تمرين أساسي لتقوية الفخذين والأرداف.",
      video:"https://www.youtube.com/embed/YaXPRqUwItQ"
    },
    {
      name:"Deadlift - رفعة ميتة (وزن خفيف)",
      desc:"بزجاجات ماء أو أوزان، انحني من الورك والركب وارفع. حافظ على ظهر مستقيم. 3 × 12.",
      benefits:"💪 ظهر وأرجل\n🏋️ قوة وظيفية\n🔥 تمرين شامل",
      calories:"100-130 kcal",
      video:"https://www.youtube.com/embed/XxWcirHIwVo"
    },
    {
      name:"Wall Sit - الجلوس على الحائط",
      desc:"ظهرك على الحائط، اجلس بزاوية 90 درجة. احتفظ 30-60 ثانية. 3 مرات.",
      benefits:"🦵 قوة تحمل\n💪 فخذين حديد\n🔥 حرق عميق",
      calories:"50-70 kcal",
      video:"https://www.youtube.com/embed/y-wV4Venusw"
    },
    {
      name:"Bicycle Crunches - دراجة البطن",
      desc:"استلقي وحرك رجلين كأنك تركب دراجة مع لمس الكوع للركبة المقابلة. 3 × 20.",
      benefits:"💪 بطن جانبية\n🎯 خصر محدد\n🔥 حرق دهون",
      calories:"70-90 kcal",
      video:"https://www.youtube.com/embed/9FGilxCbdz8"
    },
    {
      name:"Triceps Dips - ديبس التراي",
      desc:"على كرسي، نزول بثني الكوع. يستهدف خلف الذراع. 3 × 12.",
      benefits:"💪 تراي مشدود\n🦾 ذراع منحوت\n🎯 شد الترهل",
      calories:"60-80 kcal",
      video:"https://www.youtube.com/embed/6kALZikXxLc"
    },
    {
      name:"Shoulder Press - ضغط كتف",
      desc:"بزجاجات ماء أو دمبلز، ارفع فوق الرأس. 3 مجموعات × 12-15.",
      benefits:"💪 أكتاف بارزة\n🏋️ قوة دفع\n⚡ عضلات واضحة",
      calories:"70-90 kcal",
      video:"https://www.youtube.com/embed/qEwKCR5JCog"
    },
    {
      name:"Mountain Climbers - متسلق الجبال",
      desc:"بوضع البلانك، بدل الركب للصدر بسرعة. 3 مجموعات × 30 ثانية.",
      benefits:"🔥 حرق شديد\n💪 كارديو وقوة\n⚡ كل الجسم",
      calories:"120-150 kcal",
      video:"https://www.youtube.com/embed/nmwgirgXLYM"
    },
    {
      name:"Superman - تمرين الظهر",
      desc:"استلقي على البطن وارفع ذراعين ورجلين معاً. احتفظ 3 ثواني. 3 مجموعات × 15.",
      benefits:"💪 ظهر قوي\n🛡️ وقاية من الديسك\n🧘 وضعية أفضل",
      calories:"50-70 kcal",
      video:"https://www.youtube.com/embed/z6PJMT2y8GQ"
    },
    {
      name:"Lunges - اللانجز (الطعن)",
      desc:"خطوة واسعة ونزول بالركبة. يمين ويسار بالتبادل. 3 مجموعات × 12 لكل رجل.",
      benefits:"🦵 توازن وقوة\n🍑 تشكيل رائع\n⚡ ثبات حركي",
      calories:"80-120 kcal",
      video:"https://www.youtube.com/embed/QOVaHwm-Q6U"
    }, 
    {
      name:"Leg Raises - رفع الأرجل",
      desc:"استلقي وارفع رجلين مستقيمة. يستهدف البطن السفلية. 3 × 15.",
      benefits:"💪 بطن سفلية\n🎯 تناسق بطن\n🔥 دهون عنيدة",
      calories:"60-80 kcal",
      video:"https://www.youtube.com/embed/JB2oyawG9KI"
    },
    {
      name:"Burpees - البيربي الشامل",
      desc:"أقوى تمرين! وقوف، نزول، push up، قفز. 3 مجموعات × 10-15.",
      benefits:"🔥 حرق خرافي\n💪 قوة كاملة\n⚡ لياقة عسكرية",
      calories:"150-200 kcal",
      video:"https://www.youtube.com/embed/dZgVxmf6jkA"
    },
  ],

  evening: [
    {
      name:"اليوغا المسائية",
      desc:"وضعيات مريحة للاسترخاء",
      video:"https://www.youtube.com/embed/v7AYKMP6rOE"
    },
    {
      name:"تمارين التمدد",
      desc:"إطالة عميقة",
      video:"https://www.youtube.com/embed/L_xrDAtykMI"
       },
  ],

      evening: [
    {
      name:"اليوغا المسائية",
      desc:"وضعيات مريحة للاسترخاء وتخفيف توتر اليوم.",
      video:"https://www.youtube.com/embed/v7AYKMP6rOE"
    },
    {
      name:"تمارين التمدد",
      desc:"إطالة عميقة لجميع العضلات قبل النوم.",
      video:"https://www.youtube.com/embed/L_xrDAtykMI"
    },
    {
      name:"المشي الهادئ",
      desc:"مشي بطيء لمدة 15-20 دقيقة للاسترخاء.",
      video:"https://www.youtube.com/embed/ssss7V1_eyA"
    },
    {
      name:"تمارين التنفس",
      desc:"تقنيات تنفس عميق للاسترخاء والنوم الجيد.",
      video:"https://www.youtube.com/embed/inpok4MKVLM"
    },
    {
      name:"إطالة الرقبة والأكتاف",
      desc:"تخفيف توتر من الجلوس والشاشات. حركات دائرية وإطالة لطيفة. 10 دقائق.",
      benefits:"💆 رقبة مرتاحة\n🖥️ راحة من الشاشة\n😌 تخفيف صداع",
      calories:"20-30 kcal",
      video:"https://www.youtube.com/embed/g_cDRwFdRkU"
    },
    {
      name:"تمارين القدمين والكاحل",
      desc:"دوران الكاحل، إطالة أصابع القدم، تدليك ذاتي. بعد يوم طويل من الوقوف.",
      benefits:"🦶 راحة قدمين\n💆 تخفيف ألم\n🩺 دورة دموية",
      calories:"15-25 kcal",
      video:"https://www.youtube.com/embed/sRyTV0hzx6E"
    },
    {
      name:"تأمل قبل النوم - Bedtime Meditation",
      desc:"تأمل موجه 15 دقيقة. تنفس عميق وتصور إيجابي. أفرغ ذهنك من هموم اليوم.",
      benefits:"🧘 صفاء ذهني\n😴 نوم عميق\n😌 سلام نفسي",
      calories:"20-30 kcal",
      video:"https://www.youtube.com/embed/aEqlQvczMJQ"
    },
    {
      name:"Yin Yoga - يوغا الين",
      desc:"يوغا بطيئة جداً، احتفظ بكل وضعية 3-5 دقائق. استرخاء عضلات وأربطة عميقة.",
      benefits:"✨ مرونة عميقة\n💆 استرخاء شامل\n🧘 سكون داخلي",
      calories:"60-80 kcal",
      video:"https://www.youtube.com/embed/yXXVwd9JiFA"
    },
    {
      name:"تمرين القطة والبقرة - Cat-Cow",
      desc:"على أربع، قوس ظهرك لأعلى ثم لأسفل. ممتاز لآلام الظهر. 2-3 دقائق.",
      benefits:"💆 راحة ظهر\n🧘 مرونة عمود فقري\n😌 تدليك أعضاء",
      calories:"25-35 kcal",
      video:"https://www.youtube.com/embed/kqnua4rHVVA"
    },
    {
      name:"تمارين الحوض - Pelvic Tilts",
      desc:"استلقي وحرك الحوض لأعلى وأسفل. يخفف ألم الظهر السفلي. 3 دقائق.",
      benefits:"💆 راحة ظهر سفلي\n🤰 مفيد للحوامل\n💪 تقوية جذع",
      calories:"20-30 kcal",
      video:"https://www.youtube.com/embed/yT1s4KQwKPc"
    },
    {
      name:"تمدد الفراشة - Butterfly Stretch",
      desc:"اجلس والصق باطن قدميك. اضغط الركب للأسفل برفق. يفتح الورك. 3-5 دقائق.",
      benefits:"🦋 مرونة ورك\n💆 راحة داخلية\n🧘 وضعية جلوس",
      calories:"15-25 kcal",
      video:"https://www.youtube.com/embed/0cKXRzpEiWo"
    },
    {
      name:"تمرين Legs Up The Wall",
      desc:"استلقي وارفع رجلك على الحائط 90 درجة. احتفظ 5-10 دقائق. راحة خيالية!",
      benefits:"🦵 راحة أرجل\n💆 تخفيف تورم\n😴 استعداد للنوم",
      calories:"20-30 kcal",
      video:"https://www.youtube.com/embed/kIBCKKvz8pc"
    },
    {
      name:"تمارين التنفس التناوبي - Alternate Nostril",
      desc:"تنفس يوغا من فتحة أنف واحدة بالتبادل. يوازن طاقة الجسم. 5-10 دقائق.",
      benefits:"🧘 توازن طاقة\n😌 هدوء عصبي\n💆 صفاء ذهني",
      calories:"15-25 kcal",
      video:"https://www.youtube.com/embed/8VwufJrUhic"
    }
  ]
};

function initExercises(){
  const container = $('exercisesList');
  let currentFilter = 'morning';
  
  function renderExercises(time){
    container.innerHTML = '';
    exercises[time].forEach(ex => {
      const div = document.createElement('div');
      div.className = 'exercise-item';
      div.innerHTML = `
        <h4>${ex.name}</h4>
        <p>${ex.desc}</p>
        <button class="btn primary" data-video="${ex.video}">مشاهدة الفيديو</button>
        <button class="btn" onclick="addLog('بدء تمرين: ${ex.name}')">أضف للسجل</button>
      `;
      container.appendChild(div);
    });
  }
  
  $$('.filter-btn').forEach(btn => {
    btn.addEventListener('click', ()=> {
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.time;
      renderExercises(currentFilter);
      beep(800, 0.05);
    });
  });
  
  container.addEventListener('click', (e)=> {
    if(e.target.classList.contains('btn') && e.target.dataset.video){
      const url = e.target.dataset.video;
      $('videoIframe').src = url + '?rel=0&autoplay=1';
      $('videoDialog').showModal();
      addLog('مشاهدة فيديو تمرين');
    }
  });
  
  $('closeVideo').addEventListener('click', ()=> {
    $('videoIframe').src = '';
    $('videoDialog').close();
  });
  
  renderExercises('morning');
  }

/* ===== BREATHING ===== */
const breathingEx = [
  {
    name:"تمرين 4-7-8 للاسترخاء",
    desc:"تقنية دكتور أندرو ويل الشهيرة",
    video:"https://www.youtube.com/embed/gz4G31LGyog",
    inhale:4, hold:7, exhale:8, cycles:4
  },
  {
    name:"Box Breathing (تنفس المربع)",
    desc:"تقنية القوات الخاصة للتركيز",
    video:"https://www.youtube.com/embed/tEmt1Znux58",
    inhale:4, hold:4, exhale:4, hold2:4, cycles:5
  },
  {
    name:"Wim Hof Breathing",
    desc:"تقنية ويم هوف القوية",
    video:"https://www.youtube.com/embed/tybOi4hjZFQ",
    inhale:2, exhale:2, cycles:30
  },
  {
    name:"تنفس التأمل البطيء",
    desc:"شهيق عميق، زفير بطيء",
    video:"https://www.youtube.com/embed/inpok4MKVLM",
    inhale:5, exhale:5, cycles:10
  }
];

function initBreathing(){
  const container = $('breathingList');
  
  breathingEx.forEach((ex, idx) => {
    const div = document.createElement('div');
    div.className = 'breathing-item';
    div.innerHTML = `
      <h4>${ex.name}</h4>
      <p>${ex.desc}</p>
      <div class="breathing-controls">
        <button class="btn primary" data-video="${ex.video}">مشاهدة الفيديو</button>
        <button class="btn" data-idx="${idx}">ابدأ التمرين</button>
      </div>
      <div id="breathing-timer-${idx}" class="breathing-timer" style="display:none"></div>
      <div id="breathing-instruction-${idx}" class="breathing-instruction" style="display:none"></div>
    `;
    container.appendChild(div);
  });
  
  container.addEventListener('click', (e)=> {
    if(e.target.dataset.video){
      $('videoIframe').src = e.target.dataset.video + '?rel=0&autoplay=1';
      $('videoDialog').showModal();
    }
    
    if(e.target.dataset.idx !== undefined){
      const idx = parseInt(e.target.dataset.idx);
      startBreathingExercise(idx);
    }
  });
}

function startBreathingExercise(idx){
  const ex = breathingEx[idx];
  const timerEl = $(`breathing-timer-${idx}`);
  const instrEl = $(`breathing-instruction-${idx}`);
  
  timerEl.style.display = 'block';
  instrEl.style.display = 'block';
  
  let cycle = 0;
  let phase = 'inhale';
  let timeLeft = ex.inhale;
  
  function updateDisplay(){
    timerEl.textContent = timeLeft;
    if(phase === 'inhale') instrEl.textContent = '🌬️ استنشق...';
    else if(phase === 'hold') instrEl.textContent = '⏸️ احبس النفس...';
    else if(phase === 'hold2') instrEl.textContent = '⏸️ احبس بعد الزفير...';
    else instrEl.textContent = '💨 ازفر...';
  }
  
  updateDisplay();
  addLog(`بدء تمرين تنفس: ${ex.name}`);
  
  const interval = setInterval(()=> {
    timeLeft--;
    
    if(timeLeft <= 0){
      if(phase === 'inhale'){
        phase = 'hold';
        timeLeft = ex.hold || 0;
        if(timeLeft === 0) phase = 'exhale';
      } else if(phase === 'hold'){
        phase = 'exhale';
        timeLeft = ex.exhale;
      } else if(phase === 'exhale'){
        if(ex.hold2){
          phase = 'hold2';
          timeLeft = ex.hold2;
        } else {
          cycle++;
          if(cycle >= ex.cycles){
            clearInterval(interval);
            instrEl.textContent = '✅ انتهى التمرين!';
            timerEl.textContent = '🎉';
            beep(1200, 0.1);
            addLog(`إنهاء تمرين: ${ex.name}`);
            setTimeout(()=> {
              timerEl.style.display = 'none';
              instrEl.style.display = 'none';
            }, 3000);
            return;
          }
          phase = 'inhale';
          timeLeft = ex.inhale;
        }
      } else if(phase === 'hold2'){
        cycle++;
        if(cycle >= ex.cycles){
          clearInterval(interval);
          instrEl.textContent = '✅ انتهى!';
          timerEl.textContent = '🎉';
          beep(1200, 0.1);
          addLog(`إنهاء: ${ex.name}`);
          setTimeout(()=> {
            timerEl.style.display = 'none';
            instrEl.style.display = 'none';
          }, 3000);
          return;
        }
        phase = 'inhale';
        timeLeft = ex.inhale;
      }
    }
    
    updateDisplay();
    beep(phase === 'inhale' ? 440 : (phase === 'exhale' ? 380 : 500), 0.04);
  }, 1000);
}

/* ===== AI MEDICAL ASSISTANT ===== */
const medicalKB = {
  "انفلونزا": {
    keywords: ["انفلونزا","برد","زكام","نزله برد","flu","cold","رشح"],
    response: "📋 **تحليل الإنفلونزا والبرد:**\n\n🔹 **الأعراض:**\n• حمى (38-40°) مفاجئة\n• صداع وآلام جسم شديدة\n• كحة جافة\n• رشح وعطس\n• تعب وإرهاق شديد\n• احتقان حلق\n• فقدان شهية\n\n💊 **العلاج المنزلي:**\n• **راحة تامة** 3-7 أيام\n• شرب سوائل دافئة كثيرة (2-3 لتر يومياً)\n• حساء دجاج (مثبت علمياً)\n• عسل وليمون وزنجبيل\n• غرغرة ماء دافئ وملح 3 مرات يومياً\n• استنشاق بخار\n• فيتامين C 1000mg يومياً\n\n💊 **الأدوية:**\n• خافض حرارة: باراسيتامول 500mg كل 6 ساعات\n• للكحة: شراب ديكستروميثورفان\n• للرشح: مضاد هيستامين (كلاريتين)\n• للاحتقان: بخاخ أنف (أوتريفين)\n\n⚠️ **راجع طبيب فوراً لو:**\n• حمى فوق 40° لأكثر من 3 أيام\n• ضيق تنفس شديد\n• ألم صدر\n• بلغم دموي\n• قيء مستمر\n• تشوش ذهني\n\n💡 **الوقاية:**\n• تطعيم إنفلونزا سنوي\n• غسل يدين متكرر\n• تجنب الازدحام\n• تهوية المنزل",
    drugs: ["باراسيتامول 500mg","ديكستروميثورفان للكحة","كلاريتين للرشح","فيتامين C 1000mg"]
  },
  "ربو": {
    keywords: ["ربو","ضيق نفس","صفير","asthma","حساسية صدر","صدر"],
    response: "📋 **إدارة الربو (حساسية الصدر):**\n\n🔹 **الأعراض:**\n• ضيق تنفس خاصة ليلاً وصباحاً\n• صفير عند الزفير\n• كحة مستمرة\n• ضيق في الصدر\n• تزيد مع المجهود أو التعرض لمثيرات\n\n💊 **العلاج:**\n• **بخاخ الطوارئ (موسع شعبي):**\n  - فنتولين (Ventolin) عند النوبة\n  - 2 بخة، انتظر 30 ثانية، كرر لو لزم\n• **بخاخ وقائي يومي:**\n  - كورتيزون مستنشق (سيريتايد، فليكسوتايد)\n  - مرتين يومياً حتى بدون أعراض\n• **جهاز قياس التنفس** لمتابعة الحالة\n\n🚫 **تجنب المثيرات:**\n• دخان وعطور قوية\n• غبار وعفن\n• حيوانات أليفة\n• هواء بارد مفاجئ\n• رياضة شديدة بدون تحضير\n• التوتر والقلق\n\n💪 **تمارين التنفس:**\n• تنفس بطني عميق\n• تمارين إطالة الصدر\n• سباحة (أفضل رياضة للربو)\n\n⚠️ **طوارئ فوراً لو:**\n• ضيق نفس شديد لا يستجيب للبخاخ\n• صفير شديد جداً\n• شفايف أو أظافر زرقاء\n• عدم قدرة على الكلام جمل كاملة\n• تنفس سريع جداً\n• تشوش أو فقدان وعي\n\n💡 خطة عمل مكتوبة مع الطبيب ضرورية",
    drugs: ["فنتولين بخاخ للطوارئ","سيريتايد بخاخ وقائي يومي","مونتيلوكاست أقراص","متابعة منتظمة"]
  },
   "التهاب_جيوب": {
    keywords: ["جيوب انفية","جيوب","sinusitis","سينوس","انف مسدود","ضغط راس"],
    response: "📋 **التهاب الجيوب الأنفية:**\n\n🔹 **الأعراض:**\n• ألم وضغط في الوجه (جبهة، خدود، أنف)\n• صداع خاصة عند الانحناء\n• رشح أصفر/أخضر سميك\n• انسداد أنف\n• فقدان حاسة الشم\n• ألم أسنان علوية\n• حمى خفيفة\n• تعب\n\n💊 **العلاج:**\n• **غسيل أنف بمحلول ملحي:** 3-4 مرات يومياً (مهم جداً!)\n• **بخار ماء ساخن:** استنشاق 10-15 دقيقة 3 مرات يومياً\n• **كمادات دافئة** على الوجه\n• **شرب سوائل كثيرة** لتخفيف المخاط\n• **بخاخ أنف:**\n  - للاحتقان: أوتريفين (3 أيام فقط!)\n  - كورتيزون: فليكسونيز (أطول مدة)\n• **مسكن:**\n  - إيبوبروفين 400mg يخفف الألم والالتهاب\n• **مضاد هيستامين** لو حساسية\n• **مضاد حيوي** لو التهاب بكتيري (يحتاج طبيب)\n\n🏠 **نصائح منزلية:**\n• نم والرأس مرفوع\n• تجنب الأجواء الجافة\n• استخدم مرطب هواء\n• تجنب السباحة والغطس\n• لا تطير بالطائرة لو ممكن\n\n⚠️ **راجع طبيب لو:**\n• أعراض أكثر من 10 أيام\n• حمى عالية مستمرة\n• ألم شديد لا يتحسن\n• تورم حول العينين\n• تشوش رؤية\n• تصلب رقبة\n• نوبات متكررة\n\n💡 **الوقاية:**\n• غسل أنف يومي\n• علاج الحساسية\n• تجنب التدخين\n• تطعيم إنفلونزا",
    drugs: ["محلول ملحي لغسل الأنف","أوتريفين بخاخ 3 أيام فقط","إيبوبروفين 400mg","أموكسيسيلين لو بكتيري"]
  },
  /* ========== أمراض الجهاز الهضمي ========== */

  "قرحة": {
    keywords: ["قرحة","قرحة معدة","حرقة معدة","ulcer","حموضة شديدة"],
    response: "📋 **قرحة المعدة والإثني عشر:**\n\n🔹 **الأعراض:**\n• ألم حارق أعلى البطن\n• يزيد على معدة فاضية (خاصة ليلاً)\n• يتحسن بالأكل أو مضادات حموضة\n• غثيان وقيء\n• فقدان شهية ووزن\n• انتفاخ وتجشؤ\n• براز أسود (علامة نزيف - خطر!)\n\n💊 **العلاج:**\n• **مثبط حموضة قوي:**\n  - أوميبرازول 40mg صباحاً قبل الأكل بنصف ساعة\n  - أو إيزوميبرازول 40mg\n  - مدة 4-8 أسابيع\n• **مضاد حموضة فوري:** جافيسكون عند الألم\n• **علاج جرثومة المعدة (H. pylori):** لو موجودة\n  - مضادات حيوية + مثبط حموضة (Triple therapy)\n  - 10-14 يوم\n\n🍎 **النظام الغذائي:**\n• ✅ **تناول:**\n  - وجبات صغيرة متعددة (5-6 يومياً)\n  - زبادي (بروبيوتيك)\n  - موز، تفاح، شوفان\n  - خضروات مطبوخة\n  - بروتين خفيف (فراخ، سمك)\n• ❌ **تجنب:**\n  - قهوة وشاي ومشروبات غازية\n  - طعام حار وحامض\n  - طماطم وحمضيات\n  - شوكولاتة ونعناع\n  - كحول وتدخين (مهم جداً!)\n  - مسكنات (إيبوبروفين، أسبرين)\n\n💡 **نمط حياة:**\n• لا تأكل قبل النوم بـ3 ساعات\n• ارفع رأس السرير 15 سم\n• تجنب التوتر\n• لا ملابس ضيقة على البطن\n• وزن صحي\n\n⚠️ **طوارئ فوراً لو:**\n• قيء دموي (أحمر أو بني)\n• براز أسود قطراني\n• ألم حاد شديد مفاجئ\n• دوخة وإغماء\n• شحوب شديد\n(علامات نزيف - خطر على الحياة!)\n\n🔬 **فحوصات مهمة:**\n• منظار معدة\n• اختبار جرثومة المعدة\n• صورة دم كاملة",
    drugs: ["أوميبرازول 40mg صباحاً","جافيسكون عند الألم","علاج ثلاثي للجرثومة","سوكرالفات لحماية المعدة"]
  },
/* ========== أمراض إضافية جديدة ========== */

"حب_شباب": {
  keywords: ["حب الشباب","بثور","حبوب","دهون وجه","acne","بثره","حبه"],
  response: "📋 **حب الشباب (Acne):**\n\n🔹 **الأعراض:**\n• بثور حمراء ملتهبة\n• رؤوس بيضاء وسوداء\n• خراجات عميقة مؤلمة\n• ندبات محتملة\n• أكثر في الوجه، ظهر، صدر\n\n💊 **العلاج:**\n• **خفيف:**\n  - غسول بنزويل بيروكسيد 2.5-5%\n  - كريم ريتينويد (Differin)\n  - صابون طبي (Cetaphil)\n• **متوسط/شديد:**\n  - مضاد حيوي موضعي (كليندامايسين)\n  - أو فموي (دوكسيسيكلين)\n  - آيزوتريتينوين (Roaccutane) للحالات الشديدة\n\n🧴 **العناية:**\n• اغسل وجهك مرتين يومياً\n• مرطب خالي من الزيوت\n• واقي شمس يومي\n• لا تعصر البثور!\n• غير وسادة مرتين أسبوعياً\n\n🍎 **نظام حياة:**\n• قلل سكريات ومنتجات ألبان\n• أكثر خضروات وأوميجا 3\n• شرب ماء كثير\n• نوم كافي\n• تجنب توتر\n\n⚠️ **راجع طبيب لو:**\n• حب شباب كيسي عميق\n• ندبات شديدة\n• لا يستجيب للعلاج",
  drugs: ["بنزويل بيروكسيد 5%","ديفرين جل","دوكسيسيكلين للشديد","واقي شمس"]
},

"امساك": {
  keywords: ["امساك","إمساك","ممساك","مش عارف اخرج","صعوبة تبرز","constipation"],
  response: "📋 **الإمساك (Constipation):**\n\n🔹 **التعريف:**\n• تبرز أقل من 3 مرات أسبوعياً\n• براز صلب وجاف\n• صعوبة وألم عند التبرز\n• شعور بعدم إفراغ كامل\n\n💊 **العلاج:**\n• **ملينات:**\n  - لاكتيلوز (دوفلاك) - آمن طويل المدى\n  - بيساكوديل (Dulcolax) - سريع\n  - جليسرين تحاميل\n• **ألياف:**\n  - سيلليوم (فايبوجيل)\n  - 25-30 جرام يومياً\n\n🍎 **نظام غذائي:**\n• ✅ **أكثر من:**\n  - خضروات ورقية\n  - فواكه (خاصة خوخ، تين)\n  - حبوب كاملة (شوفان، أرز بني)\n  - بقوليات\n  - شرب ماء 2-3 لتر يومياً\n• ❌ **قلل:**\n  - أرز أبيض وخبز أبيض\n  - أجبان\n  - لحوم مصنعة\n\n💪 **نمط حياة:**\n• رياضة يومية 30 دقيقة\n• لا تؤجل الذهاب للحمام\n• روتين صباحي ثابت\n• قهوة صباحية قد تساعد\n• تدليك بطن دائري\n\n⚠️ **راجع طبيب لو:**\n• إمساك مفاجئ شديد\n• دم في البراز\n• فقدان وزن غير مبرر\n• ألم بطن شديد\n• إمساك أكثر من 3 أسابيع",
  drugs: ["دوفلاك شراب","فايبوجيل أكياس","بيساكوديل أقراص","شرب ماء كثير"]
},

"اسهال": {
  keywords: ["اسهال","إسهال","مسهل","بطني سايبة","إسهال","diarrhea"],
  response: "📋 **الإسهال (Diarrhea):**\n\n🔹 **الأسباب:**\n• عدوى فيروسية أو بكتيرية\n• تسمم غذائي\n• أدوية (مضادات حيوية)\n• قولون عصبي\n• حساسية طعام\n\n💊 **العلاج:**\n• **محلول جفاف فموي (ORS):**\n  - هيدروسيف، ريهيدران\n  - أهم من أي دواء!\n• **مضاد إسهال:**\n  - لوبراميد (Imodium)\n  - لا تستخدمه لو حمى أو دم!\n• **بروبيوتيك:**\n  - لاكتيول فورت\n  - بيوجايا\n\n🍎 **نظام غذائي (BRAT):**\n• موز\n• أرز أبيض\n• تفاح مطبوخ أو صوص\n• توست\n• بطاطس مسلوقة\n• زبادي\n• تجنب: ألبان، دهون، حار، كافيين\n\n💧 **ترطيب (الأهم!):**\n• اشرب سوائل كثيرة\n• ماء، شوربة، شاي خفيف\n• محلول ORS كل ساعة\n• تجنب: عصائر، مشروبات غازية\n\n⚠️ **طوارئ فوراً لو:**\n• إسهال شديد أكثر من 3 أيام\n• دم أو مخاط كثير في البراز\n• حمى عالية\n• علامات جفاف:\n  - عطش شديد\n  - بول قليل غامق\n  - دوخة\n  - جفاف فم وجلد\n• ألم بطن شديد",
  drugs: ["محلول ORS","لوبراميد عند الحاجة","لاكتيول بروبيوتيك","ترطيب مستمر"]
},

"انيميا": {
  keywords: ["انيميا","أنيميا","فقر دم","نقص حديد","شحوب","تعب","anemia"],
  response: "📋 **فقر الدم/الأنيميا (Anemia):**\n\n🔹 **الأعراض:**\n• تعب وإرهاق شديد\n• شحوب (وجه، جفون، أظافر)\n• ضيق نفس مع مجهود بسيط\n• خفقان قلب\n• صداع ودوخة\n• برودة أطراف\n• تساقط شعر\n• تشققات زوايا الفم\n\n💊 **العلاج (نقص حديد - الأشيع):**\n• **حديد فموي:**\n  - فيروجلوبين\n  - فيروفول\n  - 100-200mg عنصر حديد يومياً\n  - على معدة فاضية أو مع فيتامين C\n  - 3-6 شهور\n• **حقن حديد:** للحالات الشديدة\n• **فيتامين B12:** لو نقص\n• **حمض فوليك:** للحوامل وبعض الحالات\n\n🍎 **نظام غذائي:**\n• ✅ **غني بالحديد:**\n  - لحوم حمراء (أفضل امتصاص)\n  - كبدة\n  - سبانخ، بروكلي\n  - بقوليات (عدس، فاصوليا)\n  - عسل أسود\n  - بيض\n  - مكسرات\n• **فيتامين C يساعد الامتصاص:**\n  - برتقال، ليمون\n  - فلفل\n  - طماطم\n• ❌ **تجنب مع الحديد:**\n  - شاي وقهوة (ساعتين قبل/بعد)\n  - كالسيوم\n\n⚠️ **راجع طبيب لو:**\n• شحوب شديد\n• ضيق نفس بالراحة\n• خفقان مستمر\n• دم في براز أو بول\n• لا تحسن بعد 3 شهور علاج\n\n🔬 **فحوصات:**\n• صورة دم كاملة (CBC)\n• مخزون حديد (Ferritin)\n• فيتامين B12\n• حمض فوليك",
  drugs: ["فيروجلوبين كبسول","فيتامين C","حمض فوليك","طعام غني بالحديد"]
},

"حصى_مرارة": {
  keywords: ["حصى مرارة","حصوة مرارة","مرارة","ألم مرارة","gallstones","مغص مراري"],
  response: "📋 **حصوات المرارة (Gallstones):**\n\n🔹 **الأعراض:**\n• ألم مفاجئ شديد أعلى يمين البطن\n• ينتقل للكتف الأيمن أو الظهر\n• مدة 30 دقيقة - عدة ساعات\n• يزيد بعد أكل دسم\n• غثيان وقيء\n• انتفاخ\n• قد يسبب يرقان (اصفرار)\n\n💊 **العلاج:**\n• **للألم:**\n  - ديكلوفيناك حقن\n  - هيوسين (بوسكوبان)\n• **حصوات صامتة:** متابعة فقط\n• **حصوات مع أعراض:**\n  - جراحة استئصال المرارة بالمنظار\n  - عملية آمنة وشائعة\n  - شفاء سريع\n• **أدوية إذابة:** نادراً تستخدم\n  - حمض أورسوديوكسيكوليك\n  - تأخذ سنوات\n\n🍎 **نظام غذائي:**\n• ✅ **تناول:**\n  - خضروات وفواكه\n  - حبوب كاملة\n  - بروتين خفيف (سمك، فراخ)\n  - ألياف كثيرة\n• ❌ **تجنب:**\n  - دهون مشبعة\n  - أكل مقلي\n  - صفار بيض\n  - لحوم دهنية\n  - منتجات ألبان كاملة الدسم\n  - وجبات ثقيلة\n\n💡 **الوقاية:**\n• وزن صحي (السمنة أكبر عامل خطر)\n• لا تخسر وزن سريع\n• رياضة منتظمة\n• تجنب صيام طويل\n• وجبات صغيرة متعددة\n\n⚠️ **طوارئ فوراً لو:**\n• ألم شديد مستمر\n• يرقان (اصفرار عينين/جلد)\n• حمى عالية\n• قيء مستمر\n• براز فاتح جداً\n• بول غامق\n(علامات التهاب أو انسداد قناة)",
  drugs: ["بوسكوبان للمغص","ديكلوفيناك حقن","جراحة عند اللزوم","نظام قليل الدهون"]
},

"نقرس": {
  keywords: ["نقرس","gout","داء الملوك","حمض يوريك","إصبع قدم","نقرص"],
  response: "📋 **النقرس (Gout/داء الملوك):**\n\n🔹 **الأعراض:**\n• ألم مفاجئ شديد في مفصل (عادة إصبع القدم الكبير)\n• ألم \"لا يُحتمل\" - حتى لمس الغطاء مؤلم!\n• احمرار وتورم شديد\n• سخونة في المفصل\n• يبدأ ليلاً عادة\n• نوبات تستمر 3-10 أيام\n\n💊 **علاج النوبة:**\n• **مسكنات قوية (فوراً!):**\n  - إندوميثاسين 50mg 3 مرات\n  - أو كولشيسين 0.6mg كل ساعة\n  - أو كورتيزون\n• **كمادات ثلج**\n• **راحة المفصل**\n• **لا أسبرين** (يزيد حمض اليوريك!)\n\n💊 **علاج طويل المدى (بعد انتهاء النوبة):**\n• **ألوبيورينول:**\n  - 100-300mg يومياً\n  - يخفض حمض اليوريك\n  - يُأخذ مدى الحياة\n• **فيبوكسوستات:** بديل\n\n🍎 **نظام غذائي (مهم جداً!):**\n• ❌ **تجنب تماماً:**\n  - كبدة وكلاوي ومخ\n  - سردين وأنشوجة ومحار\n  - لحم أحمر كثير\n  - مرق لحم\n  - كحول (خاصة بيرة)\n  - مشروبات سكرية بفركتوز\n• ✅ **تناول:**\n  - خضروات (حتى السبانخ مسموح!)\n  - فواكه (خاصة كرز)\n  - منتجات ألبان قليلة الدسم\n  - حبوب كاملة\n  - ماء كثير 3 لتر\n  - قهوة (تخفض اليوريك!)\n\n💡 **عوامل خطر:**\n• سمنة\n• ضغط دم\n• سكري\n• وراثة\n• أدوية (مدرات بول)\n\n⚠️ **راجع طبيب لو:**\n• نوبات متكررة\n• تشوه مفاصل\n• حصوات كلى\n• تورمات تحت الجلد (توفي)",
  drugs: ["إندوميثاسين للنوبة","ألوبيورينول وقائي","كولشيسين","نظام قليل البيورين"]
},

"جدري_الماء": {
  keywords: ["جدري الماء","جديري","عنقز","chickenpox","varicella","حبوب ماية"],
  response: "📋 **جدري الماء (Chickenpox/Varicella):**\n\n🔹 **الأعراض:**\n• طفح جلدي يبدأ بالوجه والصدر\n• حبوب حمراء تتحول لحويصلات مائية\n• حكة شديدة جداً\n• حمى\n• تعب وصداع\n• فقدان شهية\n• ينتشر للجسم كله خلال يومين\n• معدي جداً قبل الطفح بيومين\n\n💊 **العلاج:**\n• **لا يوجد علاج خاص** - فيروسي ينتهي لوحده\n• **للحكة:**\n  - كالامين لوشن\n  - مضاد هيستامين (سيتريزين)\n  - حمام شوفان فاتر\n• **خافض حرارة:**\n  - باراسيتامول فقط\n  - **ممنوع أسبرين** (خطر متلازمة راي)\n• **للحالات الشديدة:**\n  - أسيكلوفير مضاد فيروسات\n  - خاصة للبالغين والمناعة الضعيفة\n\n🏠 **العناية:**\n• قص أظافر قصيرة\n• ألبس قفازات قطنية ليلاً\n• ملابس قطنية فضفاضة\n• حمام فاتر (لا صابون قوي)\n• لا تحك الحبوب (تسبب ندبات وعدوى)\n• عزل تام من المدرسة/العمل\n\n🚫 **منع العدوى:**\n• معدي من يومين قبل الطفح\n• حتى تجف كل الحبوب (5-7 أيام)\n• تجنب: حوامل، رضع، ضعاف مناعة\n• غسل يدين متكرر\n• لا مشاركة أدوات\n\n💉 **التطعيم:**\n• تطعيم فاريسيلا فعال 90%\n• جرعتين: عمر سنة و4 سنوات\n• يمنع المرض أو يخففه كثيراً\n\n⚠️ **راجع طبيب فوراً لو:**\n• حمى فوق 39° أكثر من 4 أيام\n• احمرار وصديد في الحبوب\n• صداع شديد وتصلب رقبة\n• صعوبة تنفس\n• قيء متكرر\n• اختلاجات\n• تشوش ذهني\n\n💡 **الوقاية بعد التعرض:**\n• تطعيم خلال 3-5 أيام\n• أو أجسام مضادة (VZIG) خلال 96 ساعة",
  drugs: ["كالامين لوشن","سيتريزين للحكة","باراسيتامول للحمى","لا أسبرين أبداً"]
},

"فتاق": {
  keywords: ["فتق","فتاق","hernia","فتق سري","فتق اربي","نتوء بطن"],
  response: "📋 **الفتق (Hernia):**\n\n🔹 **الأنواع الشائعة:**\n• **فتق إربي (الأشيع 75%):**\n  - انتفاخ في الفخذ/الصفن\n  - أكثر عند الرجال\n• **فتق سري:**\n  - انتفاخ حول السرة\n  - شائع عند الرضع والحوامل\n• **فتق فخذي:**\n  - أعلى الفخذ\n  - أكثر عند النساء\n• **فتق جراحي:**\n  - مكان عملية سابقة\n\n🔹 **الأعراض:**\n• انتفاخ واضح\n• يكبر مع السعال أو الحزق\n• يختفي عند الاستلقاء (غالباً)\n• ألم أو ثقل\n• يزيد مع المجهود\n• **علامات خطر:**\n  - ألم مفاجئ شديد\n  - احمرار\n  - لا يرجع للداخل\n  - غثيان وقيء\n  (فتق مختنق - طوارئ!)\n\n💊 **العلاج:**\n• **لا يوجد علاج دوائي**\n• **الحل الوحيد: جراحة**\n  - إصلاح الفتق بالشبكة\n  - بالمنظار أو مفتوح\n  - آمنة وناجحة 95%\n  - عودة سريعة للنشاط\n• **الانتظار (لو صغير بدون أعراض):**\n  - متابعة دورية\n  - لكن قد يكبر ويختنق\n\n🛡️ **الوقاية:**\n• تجنب حمل أثقال\n• علاج إمساك مزمن\n• علاج سعال مزمن\n• وزن صحي\n• تقوية عضلات بطن (بعد استشارة)\n• لا حزق شديد\n\n⚠️ **طوارئ فوراً لو:**\n• الفتق لا يرجع للداخل\n• ألم شديد مفاجئ\n• احمرار أو ازرقاق\n• قيء\n• انتفاخ بطن\n• عدم خروج غازات أو براز\n(فتق مختنق/منسد - خطر غرغرينا!)\n\n💡 **للأطفال:**\n• فتق سري: 90% يُغلق لوحده قبل سن 4\n• فتق إربي: يحتاج جراحة\n• لا تحاول دفعه بقوة",
  drugs: ["لا يوجد علاج دوائي","الجراحة هي الحل","مسكنات للألم","تجنب الحزق"]
},
  "قولون": {
    keywords: ["قولون عصبي","ibs","انتفاخ","غازات","مغص متكرر"],
    response: "📋 **القولون العصبي (IBS):**\n\n🔹 **الأعراض:**\n• مغص وألم بطن متكرر\n• انتفاخ وغازات\n• إمساك أو إسهال (أو التناوب بينهما)\n• تحسن بعد التبرز\n• شعور بعدم إفراغ كامل\n• مخاط في البراز\n• تزيد الأعراض مع التوتر\n\n💊 **العلاج:**\n• **للمغص:**\n  - بوسكوبان 10mg عند اللزوم\n  - كولوفيرين قبل الأكل\n• **للإمساك:**\n  - دوفلاك شراب\n  - ألياف (فايبوجيل)\n• **للإسهال:**\n  - لوبراميد عند الحاجة\n• **للانتفاخ:**\n  - ديسفلاتيل أو سيميثيكون\n• **مكملات:**\n  - بروبيوتيك (Probiotic) يومياً\n  - زيت نعناع أقراص\n\n🍎 **النظام الغذائي (مهم جداً!):**\n• ✅ **أطعمة صديقة:**\n  - شوفان، أرز، بطاطس مسلوقة\n  - موز، تفاح مقشر\n  - فراخ وسمك مشوي\n  - خضار مطبوخ جيداً\n  - زبادي قليل الدسم\n  - شرب ماء كافي\n• ❌ **تجنب (FODMAP عالي):**\n  - بقوليات (فول، عدس، حمص)\n  - بصل وثوم\n  - ملفوف وقرنبيط\n  - حليب ومنتجات ألبان كاملة الدسم\n  - قهوة ومشروبات غازية\n  - أكل دسم ومقلي\n  - علك وسكريات صناعية\n\n💡 **إدارة التوتر (مفتاح العلاج!):**\n• تمارين تنفس يومياً\n• يوغا وتأمل\n• رياضة منتظمة 30 دقيقة\n• نوم كافي 7-8 ساعات\n• علاج نفسي معرفي (CBT) فعال جداً\n\n📝 **يوميات الطعام:**\n• سجل كل ما تأكله والأعراض\n• اكتشف الأطعمة المحفزة لك شخصياً\n• كل شخص مختلف!\n\n⚠️ **راجع طبيب لو:**\n• فقدان وزن غير مبرر\n• دم في البراز\n• حمى مستمرة\n• ألم شديد ومستمر\n• قيء متكرر\n• صعوبة بلع\n• أعراض بدأت بعد سن 50\n\n💡 القولون العصبي مرض وظيفي (ليس خطر) لكن يحتاج إدارة طويلة المدى",
    drugs: ["بوسكوبان للمغص","دوفلاك للإمساك","بروبيوتيك يومياً","علاج التوتر أهم من الدواء"]
  },
/* ========== أمراض إضافية جديدة (30+ مرض) ========== */

"التهاب_حلق": {
  keywords: ["حلق","زور","زوري","حلقي","التهاب حلق","sore throat","بلعوم","لوز"],
  response: "📋 **التهاب الحلق (Sore Throat):**\n\n🔹 **الأسباب:**\n• فيروسي (الأشيع) - برد أو إنفلونزا\n• بكتيري (Strep throat) - يحتاج مضاد حيوي\n• حساسية\n• هواء جاف\n• ارتجاع معدي\n\n🔹 **الأعراض:**\n• ألم وخشونة في الحلق\n• صعوبة بلع\n• احمرار وتورم\n• لوز متضخمة\n• بقع بيضاء (لو بكتيري)\n• حمى\n• سعال خفيف\n\n💊 **العلاج:**\n• **فيروسي:**\n  - راحة وسوائل دافئة\n  - غرغرة ماء ملح 4-6 مرات\n  - أقراص مص (ستربسلز)\n  - عسل وليمون\n• **بكتيري (يحتاج طبيب):**\n  - مضاد حيوي (بنسلين أو أموكسيسيلين)\n  - 10 أيام كاملة\n• **مسكن:**\n  - باراسيتامول أو إيبوبروفين\n\n🏠 **علاج منزلي:**\n• غرغرة ماء دافئ + ملح\n• شرب سوائل دافئة (زنجبيل، شاي)\n• عسل نحل (ملعقة)\n• استنشاق بخار\n• مرطب هواء\n• راحة صوتية\n\n⚠️ **راجع طبيب لو:**\n• ألم شديد أكثر من 3 أيام\n• صعوبة تنفس أو بلع\n• حمى فوق 38.5°\n• طفح جلدي\n• بقع بيضاء كثيرة\n• تورم رقبة أو لسان",
  drugs: ["غرغرة ماء ملح","ستربسلز","باراسيتامول","عسل وليمون"]
},

"دوالي": {
  keywords: ["دوالي","دوالي الساقين","varicose veins","اوردة منتفخة","عروق زرقاء"],
  response: "📋 **دوالي الساقين (Varicose Veins):**\n\n🔹 **الأعراض:**\n• أوردة منتفخة ملتوية زرقاء/بنفسجية\n• ثقل وألم في الساقين\n• حرقان ونبض\n• تشنجات عضلية\n• حكة حول الأوردة\n• تورم كاحلين\n• جلد متغير اللون\n• تزيد بعد وقوف طويل\n\n💊 **العلاج:**\n• **محافظ:**\n  - جوارب ضاغطة طبية\n  - رفع الساقين\n  - رياضة منتظمة\n  - وزن صحي\n• **أدوية:**\n  - ديوسمين (Daflon)\n  - تحسن الأعراض\n• **إجراءات:**\n  - حقن تصليب\n  - ليزر داخلي\n  - جراحة (الحالات الشديدة)\n\n💡 **نمط حياة:**\n• لا تقف أو تجلس طويلاً\n• حرك ساقيك كل 30 دقيقة\n• تجنب كعب عالي\n• رياضة: مشي، سباحة، دراجة\n• رفع الساقين فوق مستوى القلب\n• لا تعقد ساقيك\n\n⚠️ **راجع طبيب لو:**\n• ألم شديد مفاجئ\n• تورم واحمرار (جلطة محتملة)\n• جرح أو نزيف\n• قرحة جلدية",
  drugs: ["دافلون 500mg","جوارب ضاغطة","رفع الساقين","رياضة منتظمة"]
},

"قولون_عصبي": {
  keywords: ["قولون","قولون عصبي","ibs","انتفاخ","غازات","مغص متكرر","بطني"],
  response: "📋 **القولون العصبي (IBS):**\n\n🔹 **الأعراض:**\n• مغص وألم بطن متكرر\n• انتفاخ وغازات\n• إمساك أو إسهال أو تناوب\n• تحسن بعد التبرز\n• شعور بعدم إفراغ\n• مخاط في البراز\n• تزيد مع التوتر\n\n💊 **العلاج:**\n• **للمغص:**\n  - بوسكوبان، كولوفيرين\n• **للإمساك:**\n  - دوفلاك، فايبوجيل\n• **للإسهال:**\n  - لوبراميد\n• **للانتفاخ:**\n  - ديسفلاتيل\n• **بروبيوتيك يومياً**\n\n🍎 **نظام FODMAP:**\n• ✅ تناول: أرز، موز، فراخ مشوي، جزر\n• ❌ تجنب: بقوليات، بصل، ثوم، ملفوف، حليب\n\n💪 **إدارة التوتر:**\n• تمارين تنفس\n• يوغا وتأمل\n• رياضة\n• علاج نفسي CBT\n\n⚠️ **راجع طبيب لو:**\n• فقدان وزن\n• دم في البراز\n• حمى\n• ألم شديد ليلاً",
  drugs: ["بوسكوبان","دوفلاك","بروبيوتيك","إدارة التوتر"]
},

"نزلة_معوية": {
  keywords: ["نزلة معوية","برد معده","تسمم","gastroenteritis","اسهال وقيء","معدة"],
  response: "📋 **النزلة المعوية (Gastroenteritis):**\n\n🔹 **الأعراض:**\n• إسهال مائي\n• قيء وغثيان\n• مغص بطن\n• حمى خفيفة\n• صداع وآلام جسم\n• فقدان شهية\n\n💊 **العلاج:**\n• **أهم شيء: محلول جفاف ORS**\n• لوبراميد للإسهال\n• أنتينال مطهر معوي\n• بروبيوتيك\n• راحة تامة\n\n🍎 **نظام غذائي:**\n• صيام 4-6 ساعات أول يوم\n• ثم: موز، أرز، تفاح، توست\n• سوائل كثيرة\n• تجنب: ألبان، دهون، حار\n\n⚠️ **طوارئ لو:**\n• جفاف شديد\n• قيء مستمر\n• دم كثير\n• حمى عالية\n• ألم بطن حاد",
  drugs: ["محلول ORS","أنتينال","لوبراميد","بروبيوتيك"]
},

"التهاب_مفاصل": {
  keywords: ["مفاصل","التهاب مفاصل","روماتيزم","arthritis","ركبة","كوع"],
  response: "📋 **التهاب المفاصل (Arthritis):**\n\n🔹 **الأنواع:**\n• **روماتويد:** مناعي ذاتي\n• **خشونة:** تآكل غضاريف\n• **نقرس:** حمض يوريك\n\n🔹 **الأعراض:**\n• ألم وتورم مفاصل\n• تيبس صباحي\n• احمرار وسخونة\n• ضعف حركة\n• تشوه تدريجي\n\n💊 **العلاج:**\n• مسكنات ومضادات التهاب\n• كورتيزون (حالات شديدة)\n• أدوية مثبطة للمناعة (روماتويد)\n• علاج طبيعي\n\n💪 **نمط حياة:**\n• رياضة خفيفة (سباحة)\n• وزن صحي\n• كمادات دافئة/باردة\n• أوميجا 3\n\n⚠️ **راجع طبيب:**\n• تورم مستمر\n• حمى\n• فقدان وظيفة\n• تشوه",
  drugs: ["إيبوبروفين","جلوكوزامين","علاج طبيعي","رياضة مائية"]
},

"قرحة_فم": {
  keywords: ["قرحة فم","تقرحات","canker sore","افتة","فمي موجوع","لساني"],
  response: "📋 **قرح الفم (Canker Sores):**\n\n🔹 **الأعراض:**\n• بقع بيضاء/صفراء مؤلمة\n• محاطة بهالة حمراء\n• داخل الخدود أو اللسان\n• حرقان قبل ظهورها\n• صعوبة أكل وشرب\n• تستمر 7-14 يوم\n\n💊 **العلاج:**\n• **جل موضعي:**\n  - أورافكس (Orafix)\n  - بوراجيل\n• **غسول فم:**\n  - كلورهيكسيدين\n• **مسكن:**\n  - باراسيتامول\n• **فيتامينات:**\n  - B12، حديد، حمض فوليك\n\n🏠 **علاج منزلي:**\n• مضمضة ماء ملح\n• عسل طبيعي\n• ثلج\n• تجنب: حار، حامض، خشن\n\n💡 **الوقاية:**\n• نظافة أسنان جيدة\n• فرشاة ناعمة\n• تجنب توتر\n• نوم كافي\n\n⚠️ **راجع طبيب لو:**\n• قرح كبيرة (>1 سم)\n• تستمر أكثر من 3 أسابيع\n• متكررة كثيراً\n• حمى",
  drugs: ["أورافكس جل","مضمضة كلورهيكسيدين","فيتامين B12","مسكن"]
},

"حموضة": {
  keywords: ["حموضة","حرقان معده","حرقة","heartburn","ارتجاع","gerd"],
  response: "📋 **الحموضة وارتجاع المريء (GERD):**\n\n🔹 **الأعراض:**\n• حرقان خلف الصدر\n• يزيد بعد الأكل أو الاستلقاء\n• طعم مر في الفم\n• صعوبة بلع\n• كحة جافة\n• بحة صوت\n\n💊 **العلاج:**\n• **مثبطات حموضة:**\n  - أوميبرازول 20mg\n  - بانتوبرازول\n• **مضادات حموضة فورية:**\n  - جافيسكون\n  - مالوكس\n\n🍎 **نظام غذائي:**\n• ❌ تجنب:\n  - قهوة، شاي، شوكولاتة\n  - طماطم، حمضيات\n  - حار ودسم\n  - نعناع، بصل، ثوم\n• ✅ تناول:\n  - وجبات صغيرة\n  - موز، شوفان\n  - زبادي\n  - خضار مطبوخ\n\n💡 **نمط حياة:**\n• لا تأكل قبل النوم بـ3 ساعات\n• ارفع رأس السرير 15 سم\n• وزن صحي\n• ملابس فضفاضة\n• توقف تدخين\n\n⚠️ **راجع طبيب لو:**\n• صعوبة بلع\n• قيء دموي\n• فقدان وزن\n• ألم صدر شديد",
  drugs: ["أوميبرازول 20mg","جافيسكون","نظام حياة صحي","تجنب المثيرات"]
},

"طنين": {
  keywords: ["طنين","طنين اذن","tinnitus","صفير اذن","رنين"],
  response: "📋 **طنين الأذن (Tinnitus):**\n\n🔹 **الأعراض:**\n• رنين أو طنين أو صفير\n• في أذن واحدة أو الاثنتين\n• مستمر أو متقطع\n• يزيد في الهدوء\n• قد يؤثر على النوم\n\n🔹 **الأسباب:**\n• تعرض لضوضاء عالية\n• شمع أذن\n• عدوى أذن\n• أدوية (أسبرين جرعات عالية)\n• ضغط دم\n• مشاكل فك صدغي\n\n💊 **العلاج:**\n• **علاج السبب:**\n  - إزالة شمع\n  - علاج التهاب\n  - ضبط ضغط دم\n• **أدوية مساعدة:**\n  - فيتامين B12\n  - جينكو بيلوبا\n  - بيتاهيستين\n\n💡 **إدارة:**\n• تجنب صمت تام (موسيقى خلفية)\n• سماعات ضوضاء بيضاء\n• تقنيات استرخاء\n• علاج نفسي معرفي\n• تجنب كافيين وملح\n\n⚠️ **راجع طبيب لو:**\n• طنين مفاجئ في أذن واحدة\n• مع ضعف سمع\n• دوخة\n• ألم أذن",
  drugs: ["فيتامين B12","بيتاهيستين","جينكو بيلوبا","علاج السبب"]
},

"دمامل": {
  keywords: ["دمل","دمامل","خراج","boil","abscess","حبة صديد"],
  response: "📋 **الدمامل (Boils/Furuncles):**\n\n🔹 **الأعراض:**\n• كتلة حمراء مؤلمة تحت الجلد\n• تكبر وتمتلئ بالصديد\n• رأس أبيض/أصفر\n• تورم واحمرار حولها\n• قد تنفجر وتصرف\n• حمى أحياناً\n\n💊 **العلاج:**\n• **كمادات دافئة:**\n  - 20 دقيقة 3-4 مرات يومياً\n  - تساعد على النضج والتصريف\n• **مضاد حيوي:**\n  - كلوكساسيللين أو أوجمنتين\n  - لو كبيرة أو متعددة\n• **كريم موضعي:**\n  - فيوسيدين\n  - ميوبيروسين\n• **قد تحتاج تصريف جراحي**\n\n🚫 **ممنوع:**\n• عصر أو ثقب الدمل بنفسك!\n• قد ينشر العدوى\n\n💡 **الوقاية:**\n• نظافة شخصية جيدة\n• لا تشارك مناشف\n• علاج السكري لو موجود\n• تقوية مناعة\n\n⚠️ **راجع طبيب لو:**\n• دمل على وجه أو عمود فقري\n• أكثر من 1 سم\n• حمى\n• احمرار ينتشر\n• متكررة (قد تحتاج فحص سكر)",
  drugs: ["كمادات دافئة","أوجمنتين","كريم فيوسيدين","نظافة شخصية"]
},

"شخير": {
  keywords: ["شخير","snoring","شخر","نوم متقطع","توقف تنفس"],
  response: "📋 **الشخير وتوقف التنفس أثناء النوم:**\n\n🔹 **الأعراض:**\n• شخير عالي\n• توقف تنفس لثواني (يلاحظه الشريك)\n• استيقاظ مفاجئ مع اختناق\n• نوم غير مريح\n• نعاس نهاري شديد\n• صداع صباحي\n• تركيز ضعيف\n\n💊 **العلاج:**\n• **جهاز CPAP:**\n  - للحالات المتوسطة/الشديدة\n  - يضغط هواء مستمر\n• **جهاز فموي:**\n  - يبقي الفك للأمام\n• **جراحة:**\n  - استئصال لحمية/لوز\n  - توسيع مجرى\n\n💡 **نمط حياة:**\n• **أهم شيء: خسارة وزن**\n• نم على جنبك (ليس ظهرك)\n• ارفع رأس السرير\n• تجنب كحول وحبوب منومة\n• توقف تدخين\n• علاج حساسية أنف\n\n⚠️ **خطير لو أهمل:**\n• ارتفاع ضغط دم\n• أمراض قلب\n• جلطات\n• سكري نوع 2\n• حوادث (نعاس نهاري)\n\n🔬 **التشخيص:**\n• دراسة نوم (Polysomnography)\n• تقيس توقف التنفس",
  drugs: ["جهاز CPAP","خسارة وزن","نوم على الجنب","علاج حساسية"]
},
  "بواسير": {
    keywords: ["بواسير","hemorrhoids","شرخ شرجي","ألم شرج","نزيف شرج"],
    response: "📋 **البواسير والشرخ الشرجي:**\n\n🔹 **الأعراض:**\n• ألم عند التبرز\n• نزيف أحمر فاتح\n• حكة شرجية\n• تورم أو كتلة خارجية\n• إفرازات مخاطية\n• ألم عند الجلوس\n\n💊 **العلاج:**\n• **كريمات موضعية:**\n  - فاكتو (Faktu)\n  - بروكتوسيديل\n  - ليجنوكايين للألم\n• **تحاميل:**\n  - ألتراپروكت\n  - سيديپروكت\n• **مسكن:**\n  - باراسيتامول (ليس إيبوبروفين)\n• **ملين:**\n  - دوفلاك لتسهيل التبرز\n  - ألياف (فايبوجيل)\n\n🏠 **العلاج المنزلي (مهم جداً!):**\n• **حمام مائي دافئ (Sitz bath):**\n  - 3-4 مرات يومياً\n  - 10-15 دقيقة\n  - ماء دافئ فقط\n• **كمادات ثلج:** للتورم\n• **تنظيف لطيف:**\n  - ماء دافئ (لا ورق جاف!)\n  - مناديل مبللة خالية من العطور\n• **وسادة دائرية** عند الجلوس\n\n🍎 **الوقاية والنظام الغذائي:**\n• ✅ **أكثر من:**\n  - ألياف (خضار، فواكه، شوفان)\n  - ماء 2-3 لتر يومياً\n  - خوخ وتين مجفف\n• ❌ **تجنب:**\n  - إمساك (السبب الأول!)\n  - حار وشطة\n  - كحول\n  - جلوس طويل\n  - حمل أثقال\n  - إجهاد عند التبرز\n\n💡 **عادات صحية:**\n• لا تؤجل الذهاب للحمام\n• لا تجلس على التواليت أكثر من 5 دقائق\n• لا تدفع بقوة\n• رياضة منتظمة\n• وزن صحي\n\n⚠️ **راجع طبيب لو:**\n• نزيف كثير أو مستمر\n• ألم شديد جداً\n• حمى\n• تورم كبير أو لون أرجواني\n• لا تحسن خلال أسبوع\n• نزيف مع تغير عادات التبرز\n(قد يكون سرطان قولون - افحص!)\n\n🔧 **خيارات جراحية:**\n• ربط بالمطاط (Banding)\n• حقن متصلب\n• ليزر أو جراحة (للحالات الشديدة)",
    drugs: ["كريم فاكتو موضعي","تحاميل ألتراپروكت","دوفلاك ملين","فايبوجيل ألياف"]
  },

  /* ========== أمراض القلب والأوعية ========== */

  "ضغط_دم": {
    keywords: ["ضغط","ضغط دم","hypertension","ضغط عالي","ضغط مرتفع"],
    response: "📋 **ارتفاع ضغط الدم:**\n\n🔹 **القراءات:**\n• طبيعي: أقل من 120/80\n• مرحلة 1: 130-139 / 80-89\n• مرحلة 2: 140+ / 90+\n• أزمة: 180+ / 120+ (طوارئ!)\n\n💊 **العلاج الدوائي:**\n• **أشهر الأدوية:**\n  - كونكور (Concor) - حاصر بيتا\n  - نورفاسك (Norvasc) - حاصر كالسيوم\n  - كوفرسيل (Coversyl) - ACE inhibitor\n  - ديوفان (Diovan) - ARB\n  - مدر بول خفيف (هيدروكلوروثيازيد)\n• **مهم:** لا توقف الدواء بدون طبيب!\n• القياس المنتظم ضروري\n\n🍎 **نظام DASH الغذائي:**\n• ✅ **أكثر من:**\n  - خضار وفواكه (8-10 حصص يومياً)\n  - حبوب كاملة\n  - بروتين خفيف (سمك، فراخ بدون جلد)\n  - مكسرات وبقوليات\n  - منتجات ألبان قليلة الدسم\n  - بوتاسيوم (موز، بطاطس، سبانخ)\n• ❌ **قلل:**\n  - **ملح (أهم شيء!): أقل من 5 جم يومياً**\n  - لحوم حمراء\n  - حلويات ومشروبات سكرية\n  - دهون مشبعة\n  - أكل معلب ومصنع\n  - مخللات وزيتون\n\n💪 **نمط حياة (بنفس أهمية الدواء!):**\n• **رياضة:** 150 دقيقة أسبوعياً (مشي سريع)\n• **وزن صحي:** خسارة 5 كجم تخفض الضغط 5-10 نقاط\n• **توقف تدخين:** فوري!\n• **قلل كافيين:** 1-2 فنجان فقط\n• **نوم كافي:** 7-8 ساعات\n• **إدارة توتر:** تأمل، يوغا، تنفس عميق\n• **تجنب كحول**\n\n📊 **قياس منزلي:**\n• اشتري جهاز ضغط منزلي موثوق\n• قس مرتين يومياً (صباح ومساء)\n• بعد راحة 5 دقائق\n• سجل القراءات\n• خذها لطبيبك\n\n⚠️ **طوارئ فوراً لو:**\n• ضغط 180/120 أو أكثر\n• صداع شديد مفاجئ\n• ألم صدر\n• ضيق تنفس\n• تشوش رؤية\n• تنميل أو ضعف\n• دوخة شديدة\n(علامات أزمة ارتفاع ضغط - خطر جلطة!)\n\n💡 **متابعة:**\n• طبيب كل 3-6 شهور\n• تحاليل دورية (كلى، بوتاسيوم)\n• فحص قلب سنوي\n• فحص عيون (الضغط يؤثر على الشبكية)",
    drugs: ["كونكور 5mg أو 10mg","نورفاسك 5mg","كوفرسيل 5mg","نظام حياة أهم من الدواء"]
  },
   /* ========== أمراض الغدد والسكر ========== */

  "سكر_نوع_2": {
    keywords: ["سكري نوع ٢","سكري نوع 2","type 2 diabetes","سكر النوع الثاني"],
    response: "📋 **السكري النوع 2:**\n\n🔹 **الأعراض:**\n• عطش شديد\n• تبول متكرر\n• جوع مستمر\n• تعب وإرهاق\n• تشوش رؤية\n• جروح تلتئم ببطء\n• تنميل أطراف\n• التهابات متكررة\n\n📊 **القراءات المستهدفة:**\n• صائم: 80-130 mg/dL\n• بعد الأكل بساعتين: أقل من 180\n• السكر التراكمي (HbA1c): أقل من 7%\n• قس 2-4 مرات يومياً\n\n💊 **العلاج الدوائي:**\n• **الخط الأول:**\n  - ميتفورمين 500-2000mg يومياً\n  - يُأخذ مع الأكل\n  - أفضل دواء لنوع 2\n• **إضافات:**\n  - جلوكوفاج XR (ممتد المفعول)\n  - جانوميت (ميتفورمين + سيتاجليبتين)\n  - فيكتوزا حقن (فقدان وزن)\n• **قد تحتاج أنسولين** لو السكر عالي جداً\n\n🍎 **النظام الغذائي (80% من العلاج!):**\n• ✅ **تناول:**\n  - خضروات ورقية (غير محدود)\n  - بروتين خفيف (فراخ، سمك، بيض)\n  - كربوهيدرات معقدة (أرز بني، شوفان، حبوب كاملة)\n  - دهون صحية (مكسرات، أفوكادو، زيت زيتون)\n  - فواكه قليلة السكر (تفاح، توت، كمثرى)\n• ❌ **تجنب تماماً:**\n  - سكريات وحلويات\n  - مشروبات محلاة وعصائر\n  - أرز أبيض وخبز أبيض\n  - معجنات ومخبوزات\n  - بطاطس مقلية\n  - أكل مصنع\n\n💡 **نصائح التحكم بالسكر:**\n• وجبات صغيرة متعددة (5-6 يومياً)\n• لا تهمل وجبات\n• تناول بروتين مع كل وجبة\n• ألياف كثيرة\n• اشرب ماء كافي\n\n💪 **الرياضة (ضرورية!):**\n• 150 دقيقة أسبوعياً\n• مشي سريع بعد الأكل مباشرة (30 دقيقة)\n• تمارين مقاومة 2-3 مرات أسبوعياً\n• تخفض السكر بدون دواء!\n\n⚠️ **مضاعفات خطيرة (لو لم يُتحكم به):**\n• أمراض قلب وجلطات\n• فشل كلوي\n• فقدان بصر (شبكية)\n• تلف أعصاب وبتر\n• ضعف جنسي\n\n🚨 **طوارئ:**\n• **هبوط سكر (أقل من 70):**\n  - اشرب عصير أو 3 ملاعق سكر فوراً\n  - أعد القياس بعد 15 دقيقة\n• **ارتفاع شديد (فوق 300):**\n  - اشرب ماء كثير\n  - اتصل بطبيب\n  - راجع طوارئ لو غثيان/قيء\n\n💡 **متابعة دورية:**\n• طبيب كل 3 شهور\n• تحليل تراكمي كل 3 شهور\n• فحص عيون سنوي\n• فحص قدمين شهري\n• تحاليل كلى ودهون سنوياً",
    drugs: ["ميتفورمين 1000mg مرتين يومياً","جانوميت حسب الطبيب","فحص سكر منتظم","نظام حياة هو الأساس"]
  },

  "غدة_درقية": {
    keywords: ["غدة درقية","thyroid","كسل غدة","نشاط غدة","هايبو","هايبر","درقيه"],
    response: "📋 **أمراض الغدة الدرقية:**\n\n🔹 **كسل الغدة (Hypothyroidism):**\n• **أعراض:**\n  - تعب وخمول شديد\n  - زيادة وزن بدون سبب\n  - برودة دائمة\n  - إمساك\n  - جفاف جلد وشعر\n  - تساقط شعر\n  - اكتئاب\n  - بطء نبض\n• **العلاج:**\n  - يوثيروكسين (Euthyrox) 50-200 mcg\n  - يُأخذ صباحاً على معدة فاضية\n  - نصف ساعة قبل الإفطار\n  - مدى الحياة\n• **تحاليل:**\n  - TSH كل 6-8 أسابيع حتى ضبط الجرعة\n  - ثم كل 6 شهور\n\n🔹 **نشاط الغدة (Hyperthyroidism):**\n• **أعراض:**\n  - عصبية وقلق\n  - فقدان وزن مع أكل كثير\n  - تعرق وحرارة\n  - رعشة يدين\n  - سرعة نبض\n  - إسهال\n  - جحوظ عينين (Graves' disease)\n• **العلاج:**\n  - نيوميركازول أو PTU\n  - حاصرات بيتا للأعراض\n  - يود مشع (علاج نهائي)\n  - جراحة (حالات معينة)\n\n💊 **نصائح الدواء:**\n• لا توقف العلاج بدون طبيب\n• اليوثيروكسين حساس للطعام والأدوية\n• ابعد عنه 4 ساعات: كالسيوم، حديد، صويا\n• خذه بنفس الوقت يومياً\n\n🍎 **التغذية:**\n• **للكسل:**\n  - يود (سمك، أعشاب بحرية)\n  - سيلينيوم (برازيل، جوز، تونة)\n  - زنك (لحم، بيض)\n  - تجنب: صويا، ملفوف خام بكثرة\n• **للنشاط:**\n  - قلل يود\n  - كالسيوم وفيتامين D\n\n⚠️ **راجع طبيب لو:**\n• تورم رقبة (تضخم درقية)\n• أعراض تسوء\n• خفقان شديد\n• تغير مفاجئ في الوزن\n• تغيرات عينين",
    drugs: ["يوثيروكسين للكسل","نيوميركازول للنشاط","متابعة TSH منتظمة","فحص دوري"]
  },
/* ========== أمراض العظام والمفاصل ========== */

  "خشونة": {
    keywords: ["خشونة","خشونة مفاصل","osteoarthritis","التهاب مفاصل","مفاصل","arthritis"],
    response: "📋 **خشونة المفاصل (Osteoarthritis):**\n\n🔹 **الأعراض:**\n• ألم مفاصل يزيد مع الحركة\n• تيبس صباحي (أقل من 30 دقيقة)\n• صوت طقطقة\n• تورم خفيف\n• ضعف في المفصل\n• صعوبة الحركة\n• الأشيع: ركبة، ورك، يدين، عمود فقري\n\n💊 **العلاج الدوائي:**\n• **مسكنات:**\n  - باراسيتامول 500mg (الخيار الأول)\n  - إيبوبروفين 400mg (لو لزم)\n  - ديكلوفيناك جل موضعي\n• **حماية غضاريف:**\n  - جلوكوزامين 1500mg يومياً\n  - كوندرويتين 1200mg\n  - MSM\n  - يُأخذوا 3-6 شهور لرؤية نتيجة\n• **حقن:**\n  - حمض هيالورونيك (Hyaluronic acid)\n  - كورتيزون (للألم الشديد - محدود)\n  - PRP (حقن البلازما الغنية)\n\n💪 **العلاج الفيزيائي (الأهم!):**\n• تمارين تقوية عضلات حول المفصل\n• سباحة وتمارين مائية (ممتازة)\n• دراجة ثابتة\n• تجنب: جري، قفز، حمل أثقال\n\n🍎 **نظام حياة:**\n• **خسارة وزن:** كل 5 كجم تخفف الحمل كثيراً\n• **أكل مضاد التهاب:**\n  - أوميجا 3 (سمك دهني)\n  - كركم وزنجبيل\n  - خضروات ورقية\n  - مكسرات\n  - تجنب: سكريات، لحوم مصنعة\n• **مكملات:**\n  - فيتامين D 5000 وحدة\n  - كالسيوم\n  - أوميجا 3\n\n🛠️ **أدوات مساعدة:**\n• عصا للمشي (تخفف الحمل 25%)\n• دعامة ركبة\n• أحذية مريحة\n• مقاعد مرتفعة\n• مساعدات فتح علب\n\n⚠️ **راجع طبيب لو:**\n• ألم شديد لا يستجيب للعلاج\n• تشوه مفصل\n• فقدان قدرة على الحركة\n• تورم واحمرار شديد\n• حمى مع ألم المفصل\n\n🔧 **خيارات جراحية:**\n• منظار تنظيف المفصل\n• تغيير مفصل كامل (الملاذ الأخير)\n• نتائج ممتازة في الحالات المتقدمة",
    drugs: ["جلوكوزامين 1500mg يومياً","إيبوبروفين عند اللزوم","كريم فولتارين","فيتامين D"]
  },

  "هشاشة_عظام": {
    keywords: ["هشاشة","هشاشة عظام","osteoporosis","ضعف عظام"],
    response: "📋 **هشاشة العظام (Osteoporosis):**\n\n🔹 **عوامل الخطر:**\n• سيدات بعد سن اليأس\n• عمر فوق 65 سنة\n• نحافة شديدة\n• تاريخ عائلي\n• تدخين وكحول\n• أدوية (كورتيزون طويل المدى)\n• نقص فيتامين D\n• قلة حركة\n\n🔬 **التشخيص:**\n• أشعة DEXA scan (قياس كثافة العظام)\n• T-score:\n  - طبيعي: -1 أو أعلى\n  - هشاشة مبكرة: -1 إلى -2.5\n  - هشاشة: -2.5 أو أقل\n\n💊 **العلاج:**\n• **أدوية بناء عظام:**\n  - فوساماكس (Fosamax) - أليندرونات\n  - أكتونيل (Actonel) - ريزدرونات\n  - بونفيفا (Bonviva) - حقن كل 3 شهور\n  - بروليا (Prolia) - حقن كل 6 شهور\n• **مكملات ضرورية:**\n  - كالسيوم 1200-1500mg يومياً\n  - فيتامين D3: 2000-5000 وحدة\n  - مغنيسيوم 400mg\n  - فيتامين K2\n\n🍎 **النظام الغذائي:**\n• ✅ **غني بالكالسيوم:**\n  - حليب ومنتجات ألبان\n  - سردين بعظمه\n  - سمسم وطحينة\n  - خضروات ورقية داكنة\n  - لوز\n• ✅ **فيتامين D:**\n  - سمك دهني (سلمون، تونة)\n  - صفار بيض\n  - تعرض لشمس 15-20 دقيقة يومياً\n• ❌ **تجنب:**\n  - كافيين كثير (يسرب كالسيوم)\n  - ملح كثير\n  - مشروبات غازية\n  - كحول\n\n💪 **التمارين (مهمة جداً!):**\n• تمارين حمل وزن:\n  - مشي سريع\n  - صعود سلالم\n  - رقص\n• تمارين مقاومة بأوزان خفيفة\n• تمارين توازن (تمنع السقوط)\n• تجنب: انحناءات أمامية شديدة\n\n⚠️ **الوقاية من الكسور:**\n• أرضيات غير زلقة\n• إضاءة جيدة\n• درابزين في حمام\n• أزل سجاد صغير\n• أحذية بنعل مطاطي\n• نظارة طبية محدثة\n\n🚨 **طوارئ لو:**\n• سقطت وألم شديد\n• عدم قدرة على الوقوف\n• تشوه ظاهر\n• كسور شائعة: ورك، رسغ، فقرات\n\n💡 كلما بدأت العلاج مبكراً، أفضل النتائج",
    drugs: ["فوساماكس 70mg أسبوعياً","كالسيوم 1500mg يومياً","فيتامين D3 5000 وحدة","تمارين حمل وزن"]
  },
 /* ========== أمراض الكلى والمسالك ========== */

  "حصوات": {
    keywords: ["حصوات","حصى","حصوة","kidney stones","مغص كلوي","ألم كلى"],
    response: "📋 **حصوات الكلى والمسالك:**\n\n🔹 **الأعراض:**\n• ألم شديد جداً في الجنب والظهر\n• ألم يأتي على شكل موجات\n• ينتقل للبطن والفخذ\n• دم في البول (وردي، أحمر، بني)\n• غثيان وقيء\n• حرقان وتكرار بول\n• بول عكر أو كريه الرائحة\n• حمى (لو التهاب)\n\n💊 **العلاج:**\n• **للألم (الأولوية!):**\n  - ديكلوفيناك حقن IM/IV (أقوى مسكن)\n  - كيتولاك حقن\n  - إيبوبروفين 600mg\n  - باراسيتامول إضافي\n• **لتفتيت/تسهيل خروج:**\n  - رواتينكس (Rowatinex) كبسولات\n  - تامسولوسين (يوسع الحالب)\n• **مضاد حيوي** لو التهاب\n\n💧 **العلاج الأساسي: الماء!**\n• اشرب 3-4 لتر يومياً\n• البول يجب أن يكون شفاف تقريباً\n• عصير ليمون طازج (يمنع تكون حصوات)\n• تجنب: مشروبات غازية ومحلاة\n\n🍎 **الوقاية حسب نوع الحصوة:**\n• **حصوات كالسيوم (الأشيع 80%):**\n  - قلل ملح\n  - قلل بروتين حيواني\n  - قلل أوكسالات: سبانخ، شاي، شوكولاتة\n  - كالسيوم طبيعي (لا تمنعه!)\n• **حصوات يوريك أسيد:**\n  - قلل: لحوم، مأكولات بحرية\n  - أكثر خضار وفواكه\n  - ألوبيورينول دواء\n• **حصوات ستروفايت:**\n  - علاج التهابات بولية فوراً\n\n💡 **نصائح:**\n• حركة ورياضة (تساعد في الخروج)\n• قد تحتاج تصفية البول لالتقاط الحصوة (للتحليل)\n• حمام دافئ يخفف الألم\n\n🔧 **علاجات طبية:**\n• **حصوات صغيرة (أقل من 5mm):** تخرج لوحدها مع الماء\n• **متوسطة (5-10mm):** موجات صادمة (ESWL)\n• **كبيرة:** منظار أو جراحة\n\n⚠️ **طوارئ فوراً لو:**\n• ألم لا يُحتمل\n• قيء مستمر (لا تقدر تشرب)\n• حمى عالية\n• دم كثير في البول\n• عدم تبول لساعات\n• ألم مع حصوة في كلية واحدة فقط\n(انسداد كامل - خطر على الكلية!)\n\n🔬 **فحوصات:**\n• أشعة مقطعية (الأدق)\n• سونار بطن\n• تحليل بول\n• وظائف كلى\n• تحليل الحصوة بعد خروجها",
    drugs: ["ديكلوفيناك حقن للألم","رواتينكس كبسولات","تامسولوسين","ماء 3-4 لتر يومياً"]
  },

  "التهاب_مسالك": {
    keywords: ["التهاب مسالك","التهاب بول","حرقان بول","uti","infection","مثانة"],
    response: "📋 **التهاب المسالك البولية (UTI):**\n\n🔹 **الأعراض:**\n• حرقان شديد عند التبول\n• تكرار بول (كل شوية)\n• إلحاح شديد\n• ألم أسفل البطن\n• بول عكر أو دموي\n• رائحة كريهة\n• لو وصل للكلى: حمى، ألم ظهر، غثيان\n\n💊 **العلاج:**\n• **مضادات حيوية (ضرورية!):**\n  - سيبروفلوكساسين 500mg مرتين يومياً\n  - أو نيتروفيورانتوين 100mg 4 مرات\n  - أو أموكسيسيلين/كلافيولانيك\n  - مدة 3-7 أيام (أكمل الكورس كاملاً!)\n• **مسكن حرقان:**\n  - يوريكالم (Uricalm)\n  - يوفامين فورت\n• **مسكن ألم:**\n  - إيبوبروفين 400mg\n\n💧 **العلاج المنزلي:**\n• اشرب ماء كثير جداً (2-3 لتر)\n• عصير توت بري (Cranberry) - فعال!\n• فيتامين C يحمض البول\n• كمادات دافئة على البطن\n• تجنب: كافيين، كحول، حار\n\n🚺 **للسيدات خاصة:**\n• تبولي بعد العلاقة مباشرة\n• امسحي من الأمام للخلف\n• تجنبي: دش مهبلي، عطور\n• غيري ملابس داخلية يومياً\n• ملابس قطنية فضفاضة\n\n🔁 **لو التهابات متكررة:**\n• افحصي: سكر، حصوات، تشوهات\n• قد تحتاجي مضاد حيوي وقائي\n• بروبيوتيك مهبلي\n• إستروجين موضعي (بعد سن اليأس)\n\n⚠️ **طوارئ/راجع طبيب لو:**\n• حمى عالية (فوق 38.5°)\n• ألم ظهر أو جنب شديد\n• غثيان وقيء\n• دم كثير في البول\n• لا تحسن خلال 2-3 أيام من المضاد\n• حامل\n• عندك سكري أو مشاكل كلى\n• رجل عنده أعراض (نادر - يحتاج فحص)\n\n💡 **الوقاية:**\n• شرب ماء كافي يومياً\n• لا تحبس البول\n• تبول بانتظام كل 2-3 ساعات\n• نظافة شخصية جيدة\n• توت بري منتظم\n• بروبيوتيك",
    drugs: ["سيبروفلوكساسين 500mg","يوريكالم للحرقان","عصير توت بري","أكمل المضاد كاملاً"]
  },
/* ========== أمراض نفسية وعصبية ========== */

  "اكتئاب": {
    keywords: ["اكتئاب","depression","حزن","زهق","ملل","مكتئب","يأس"],
    response: "📋 **الاكتئاب (Depression):**\n\n🔹 **الأعراض (5 أو أكثر لمدة أسبوعين+):**\n• حزن أو مزاج منخفض معظم اليوم\n• فقدان متعة في كل شيء\n• تغير وزن (زيادة أو نقصان)\n• أرق أو نوم كثير\n• تعب وفقدان طاقة\n• شعور بعدم القيمة أو ذنب\n• صعوبة تركيز واتخاذ قرارات\n• أفكار موت أو انتحار\n• انسحاب اجتماعي\n\n💊 **العلاج الدوائي:**\n• **مضادات اكتئاب SSRI (الخط الأول):**\n  - بروزاك (Fluoxetine) 20mg\n  - زولوفت (Sertraline) 50-200mg\n  - لوسترال، سيبرالكس\n• **ملاحظات مهمة:**\n  - تحتاج 2-4 أسابيع لتبدأ مفعول\n  - لا توقف فجأة (انسحاب خطير)\n  - قد تحتاج 6-12 شهر أو أكثر\n  - آثار جانبية أول أسبوعين ثم تتحسن\n\n🧠 **العلاج النفسي (مهم جداً!):**\n• **العلاج المعرفي السلوكي (CBT):**\n  - الأكثر فعالية\n  - يغير أنماط التفكير السلبية\n• العلاج الجماعي\n• العلاج الأسري\n• بنفس فعالية الدواء أو أكثر!\n\n💪 **علاج ذاتي (أساسي!):**\n• **رياضة منتظمة:**\n  - 30 دقيقة يومياً\n  - مضاد اكتئاب طبيعي\n  - تفرز إندورفين\n• **روتين يومي منتظم:**\n  - استيقاظ ونوم بنفس الوقت\n  - وجبات منتظمة\n  - مهام يومية\n• **تعرض لشمس:**\n  - 15-30 دقيقة صباحاً\n  - خاصة في الشتاء\n• **تواصل اجتماعي:**\n  - لو صعب، ابدأ بشخص واحد\n  - مكالمة أو رسالة\n• **هوايات:**\n  - لو ما عندك متعة، افعلها رغماً\n  - المتعة ترجع تدريجياً\n\n🍎 **نظام غذائي:**\n• أوميجا 3 (سمك دهني)\n• فيتامين D\n• فيتامين B المركب\n• تجنب: كحول، سكريات كثيرة\n• وجبات منتظمة\n\n⚠️ **طوارئ - اتصل فوراً لو:**\n• أفكار انتحارية\n• خطة للانتحار\n• أذية نفس\n• خطر على الآخرين\n**الخط الساخن: 08001110000**\n\n💡 **متى تطلب مساعدة:**\n• الأعراض تعيق حياتك\n• أكثر من أسبوعين\n• لا تتحسن بمفردك\n• اكتئاب ليس ضعف - مرض يُعالج!\n\n🔬 **أنواع خاصة:**\n• اكتئاب ما بعد الولادة\n• اكتئاب موسمي (SAD)\n• اكتئاب ثنائي القطب\n• كل واحد له علاج مختلف",
    drugs: ["بروزاك 20mg","زولوفت 50mg","علاج نفسي CBT","رياضة ونمط حياة"]
  },

  "صداع_نصفي": {
    keywords: ["صداع نصفي","شقيقة","migraine","ميجرين","صداع شديد"],
    response: "📋 **الصداع النصفي (Migraine/الشقيقة):**\n\n🔹 **الأعراض:**\n• صداع نابض شديد (عادة جانب واحد)\n• مدة 4-72 ساعة\n• يزيد مع الحركة\n• غثيان وقيء\n• حساسية شديدة للضوء والصوت\n• **أورا (Aura) قبلها (30%):**\n  - ومضات ضوء، خطوط متعرجة\n  - نقاط عمياء\n  - تنميل وجه أو يد\n\n⚡ **المثيرات (Triggers):**\n• قلة/كثرة نوم\n• تخطي وجبات\n• ضغط نفسي\n• تغيرات هرمونية (دورة شهرية)\n• أطعمة: جبن قديم، شوكولاتة، كحول\n• أضواء ساطعة أو وامضة\n• روائح قوية\n• تغيرات جو\n\n💊 **علاج النوبة:**\n• **خفيفة-متوسطة:**\n  - إيبوبروفين 600-800mg فوراً\n  - أو نابروكسين 500mg\n  - أو باراسيتامول 1000mg\n• **شديدة:**\n  - تريبتان: سوماتريبتان 50-100mg\n  - ريزاتريبتان، زولميتريبتان\n  - يُأخذ أول ما تبدأ النوبة\n• **غثيان:**\n  - ميتوكلوبراميد (بريمبيران)\n• **طوارئ:**\n  - كورتيزون حقن\n  - سوائل وريدية\n\n🛡️ **علاج وقائي (لو نوبات متكررة):**\n• **حاصرات بيتا:** بروبرانولول\n• **مضادات اكتئاب:** أميتريبتيلين\n• **مضادات صرع:** توباماكس\n• **حقن بوتكس:** كل 3 شهور\n• **أجسام مضادة CGRP:** علاج حديث\n• يُأخذون يومياً لشهور\n\n💡 **إدارة ذاتية:**\n• **يوميات صداع:**\n  - سجل: متى، مدة، شدة، مثيرات\n  - اكتشف نمطك الخاص\n• **نمط حياة منتظم:**\n  - نوم 7-8 ساعات بنفس الوقت\n  - وجبات منتظمة\n  - ماء كافي\n• **إدارة توتر:**\n  - تمارين استرخاء\n  - يوغا، تأمل\n  - تنفس عميق\n• **رياضة منتظمة** (لكن لا مجهود مفاجئ)\n\n🏠 **أثناء النوبة:**\n• غرفة مظلمة وهادئة\n• كمادات باردة على الجبهة\n• كمادات ساخنة على الرقبة\n• نم لو ممكن\n• كافيين قليل قد يساعد\n\n⚠️ **راجع طبيب فوراً لو:**\n• صداع مفاجئ شديد (صاعقة)\n• مع حمى وتصلب رقبة\n• تشوش رؤية أو ازدواج\n• ضعف أو تنميل لا يزول\n• صعوبة كلام\n• تغير في الشخصية\n• أول مرة بعد سن 50\n\n💡 العلاج الوقائي يقلل النوبات 50% أو أكثر",
    drugs: ["سوماتريبتان 100mg للنوبة","إيبوبروفين 600mg","بروبرانولول وقائي","يوميات صداع"]
  },
  /* ========== أمراض الجلد ========== */

  "اكزيما": {
    keywords: ["اكزيما","eczema","التهاب جلد","جلد جاف","احمرار جلد","تقشير"],
    response: "📋 **الأكزيما (Eczema/التهاب الجلد التأتبي):**\n\n🔹 **الأعراض:**\n• جفاف شديد وتقشر\n• حكة شديدة (خاصة ليلاً)\n• احمرار والتهاب\n• بقع سميكة متقشرة\n• تشققات وجروح صغيرة\n• قد تنز سائل وتتقشر\n• الأشيع: ثنيات (كوع، خلف ركبة، رقبة)\n\n💊 **العلاج:**\n• **كورتيزون موضعي (حسب الشدة):**\n  - خفيف: هيدروكورتيزون 1%\n  - متوسط: موميتازون (Elocom)\n  - قوي: بيتاميثازون\n  - يُستخدم مرتين يومياً لمدة قصيرة فقط\n  - ثم تخفيض تدريجي\n• **مثبطات مناعة موضعية:**\n  - تاكروليموس (Protopic)\n  - بيميكروليموس (Elidel)\n  - للوجه والمناطق الحساسة\n• **مضاد هيستامين:**\n  - للحكة الليلية\n  - هيدروكسيزين، سيتريزين\n• **مضاد حيوي:** لو التهاب بكتيري\n\n🧴 **الترطيب (الأهم!):**\n• مرطب سميك 3-4 مرات يومياً\n• مباشرة بعد الاستحمام (خلال 3 دقائق)\n• أفضل المرطبات:\n  - CeraVe, Cetaphil\n  - Eucerin, Aquaphor\n  - فازلين للحالات الشديدة\n• كلما أكثر، أحسن!\n\n🚿 **العناية بالجلد:**\n• حمام فاتر (ليس ساخن)\n• 5-10 دقائق فقط\n• صابون لطيف بدون عطور (Dove, Cetaphil)\n• تربيت بمنشفة (لا فرك)\n• ملابس قطنية ناعمة\n• تجنب: صوف، أقمشة خشنة\n\n🚫 **تجنب المثيرات:**\n• عطور ومواد كيميائية\n• صابون قاسي ومنظفات\n• عرق (حافظ على برودة)\n• توتر وضغط نفسي\n• بعض الأطعمة (سجل ولاحظ)\n• غبار وحيوانات أليفة\n\n🍎 **نظام حياة:**\n• أوميجا 3 (سمك أو مكمل)\n• بروبيوتيك\n• فيتامين D\n• تجنب: سكريات، أكل مصنع\n• رطوبة منزل 40-50%\n\n⚠️ **راجع طبيب لو:**\n• لا تحسن مع العلاج\n• التهاب شديد أو صديد\n• حمى\n• انتشار سريع\n• تأثير على النوم والحياة\n• أعراض عدوى فيروسية (حويصلات)\n\n💡 **للأطفال:**\n• شائع جداً (20% من الأطفال)\n• 80% يتحسنون مع الكبر\n• نفس العلاج بجرعات أقل\n• قص أظافر لمنع الخدش",
    drugs: ["كريم إيلوكوم","مرطب سيرافي 4 مرات يومياً","سيتريزين للحكة","تجنب المثيرات"]
  },

  "صدفية": {
    keywords: ["صدفية","psoriasis","بقع حمراء","تقشر فضي","قشور"],
    response: "📋 **الصدفية (Psoriasis):**\n\n🔹 **الأعراض:**\n• بقع حمراء مرتفعة\n• قشور فضية سميكة\n• جلد جاف متشقق (قد ينزف)\n• حكة أو حرقان\n• أظافر سميكة أو منقرة\n• مفاصل متورمة (صدفية مفصلية)\n• الأشيع: كوع، ركبة، فروة رأس، ظهر\n\n💊 **العلاج الموضعي (خفيف-متوسط):**\n• **كورتيزون قوي:**\n  - كلوبيتازول (Dermovate)\n  - بيتاميثازون\n  - للجسم فقط، ليس الوجه\n• **فيتامين D:**\n  - كالسيبوتريول (Daivonex)\n  - يُدهن مرتين يومياً\n  - يُخلط مع كورتيزون أحياناً\n• **قطران الفحم:**\n  - كريمات أو شامبو\n  - رائحة كريهة لكن فعال\n• **حمض الساليسيليك:**\n  - يزيل القشور\n\n💊 **العلاج الضوئي:**\n• UVB ضيق النطاق\n• 3 مرات أسبوعياً\n• فعال جداً للحالات المنتشرة\n• عيادات متخصصة\n\n💊 **علاج جهازي (حالات شديدة):**\n• **أدوية تقليدية:**\n  - ميثوتريكسات\n  - سايكلوسبورين\n  - أسيتريتين\n• **أدوية بيولوجية (حديثة ومكلفة):**\n  - هيوميرا (Humira)\n  - كوسينتكس (Cosentyx)\n  - ستيلارا (Stelara)\n  - حقن كل أسبوعين-شهر\n  - نتائج ممتازة جداً\n\n🍎 **نمط حياة:**\n• وزن صحي (السمنة تزيد الأعراض)\n• تجنب كحول وتدخين\n• إدارة توتر (مثير رئيسي)\n• حمية البحر المتوسط\n• أوميجا 3\n• فيتامين D\n\n☀️ **الشمس:**\n• تعرض معتدل يفيد (15-20 دقيقة)\n• لا تحرق الجلد!\n• البحر الميت علاج شهير\n\n⚠️ **راجع طبيب لو:**\n• تغطي مساحة كبيرة (أكثر من 10%)\n• تؤثر على حياتك\n• التهاب مفاصل\n• لا تستجيب للعلاجات الموضعية\n• صدفية بثرية (صديدية)\n\n💡 **حقائق:**\n• ليست معدية!\n• مرض مناعي ذاتي\n• وراثي (لو أحد الوالدين عنده، 10% احتمال)\n• مزمن لكن يمكن السيطرة عليه\n• فترات هدوء وانتكاس",
    drugs: ["كريم ديرموفيت + دايفونيكس","علاج ضوئي UVB","ميثوتريكسات للشديد","إدارة توتر"]
  },

  "فطريات": {
    keywords: ["فطريات","tinea","سعفة","فطر","حكة قدم","قدم رياضي"],
    response: "📋 **العدوى الفطرية (Fungal Infections):**\n\n🔹 **الأنواع الشائعة:**\n• **قدم رياضي (Athlete's foot):**\n  - بين أصابع القدم\n  - حكة، احمرار، تقشر، تشققات\n• **سعفة الجسم (Ringworm):**\n  - بقع دائرية حمراء\n  - حواف مرتفعة\n  - مركز أفتح\n• **سعفة الأظافر:**\n  - أظافر سميكة صفراء\n  - هشة ومتفتتة\n• **فطريات المناطق الحساسة:**\n  - حكة شديدة\n  - احمرار\n• **نخالة مبرقشة (Pityriasis versicolor):**\n  - بقع بيضاء/بنية على الصدر والظهر\n\n💊 **العلاج الموضعي:**\n• **كريمات مضادة فطريات:**\n  - كلوتريمازول (Canesten)\n  - ميكونازول\n  - تيربينافين (Lamisil)\n  - يُدهن مرتين يومياً\n  - استمر أسبوعين بعد الشفاء!\n• **بودرة:** للوقاية والرطوبة\n• **شامبو:** للفروة والنخالة\n  - كيتوكونازول 2%\n  - سيلينيوم سلفايد\n\n💊 **علاج فموي (للحالات الشديدة):**\n• **تيربينافين أقراص:**\n  - 250mg يومياً\n  - 2-6 أسابيع حسب المكان\n• **فلوكونازول:**\n  - جرعة واحدة أو أسبوعية\n• **للأظافر:**\n  - 3-6 شهور علاج\n  - صعبة العلاج\n\n🛡️ **الوقاية (مهمة جداً!):**\n• **للقدمين:**\n  - جفف جيداً بين الأصابع\n  - جوارب قطنية تمتص العرق\n  - غيرها يومياً\n  - أحذية تتنفس\n  - لا تمشي حافي في أماكن عامة\n  - بودرة مضادة فطريات\n• **للجسم:**\n  - نظافة وجفاف\n  - ملابس فضفاضة\n  - لا مشاركة مناشف أو ملابس\n• **للمناطق الحساسة:**\n  - ملابس داخلية قطنية\n  - غيرها يومياً\n  - جففها جيداً\n\n⚠️ **راجع طبيب لو:**\n• لا تحسن خلال 2-4 أسابيع\n• انتشار رغم العلاج\n• عدوى شديدة أو مؤلمة\n• حمى أو صديد\n• عندك سكري أو ضعف مناعة\n• فطريات أظافر (تحتاج علاج فموي)\n\n💡 **نصائح:**\n• الفطريات تحب الدفء والرطوبة\n• علاج كل أفراد الأسرة المصابين\n• نظف الأحذية والجوارب\n• غسيل ساخن للملابس",
    drugs: ["كريم لاميزيل موضعي","بودرة مضادة فطريات","تيربينافين أقراص للشديد","نظافة وجفاف"]
  },

  /* ========== أمراض العيون ========== */

  "رمد": {
    keywords: ["رمد","conjunctivitis","التهاب ملتحمة","عين حمراء","صديد عين"],
    response: "📋 **التهاب الملتحمة (Conjunctivitis/الرمد):**\n\n🔹 **الأنواع:**\n• **فيروسي (الأشيع):**\n  - عين حمراء ودامعة\n  - إفرازات مائية\n  - معدي جداً\n  - يزول لوحده خلال أسبوع\n• **بكتيري:**\n  - إفرازات صفراء/خضراء سميكة\n  - عين ملتصقة بالصباح\n  - يحتاج مضاد حيوي\n• **حساسية:**\n  - حكة شديدة\n  - دموع\n  - في العينين معاً\n  - موسمي\n\n💊 **العلاج:**\n• **فيروسي:**\n  - كمادات باردة\n  - دموع صناعية\n  - ينتهي لوحده\n• **بكتيري:**\n  - قطرة مضاد حيوي:\n    * كلورامفينيكول\n    * توبراميسين (Tobrex)\n    * موكسيفلوكساسين (Vigamox)\n  - 4-6 مرات يومياً\n  - 5-7 أيام\n• **حساسية:**\n  - قطرة مضاد هيستامين (Patanol)\n  - كمادات باردة\n  - تجنب المثيرات\n\n🏠 **العناية المنزلية:**\n• كمادات ماء دافئ أو بارد\n• نظف الإفرازات بقطن معقم\n• دموع صناعية بدون مواد حافظة\n• لا تضع عدسات لاصقة\n• لا مكياج\n• نظافة شخصية ممتازة\n\n🚫 **منع العدوى:**\n• اغسل يديك كثيراً\n• لا تلمس أو تفرك عينيك\n• لا تشارك مناشف أو وسائد\n• غير وسادة يومياً\n• نظف نظارات\n• ارمي مكياج عيون قديم\n• ابق بالبيت (معدي لمدة أسبوع)\n\n⚠️ **راجع طبيب فوراً لو:**\n• ألم عين شديد\n• تشوش رؤية\n• حساسية شديدة للضوء\n• إفرازات كثيفة جداً\n• لا تحسن خلال 3-4 أيام\n• عند حديثي الولادة (خطير!)\n\n💡 **للرضع:**\n• رمد الولادة (Ophthalmia neonatorum)\n• خطير جداً\n• طوارئ فورية\n• قد يسبب عمى",
    drugs: ["قطرة توبريكس","كمادات باردة","دموع صناعية","نظافة شخصية"]
  },

  /* ========== أمراض الأذن والأنف ========== */

  "التهاب_اذن": {
    keywords: ["التهاب اذن","وجع اذن","ear infection","اذن","otitis"],
    response: "📋 **التهاب الأذن (Otitis):**\n\n🔹 **التهاب الأذن الوسطى (الأشيع عند الأطفال):**\n• **أعراض:**\n  - ألم أذن شديد\n  - ضعف سمع مؤقت\n  - امتلاء وضغط\n  - حمى\n  - سائل يخرج من الأذن (لو انثقب الطبل)\n  - عند الرضع: بكاء، شد الأذن، صعوبة نوم\n• **علاج:**\n  - مسكن: إيبوبروفين أو باراسيتامول\n  - مضاد حيوي (لو بكتيري):\n    * أموكسيسيلين 500mg 3 مرات\n    * أو أوجمنتين\n    * 7-10 أيام\n  - كمادات دافئة\n  - قد يُفتح الطبل جراحياً (لو سائل مستمر)\n\n🔹 **التهاب الأذن الخارجية (أذن السباح):**\n• **أعراض:**\n  - حكة\n  - ألم عند شد الأذن أو الضغط\n  - احمرار وتورم\n  - إفرازات\n• **علاج:**\n  - قطرة مضاد حيوي + كورتيزون:\n    * Otosporin\n    * Ciprodex\n  - 3-4 مرات يومياً 7-10 أيام\n  - خل أبيض مخفف (وقاية)\n  - جفف الأذن جيداً بعد السباحة\n  - لا أعواد قطن!\n\n⚠️ **راجع طبيب فوراً لو:**\n• ألم شديد جداً\n• حمى عالية\n• سائل أو دم من الأذن\n• تورم خلف الأذن\n• دوخة أو فقدان توازن\n• ضعف سمع مستمر\n• أعراض تسوء\n\n🛡️ **الوقاية:**\n• لا تدخل أي شيء في الأذن\n• جفف الأذن بعد السباحة\n• علاج حساسية ونزلات برد\n• لا تدخن حول الأطفال\n• رضاعة طبيعية (تحمي الرضع)",
    drugs: ["أموكسيسيلين 500mg","قطرة أوتوسبورين","إيبوبروفين للألم","كمادات دافئة"]
  },

  /* ========== أمراض النساء ========== */

  "التهاب_مهبلي": {
    keywords: ["التهاب مهبلي","vaginitis","حكة مهبلية","افرازات","فطريات مهبلية"],
    response: "📋 **الالتهابات المهبلية:**\n\n🔹 **عدوى فطرية (Yeast infection) - الأشيع:**\n• **أعراض:**\n  - حكة وحرقان شديد\n  - إفرازات بيضاء سميكة (جبن قريش)\n  - احمرار وتورم\n  - ألم عند التبول أو الجماع\n• **علاج:**\n  - كريم مضاد فطريات:\n    * كلوتريمازول (Canesten)\n    * ميكونازول\n  - لبوس مهبلي 1-3 أيام\n  - أو فلوكونازول 150mg جرعة واحدة فموية\n• **وقاية:**\n  - ملابس داخلية قطنية\n  - تجنب غسول مهبلي\n  - جففي جيداً\n  - بروبيوتيك\n  - زبادي بدون سكر\n\n🔹 **التهاب بكتيري (Bacterial vaginosis):**\n• **أعراض:**\n  - إفرازات رمادية/بيضاء\n  - رائحة سمك (خاصة بعد الجماع)\n  - حكة خفيفة\n• **علاج:**\n  - ميترونيدازول (Flagyl):\n    * أقراص 500mg مرتين 7 أيام\n    * أو جل مهبلي\n  - كليندامايسين كريم\n  - لا كحول مع الفلاجيل!\n\n🔹 **داء المشعرات (Trichomoniasis) - منقول جنسياً:**\n• **أعراض:**\n  - إفرازات صفراء/خضراء رغوية\n  - رائحة كريهة\n  - حكة واحمرار شديد\n  - ألم عند التبول\n• **علاج:**\n  - ميترونيدازول 2 جرام جرعة واحدة\n  - أو 500mg مرتين 7 أيام\n  - **علاج الشريك ضروري!**\n\n⚠️ **راجعي طبيبة لو:**\n• أول مرة تحصل معك\n• حامل\n• أعراض شديدة\n• حمى\n• ألم بطن\n• تكرر أكثر من 4 مرات سنوياً\n• لا تحسن بالعلاج\n\n🚫 **تجنبي:**\n• غسول مهبلي (يقتل البكتيريا النافعة)\n• صابون معطر\n• فقاعات حمام\n• ملابس ضيقة\n• بقاء ملابس رياضة مبللة\n• مناديل معطرة\n\n💡 **نصائح:**\n• المهبل ينظف نفسه\n• اغسلي بماء فقط من الخارج\n• امسحي من الأمام للخلف\n• غيري فوط صحية بانتظام\n• قطن 100%",
    drugs: ["كانستن لبوس","فلوكونازول 150mg","فلاجيل للبكتيري","بروبيوتيك"]
  },
  "كحة": {
    keywords: ["كحة","سعال","سعله","كحه","بلغم","cough"],
    response: "السعال قد يكون:\n\n🔹 فيروسي (برد/إنفلونزا): الأكثر شيوعاً\n🔹 حساسية صدرية\n🔹 التهاب شعبي\n🔹 ارتجاع المريء\n\n💊 العلاج المنزلي:\n- شرب سوائل دافئة (زنجبيل، عسل، ليمون)\n- استنشاق بخار ماء دافئ\n- رفع الوسادة عند النوم\n- العسل الطبيعي (ملعقة قبل النوم)\n\n⚠️ راجع طبيب لو:\n- كحة أكثر من 3 أسابيع\n- بلغم دموي\n- ضيق تنفس شديد\n- حمى عالية مستمرة"
  },
  "وجع بطن": {
    keywords: ["بطني","بطن","معدة","معده","امساك","اسهال","مغص","قولون"],
    response: "ألم البطن له أسباب متعددة:\n\n🔹 عسر هضم أو حموضة\n🔹 القولون العصبي\n🔹 إمساك أو إسهال\n🔹 التهاب معوي\n🔹 التهاب زائدة (ألم حاد يمين أسفل)\n\n💊 العلاج:\n- نظام غذائي خفيف (موز، أرز، تفاح)\n- شرب ماء كثير\n- تجنب الطعام الدسم والحار\n- يانسون أو نعناع دافئ\n\n⚠️ طوارئ لو:\n- ألم حاد مفاجئ\n- قيء مستمر أو دموي\n- براز أسود أو دموي\n- انتفاخ شديد مع عدم خروج غازات"
  },
  "وجع ظهر": {
    keywords: ["ظهري","ظهر","ضهر","ضهري","فقرات","عمود فقري","back pain"],
    response: "ألم الظهر شائع جداً:\n\n🔹 شد عضلي: الأكثر شيوعاً\n🔹 وضعية جلوس خاطئة\n🔹 حمل أثقال بطريقة خاطئة\n🔹 انزلاق غضروفي (ديسك)\n🔹 التهاب مفاصل\n\n💊 العلاج:\n- راحة لكن ليست كاملة (حركة خفيفة مفيدة)\n- كمادات دافئة\n- مسكن خفيف\n- تمارين إطالة لطيفة\n- تحسين وضعية الجلوس\n\n⚠️ راجع طبيب لو:\n- ألم ينزل للساق مع تنميل\n- ضعف في الساقين\n- فقدان تحكم في البول/البراز\n- ألم بعد إصابة\n- ألم مع حمى"
  },
  "حساسية": {
    keywords: ["حساسية","حساسيه","هرش","حكة","طفح","جلدي","allergy"],
    response: "الحساسية أنواع:\n\n🔹 حساسية جلدية: احمرار، حكة، طفح\n🔹 حساسية تنفسية: عطس، رشح، كحة\n🔹 حساسية طعام: غثيان، إسهال\n\n💊 العلاج:\n- تجنب المسبب (غبار، حيوانات، طعام معين)\n- مضادات هيستامين (حسب استشارة)\n- كريم مهدئ للجلد\n- كمادات باردة\n\n⚠️ طوارئ لو:\n- صعوبة تنفس\n- تورم في الوجه أو الحلق\n- دوخة شديدة"
  },
  "حرارة": {
    keywords: ["حرارة","حمى","سخونة","سخونه","fever","حراره"],
    response: "الحمى دفاع الجسم ضد العدوى:\n\n🔹 فوق 38°: حمى خفيفة\n🔹 فوق 39°: حمى متوسطة\n🔹 فوق 40°: حمى عالية\n\n💊 العلاج:\n- خافض حرارة (باراسيتامول أو ايبوبروفين)\n- شرب سوائل كثيرة\n- حمام فاتر (ليس بارد)\n- راحة تامة\n- ملابس خفيفة\n\n⚠️ طوارئ لو:\n- حمى فوق 40° ومستمرة\n- تشنجات\n- طفح جلدي منتشر\n- صعوبة تنفس\n- عدم استجابة"
  },
  "ركبة": {
    keywords: ["ركبة","ركبتي","ركب","مفصل","knee"],
    response: "ألم الركبة له أسباب:\n\n🔹 إجهاد أو شد عضلي\n🔹 خشونة المفاصل\n🔹 التهاب الأوتار\n🔹 إصابة غضروف\n🔹 زيادة الوزن\n\n💊 العلاج:\n- راحة وتجنب المجهود\n- كمادات باردة أول 48 ساعة\n- رفع الساق عند الاستلقاء\n- تمارين تقوية خفيفة\n- خسارة وزن لو زائد\n\n⚠️ راجع طبيب لو:\n- ورم شديد\n- عدم قدرة على المشي\n- الركبة محمرة وساخنة\n- ألم مع صوت طقطقة"
  },
  "قلق": {
    keywords: ["قلق","قلقان","توتر","خوف","anxiety","اكتئاب"],
    response: "القلق والتوتر طبيعي لكن المبالغة مشكلة:\n\n🔹 أعراض القلق:\n- خفقان قلب\n- تعرق\n- صعوبة تركيز\n- أرق\n- توتر عضلي\n\n💊 العلاج:\n- تمارين تنفس عميق\n- رياضة منتظمة\n- نوم كافي 7-8 ساعات\n- تقليل كافيين\n- تأمل ويوغا\n- كلام مع أصدقاء\n\n⚠️ راجع أخصائي نفسي لو:\n- يعيق حياتك اليومية\n- أفكار انتحارية\n- نوبات هلع متكررة\n- لا تستطيع السيطرة عليه"
  },
  "نوم": {
    keywords: ["نوم","ارق","مانمتش","تعب","sleep","insomnia"],
    response: "نصائح للنوم الجيد:\n\n🔹 نظافة النوم:\n- نم واستيقظ بنفس الوقت يومياً\n- غرفة مظلمة وباردة وهادئة\n- سرير مريح\n- لا شاشات قبل النوم بساعة\n\n🔹 نمط الحياة:\n- رياضة بانتظام (ليس قبل النوم)\n- تجنب كافيين بعد الظهر\n- وجبة خفيفة مساءً\n- استرخاء قبل النوم (قراءة، حمام دافئ)\n\n💊 حلول طبيعية:\n- شاي بابونج\n- حليب دافئ\n- تمارين تنفس\n\n⚠️ راجع طبيب لو:\n- أرق مزمن أكثر من شهر\n- شخير شديد\n- توقف تنفس أثناء النوم"
  }
};
 

function initAI(){
  const chatWindow = $('chatWindow');
  const chatInput = $('chatInput');
  const sendBtn = $('sendChatBtn');
  const voiceBtn = $('voiceChatBtn');
  
  let chatHistory = JSON.parse(localStorage.getItem('chat_history_v2') || '[]');
  
  function addMessage(text, who='bot'){
    const div = document.createElement('div');
    div.className = `msg ${who}`;
    div.innerHTML = text.replace(/\n/g, '<br>');
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    
    chatHistory.push({text, who, time: new Date().toISOString()});
    if(chatHistory.length > 100) chatHistory.shift();
    localStorage.setItem('chat_history_v2', JSON.stringify(chatHistory));
  }
  
  chatHistory.forEach(m => addMessage(m.text, m.who));
  
/* ═══════════════════════════════════════════════════════════════
   🧠 AI الطبي المحسّن - مع فهم أفضل
   ═══════════════════════════════════════════════════════════════ */

function analyzeQuery(query) {
  const q = normalizeArabic(query);
  
  // 🚨 فحص طوارئ
  const emergencyKeywords = [
    "صعوبة تنفس", "ضيق نفس", "الم صدر", "ألم صدر",
    "فقدان وعي", "اغماء", "إغماء", "نزيف شديد",
    "كسر عظم", "حرق كبير", "جلطة", "شلل",
    "تنميل نص جسم", "دوخة شديدة", "دوخه", "تشنجات"
  ];
  
  if (emergencyKeywords.some(keyword => q.includes(normalizeArabic(keyword)))) {
    playEmergencyAlert();
    return `🚨 **تحذير طوارئ!**\n\nالأعراض التي ذكرتها **خطيرة جداً وتحتاج تدخل فوري**\n\n📞 **اتصل بالإسعاف الآن:**\n• مصر: 123\n• السعودية: 997\n• الإمارات: 998/999\n• الأردن: 911\n• الكويت: 112\n\n⏱️ **كل دقيقة مهمة - لا تتأخر!**`;
  }
  
  // 🔍 استخراج الأعراض
  const symptoms = extractSymptoms(q);
  
  // 🧠 البحث الذكي في قاعدة البيانات
  let bestMatch = null;
  let highestScore = 0;
  
  for (let topic in medicalKB) {
    const data = medicalKB[topic];
    
    for (let keyword of data.keywords) {
      const score = fuzzyMatch(keyword, q);
      
      if (score > highestScore && score >= 50) {
        highestScore = score;
        bestMatch = data;
      }
    }
  }
  
  // لو لقى تطابق جيد (60%+)
  if (bestMatch && highestScore >= 60) {
    console.log(`✅ تطابق ${highestScore.toFixed(0)}% - عرض النتيجة`);
    return bestMatch.response;
  }
  
  // لو تطابق متوسط (50-59%)
  if (bestMatch && highestScore >= 50) {
    return `🤔 **هل تقصد أحد هذه الحالات؟**\n\n${bestMatch.response.split('\n').slice(0, 6).join('\n')}\n\n💡 **أو وضّح أكثر:** صف الأعراض بالتفصيل`;
  }
  
  // لو لقى أعراض لكن مش disease
  if (symptoms.length > 0) {
    const possibleDiseases = symptomToDisease(symptoms);
    if (possibleDiseases.length > 0) {
      return `🩺 **بناءً على الأعراض:**\n\nقد تكون:\n${possibleDiseases.map(d => `• ${d.replace('_', ' ')}`).join('\n')}\n\n💡 اسأل بالتحديد عن أحدها للحصول على معلومات مفصلة`;
    }
  }
  
  // لو مفيش نتيجة
  return `شكراً على سؤالك 🩺\n\n**لم أفهم تماماً.** ساعدني بـ:\n\n✅ **وصف تفصيلي:**\n• مكان الألم/العرض\n• شدته (خفيف/متوسط/شديد)\n• متى بدأ\n• هل معاه أعراض أخرى\n\n📚 **أو اسأل مباشرة عن:**\nانفلونزا، صداع نصفي، قولون عصبي، ضغط دم، سكري، حموضة، إمساك، نقرس، حصوات، بواسير، اكتئاب، حساسية\n\n💡 **مثال:** "عندي صداع شديد وغثيان"`;
}

function playEmergencyAlert() {
  // صوت تحذير
  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      beep(1200, 0.3);
    }, i * 400);
  }
  
  // اهتزاز
  if ('vibrate' in navigator) {
    navigator.vibrate([500, 200, 500, 200, 500]);
  }
}

// تحسين fuzzyMatch
function fuzzyMatch(keyword, query) {
  keyword = normalizeArabic(keyword);
  query = normalizeArabic(query);
  
  // تطابق تام
  if (keyword === query) return 100;
  
  // يحتوي
  if (query.includes(keyword) || keyword.includes(query)) return 95;
  
  // تطابق الأحرف
  let matches = 0;
  const minLen = Math.min(keyword.length, query.length);
  
  for (let i = 0; i < minLen; i++) {
    if (keyword[i] === query[i]) matches++;
  }
  
  const similarity = (matches / Math.max(keyword.length, query.length)) * 100;
  
  // بداية متشابهة
  if (keyword.startsWith(query.slice(0, 3)) || query.startsWith(keyword.slice(0, 3))) {
    return Math.max(similarity, 75);
  }
  
  // تطابق كلمات
  const keywordWords = keyword.split(' ');
  const queryWords = query.split(' ');
  let wordMatches = 0;
  
  keywordWords.forEach(kw => {
    if (queryWords.some(qw => qw.includes(kw) || kw.includes(qw))) {
      wordMatches++;
    }
  });
  
  const wordScore = (wordMatches / keywordWords.length) * 100;
  
  return Math.max(similarity, wordScore);
}
  
  function handleSend(){
    const text = chatInput.value.trim();
    if(!text) return;
    
    addMessage(text, 'user');
    chatInput.value = '';
    
    addMessage('...جاري التحليل', 'bot');
    
    setTimeout(()=>{
      const msgs = chatWindow.querySelectorAll('.msg.bot');
      if(msgs.length) msgs[msgs.length-1].remove();
      
      const reply = analyzeQuery(text);
      addMessage(reply, 'bot');
      
      if('speechSynthesis' in window){
        const utterance = new SpeechSynthesisUtterance(reply.replace(/\n/g, ' ').replace(/🔹|💊|⚠️|✅|🔴|💡|🚨|🩺/g, ''));
        utterance.lang = 'ar-SA';
        utterance.rate = 0.9;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }
      
      addLog(`سؤال AI: ${text.substring(0,30)}...`);
    }, 600);
  }
  
  sendBtn.addEventListener('click', handleSend);
  chatInput.addEventListener('keydown', (e)=> {
    if(e.key === 'Enter') handleSend();
  });
  
  voiceBtn.addEventListener('click', ()=>{
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SpeechRecognition) return alert('التعرف الصوتي غير مدعوم');
    
    const rec = new SpeechRecognition();
    rec.lang='ar-SA';
    rec.interimResults=false;
    
    voiceBtn.textContent = '🎤 استمع...';
    voiceBtn.disabled = true;
    
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      chatInput.value = transcript;
      voiceBtn.textContent = '🎤';
      voiceBtn.disabled = false;
      handleSend();
    };
    
    rec.onerror = () => {
      voiceBtn.textContent = '🎤';
      voiceBtn.disabled = false;
      alert('خطأ في التعرف الصوتي');
    };
    
    rec.start();
  });
  
  $$('.quick').forEach(btn => {
    btn.addEventListener('click', ()=> {
      chatInput.value = btn.dataset.q;
      handleSend();
    });
  });
}

/* ═══════════════════════════════════════════════════
   📊 BMI CALCULATOR
   ═══════════════════════════════════════════════════ */

let bmiHistory = JSON.parse(localStorage.getItem('bmi_history') || '[]');

function calculateBMI() {
  const height = parseFloat($('bmiHeight').value);
  const weight = parseFloat($('bmiWeight').value);
  
  if (!height || !weight || height < 100 || height > 250 || weight < 30 || weight > 300) {
    alert('⚠️ من فضلك أدخل قيم صحيحة!\n\nالطول: 100-250 سم\nالوزن: 30-300 كجم');
    return;
  }
  
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  const bmiRounded = bmi.toFixed(1);
  
  let category = '';
  let categoryColor = '';
  let emoji = '';
  let advice = '';
  let indicatorPosition = 0;
  
  if (bmi < 18.5) {
    category = 'نحيف';
    categoryColor = '#3b82f6';
    emoji = '🔵';
    advice = `
      <strong>🔵 أنت تحت الوزن الطبيعي</strong><br><br>
      💡 <strong>نصائح:</strong><br>
      • زيادة السعرات الحرارية بطريقة صحية<br>
      • تناول 5-6 وجبات صغيرة يومياً<br>
      • أكثر من البروتين<br>
      • تمارين مقاومة لبناء عضلات
    `;
    indicatorPosition = (bmi / 18.5) * 25;
  } else if (bmi < 25) {
    category = 'طبيعي';
    categoryColor = '#10b981';
    emoji = '🟢';
    advice = `
      <strong>🟢 ممتاز! وزنك مثالي وصحي</strong><br><br>
      💡 <strong>حافظ على صحتك:</strong><br>
      • استمر على نظام غذائي متوازن<br>
      • رياضة منتظمة 30 دقيقة يومياً<br>
      • نوم كافي 7-8 ساعات<br>
      • شرب ماء كثير
    `;
    indicatorPosition = 25 + ((bmi - 18.5) / (24.9 - 18.5)) * 25;
  } else if (bmi < 30) {
    category = 'زيادة وزن';
    categoryColor = '#f59e0b';
    emoji = '🟡';
    advice = `
      <strong>🟡 لديك زيادة في الوزن</strong><br><br>
      💡 <strong>نصائح للتحسين:</strong><br>
      • قلل السعرات 500 kcal يومياً<br>
      • تجنب سكريات ومشروبات غازية<br>
      • زيد خضروات وألياف<br>
      • رياضة كارديو 45 دقيقة 5 مرات أسبوعياً
    `;
    indicatorPosition = 50 + ((bmi - 25) / (29.9 - 25)) * 25;
  } else {
    category = 'سمنة';
    categoryColor = '#ef4444';
    emoji = '🔴';
    
    let obesityLevel = '';
    if (bmi < 35) obesityLevel = 'من الدرجة الأولى';
    else if (bmi < 40) obesityLevel = 'من الدرجة الثانية';
    else obesityLevel = 'مفرطة (الدرجة الثالثة)';
    
    advice = `
      <strong>🔴 سمنة ${obesityLevel}</strong><br><br>
      ⚠️ <strong>تحذير صحي:</strong><br>
      السمنة تزيد خطر: سكري، ضغط دم، قلب، مفاصل<br><br>
      💡 <strong>خطوات ضرورية:</strong><br>
      • استشر طبيب وأخصائي تغذية <strong>فوراً</strong><br>
      • افحص: سكر، ضغط، دهون<br>
      • ابدأ تدريجياً: مشي 15 دقيقة<br>
      • قلل الأكل الدسم والسكريات
    `;
    indicatorPosition = 75 + Math.min(((bmi - 30) / 10) * 25, 25);
  }
  
  const idealBMI = 22;
  const idealWeight = idealBMI * (heightInMeters * heightInMeters);
  const weightDiff = weight - idealWeight;
  
  let idealWeightText = '';
  if (Math.abs(weightDiff) < 2) {
    idealWeightText = `<strong>مثالي! 🎯</strong><br>وزنك الحالي ممتاز`;
  } else if (weightDiff > 0) {
    idealWeightText = `
      <strong>الوزن المثالي لك:</strong> ${idealWeight.toFixed(1)} كجم<br>
      يعني محتاج تخس: <strong style="color:#ef4444;">${weightDiff.toFixed(1)} كجم</strong><br>
      <span style="font-size:14px;">هدف واقعي: 0.5-1 كجم في الأسبوع ⏰</span>
    `;
  } else {
    idealWeightText = `
      <strong>الوزن المثالي لك:</strong> ${idealWeight.toFixed(1)} كجم<br>
      يعني محتاج تزيد: <strong style="color:#3b82f6;">${Math.abs(weightDiff).toFixed(1)} كجم</strong><br>
      <span style="font-size:14px;">هدف واقعي: 0.5 كجم في الأسبوع ⏰</span>
    `;
  }
  
  $('bmiResult').style.display = 'block';
  $('bmiValue').textContent = bmiRounded;
  $('bmiCategory').textContent = `${emoji} ${category}`;
  $('bmiCategory').style.background = categoryColor;
  $('bmiCategory').style.color = '#fff';
  $('bmiAdvice').innerHTML = advice;
  $('idealWeight').innerHTML = idealWeightText;
  
  $('bmiIndicator').style.left = `${Math.min(Math.max(indicatorPosition, 0), 100)}%`;
  
  const entry = {
    date: new Date().toISOString(),
    height,
    weight,
    bmi: bmiRounded,
    category
  };
  
  bmiHistory.unshift(entry);
  if (bmiHistory.length > 50) bmiHistory.pop();
  localStorage.setItem('bmi_history', JSON.stringify(bmiHistory));
  
  renderBMIHistory();
  
  addLog(`حساب BMI: ${bmiRounded} (${category})`);
  addPoints(10, 'حساب BMI');
  beep(880, 0.08);
  
  setTimeout(() => {
    $('bmiResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

function renderBMIHistory() {
  const list = $('bmiHistoryList');
  list.innerHTML = '';
  
  if (bmiHistory.length === 0) {
    list.innerHTML = '<li class="muted" style="list-style:none;text-align:center;padding:20px;">لا يوجد سجل</li>';
    return;
  }
  
  bmiHistory.slice(0, 20).forEach((entry) => {
    const date = new Date(entry.date);
    const dateStr = date.toLocaleDateString('ar-EG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    const timeStr = date.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit'
    });
    
    let emoji = '';
    let color = '';
    const bmi = parseFloat(entry.bmi);
    
    if (bmi < 18.5) {
      emoji = '🔵';
      color = '#3b82f6';
    } else if (bmi < 25) {
      emoji = '🟢';
      color = '#10b981';
    } else if (bmi < 30) {
      emoji = '🟡';
      color = '#f59e0b';
    } else {
      emoji = '🔴';
      color = '#ef4444';
    }
    
    const li = document.createElement('li');
    li.style.borderColor = color;
    li.innerHTML = `
      <div>
        <strong>${dateStr}</strong> <span style="color:var(--muted);font-size:13px;">${timeStr}</span><br>
        <span style="font-size:15px;">
          ${emoji} BMI: <strong style="color:${color};">${entry.bmi}</strong> (${entry.category})
          • الطول: ${entry.height} سم • الوزن: ${entry.weight} كجم
        </span>
      </div>
    `;
    list.appendChild(li);
  });
}

function initBMI() {
  console.log('🚀 تشغيل BMI Calculator...');
  
  const calcBtn = $('calcBmiBtn');
  const clearBtn = $('clearBmiBtn');
  
  if(!calcBtn || !clearBtn) {
    console.error('❌ أزرار BMI غير موجودة!');
    return;
  }
  
  calcBtn.addEventListener('click', calculateBMI);
  
  ['bmiHeight', 'bmiWeight'].forEach(id => {
    const el = $(id);
    if(el) {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') calculateBMI();
      });
    }
  });
  
  clearBtn.addEventListener('click', () => {
    if (confirm('هل تريد مسح كل سجل BMI؟')) {
      bmiHistory = [];
      localStorage.removeItem('bmi_history');
      renderBMIHistory();
      addLog('مسح سجل BMI');
      beep(600, 0.05);
    }
  });
  
  renderBMIHistory();
  console.log('✅ BMI Calculator جاهز!');
}

/* ═══════════════════════════════════════════════════
   🔓 نظام فتح قفل الصوت التلقائي
   ═══════════════════════════════════════════════════ */

let audioUnlocked = false;

function unlockAudio() {
  if (audioUnlocked) return;
  
  console.log('🔓 محاولة فتح قفل الصوت...');
  
  const sounds = [alarmRing, music];
  
  sounds.forEach(sound => {
    if (sound) {
      sound.volume = 0;
      const promise = sound.play();
      
      if (promise !== undefined) {
        promise
          .then(() => {
            sound.pause();
            sound.currentTime = 0;
            sound.volume = sound === music ? 0.15 : 1.0;
          })
          .catch(() => {});
      }
    }
  });
  
  audioUnlocked = true;
  console.log('✅ تم فتح قفل الصوت بنجاح!');
}

if (app) {
  ['click', 'touchstart', 'touchend'].forEach(eventType => {
    app.addEventListener(eventType, unlockAudio, { once: true });
  });
}

/* ═══════════════════════════════════════════════════
   🚀 تشغيل التطبيق عند تحميل الصفحة
   ═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', async () => {
  console.log('✅ الصفحة اتحملت - بدء التشغيل...');
  
  updatePointsDisplay();
  updateGameBadge();
  updateStreak();
  
  renderMeds();
  renderVitals();
  renderActivity();
  autoDark();
  initCalories();
  initExercises();
  initBreathing();
  initAI();
  initBMI();
  
  // 🔔 تحديث حالة الإشعارات
  setTimeout(() => {
    updateNotificationStatus();
  }, 1000);
  
  // 🎓 عرض Tutorial للمستخدمين الجدد
  try {
    const tutorialDone = await window.storage.get('tutorial_completed');
    if (!tutorialDone || tutorialDone.value !== 'true') {
      setTimeout(() => {
        startTutorial();
      }, 2000);
    }
  } catch {
    // لو مفيش storage متاح، عرض Tutorial
    setTimeout(() => {
      startTutorial();
    }, 2000);
  }
  
  console.log('✅ ✨ HEAL MATE v3.1 - جاهز للعمل! ✨');
});