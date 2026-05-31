// Setup API Base URL dynamically (relative path for production deployments, local port fallback for local front-end servers)
const API_BASE = window.location.port === '5000' || 
                 (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1' && window.location.protocol !== 'file:')
  ? ''
  : 'http://localhost:5000';

const form = document.getElementById('futureForm');
const resultEmpty = document.getElementById('resultEmpty');
const resultContent = document.getElementById('resultContent');
const futureMessage = document.getElementById('futureMessage');
const identityGrid = document.getElementById('identityGrid');
const nextMoves = document.getElementById('nextMoves');
const habitBox = document.getElementById('habitBox');
const warningBox = document.getElementById('warningBox');
const mantraBox = document.getElementById('mantraBox');
const errorBox = document.getElementById('errorBox');
const loadingState = document.getElementById('loadingState');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toastText');
const shareBtn = document.getElementById('shareBtn');
const fillDemo = document.getElementById('fillDemo');

// Result Action buttons
const copyResultBtn = document.getElementById('copyResultBtn');
const regenerateBtn = document.getElementById('regenerateBtn');
const startChatBtn = document.getElementById('startChatBtn');

// Chat elements
const chatSection = document.getElementById('chat');
const chatWrap = document.querySelector('.chat-wrap');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');

// State management
let generatedProfile = null;
let chatHistory = [];
let lastGeneratedResult = null;

const escapeHTML = (str) => String(str ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function showToast(message, detail = 'FutureMe • Live Build') {
  toastText.textContent = message;
  toast.querySelector('small').textContent = detail;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function validate() {
  const name = document.getElementById('name').value.trim();
  const age = document.getElementById('age').value.trim();
  const goal = document.getElementById('goal').value.trim();
  const struggle = document.getElementById('struggle').value.trim();
  const vision = document.getElementById('vision').value.trim();
  
  const missing = [];
  const invalid = [];

  if (!name) missing.push('your name');
  
  if (!age) {
    missing.push('your current age');
  } else {
    const ageVal = parseInt(age, 10);
    if (isNaN(ageVal) || ageVal < 1 || ageVal > 120) {
      invalid.push('a valid age between 1 and 120');
    }
  }

  if (!goal) missing.push('your dream / goal');
  if (!struggle) missing.push('what you are struggling with');
  if (!vision) missing.push('where you want to be in 1 year');
  
  let ok = missing.length === 0 && invalid.length === 0;
  let errorMessage = '';
  
  if (missing.length > 0) {
    errorMessage += `Please fill in ${missing.join(', ')}. `;
  }
  if (invalid.length > 0) {
    errorMessage += `Please enter ${invalid.join(', ')}.`;
  }
  
  return { 
    ok, 
    error: errorMessage, 
    data: { 
      name, 
      age: parseInt(age, 10), 
      goal, 
      struggle, 
      oneYearVision: vision, 
      tone: document.getElementById('tone').value 
    } 
  };
}

function renderResult(data) {
  futureMessage.textContent = `“${data.message}”`;
  
  // Render identity boxes
  identityGrid.innerHTML = `
    <div class="info-box">
      <h4>Future Identity</h4>
      <p>${escapeHTML(data.futureIdentity)}</p>
    </div>
    <div class="info-box">
      <h4>Operating Tone</h4>
      <p>${escapeHTML(generatedProfile.tone)} Mode</p>
    </div>
  `;

  // Render 3 moves
  nextMoves.innerHTML = (data.nextMoves || []).map((move, index) => `
    <div class="move-item">
      <div class="step">${index + 1}</div>
      <div>
        <strong>Move ${index + 1}</strong>
        <span>${escapeHTML(move)}</span>
      </div>
    </div>
  `).join('');

  // Render habit box
  habitBox.innerHTML = `
    <strong>Start today</strong>
    <span>${escapeHTML(data.habit)}</span>
  `;

  // Render warning box
  warningBox.innerHTML = `
    <strong>Future warning</strong>
    <span>${escapeHTML(data.warning)}</span>
  `;

  // Render mantra box
  mantraBox.innerHTML = `
    <strong>Daily Mantra</strong>
    <strong>“${escapeHTML(data.mantra)}”</strong>
  `;

  resultEmpty.style.display = 'none';
  resultContent.style.display = 'grid';

  // Enable and display Chat Panel
  chatSection.style.display = 'block';

  // Smooth scroll to result
  resultContent.scrollIntoView({ behavior: 'smooth' });

  // Re-run scroll reveal observers
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// Form submit event handler
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorBox.style.display = 'none';
  const v = validate();
  
  if (!v.ok) {
    errorBox.textContent = v.error;
    errorBox.style.display = 'block';
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }

  // Prevent duplicate clicks
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  loadingState.style.display = 'flex';
  resultContent.style.display = 'none';
  resultEmpty.style.display = 'grid';

  try {
    const response = await fetch(`${API_BASE}/api/generate-futureme`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(v.data)
    });

    const result = await response.json();

    if (result.success && result.data) {
      generatedProfile = v.data;
      lastGeneratedResult = result.data;
      
      // Initialize Chat history with the first message
      chatHistory = [{
        role: 'futureme',
        message: result.data.message
      }];

      // Render messages in chat UI
      chatWrap.innerHTML = `
        <div class="bubble ai">
          <span class="bubble-label">FutureMe</span>
          ${escapeHTML(result.data.message)}
        </div>
      `;

      renderResult(result.data);
      showToast('Your FutureMe identity is locked in.', 'Generated successfully');
    } else {
      errorBox.textContent = result.error || 'FutureMe could not respond right now. Try again.';
      errorBox.style.display = 'block';
    }
  } catch (err) {
    console.error("API Error generating FutureMe:", err);
    errorBox.textContent = 'FutureMe could not respond right now. Try again.';
    errorBox.style.display = 'block';
  } finally {
    submitBtn.disabled = false;
    loadingState.style.display = 'none';
  }
});

// Copy Result handler
copyResultBtn.addEventListener('click', () => {
  if (!lastGeneratedResult || !generatedProfile) return;

  const summary = `
FUTUREME REFLECTION
===================
Future Identity: ${lastGeneratedResult.futureIdentity}
Tone Selected: ${generatedProfile.tone}

MESSAGE FROM YOUR FUTURE SELF:
"${lastGeneratedResult.message}"

NEXT 3 MOVES:
${lastGeneratedResult.nextMoves.map((move, index) => `${index + 1}. ${move}`).join('\n')}

ONE HABIT TO START TODAY:
${lastGeneratedResult.habit}

FUTUREME WARNING:
${lastGeneratedResult.warning}

DAILY MANTRA:
"${lastGeneratedResult.mantra}"
  `.trim();

  navigator.clipboard.writeText(summary).then(() => {
    showToast('Result copied to clipboard.', 'Share your reflection');
  }).catch(err => {
    console.error("Clipboard copy failed:", err);
    showToast('Failed to copy to clipboard.', 'Please copy text manually');
  });
});

// Regenerate handler
regenerateBtn.addEventListener('click', () => {
  form.dispatchEvent(new Event('submit'));
});

// Start Chat handler
startChatBtn.addEventListener('click', () => {
  chatSection.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => {
    chatInput.focus();
  }, 600);
});

// Send chat message action
async function sendChatMessage() {
  const query = chatInput.value.trim();
  if (!query) return;

  // Append user bubble
  appendChatBubble('user', query);
  chatInput.value = '';

  // Append typing indicator
  const typingIndicator = appendTypingIndicator();
  
  // Disable input & button during request
  chatInput.disabled = true;
  sendChatBtn.disabled = true;

  // Track user message in history
  chatHistory.push({
    role: 'user',
    message: query
  });

  try {
    // Send previous history + user question to backend
    const response = await fetch(`${API_BASE}/api/chat-futureme`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userProfile: generatedProfile,
        chatHistory: chatHistory.slice(0, -1), // history excluding latest user message
        question: query
      })
    });

    const result = await response.json();
    typingIndicator.remove();

    if (result.success && result.reply) {
      appendChatBubble('futureme', result.reply);
      // Track AI message in history
      chatHistory.push({
        role: 'futureme',
        message: result.reply
      });
    } else {
      appendChatBubble('futureme', 'FutureMe could not respond right now. Try again.');
    }
  } catch (err) {
    console.error("Chat Error:", err);
    typingIndicator.remove();
    appendChatBubble('futureme', 'FutureMe could not respond right now. Try again.');
  } finally {
    chatInput.disabled = false;
    sendChatBtn.disabled = false;
    chatInput.focus();
  }
}

function appendChatBubble(role, text) {
  const bubble = document.createElement('div');
  bubble.className = `bubble ${role === 'user' ? 'user' : 'ai'}`;
  bubble.innerHTML = `
    <span class="bubble-label">${role === 'user' ? 'User' : 'FutureMe'}</span>
    ${escapeHTML(text).replace(/\n/g, '<br>')}
  `;
  chatWrap.appendChild(bubble);
  chatWrap.scrollTop = chatWrap.scrollHeight;
}

function appendTypingIndicator() {
  const indicator = document.createElement('div');
  indicator.className = 'bubble ai typing-indicator';
  indicator.style.width = 'fit-content';
  indicator.innerHTML = `
    <span class="bubble-label">FutureMe</span>
    <div style="display: flex; gap: 4px; align-items: center; margin-top: 4px;">
      <span class="dot-blink"></span>
      <span class="dot-blink"></span>
      <span class="dot-blink"></span>
    </div>
  `;
  chatWrap.appendChild(indicator);
  chatWrap.scrollTop = chatWrap.scrollHeight;
  return indicator;
}

// Chat input events
sendChatBtn.addEventListener('click', sendChatMessage);
chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    sendChatMessage();
  }
});

// Demo data load trigger
fillDemo.addEventListener('click', () => {
  document.getElementById('name').value = 'Haaswith';
  document.getElementById('age').value = '20';
  document.getElementById('goal').value = 'Build a successful AI startup';
  document.getElementById('struggle').value = 'Lack of consistency';
  document.getElementById('vision').value = 'Running a profitable AI company';
  updateCustomSelect('Brutally Honest');
  showToast('Demo values loaded.', 'Ready to generate');
});

// Share button at bottom
shareBtn.addEventListener('click', () => {
  if (lastGeneratedResult) {
    copyResultBtn.click();
  } else {
    showToast('Generate your FutureMe first before sharing.', 'Empty state');
  }
});

// Scroll reveal using IntersectionObserver
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Custom Select Dropdown Interactivity
const customSelect = document.getElementById('customToneSelect');
const selectTrigger = customSelect.querySelector('.custom-select-trigger');
const customOptions = customSelect.querySelectorAll('.custom-option');
const nativeSelect = document.getElementById('tone');

selectTrigger.addEventListener('click', (e) => {
  e.stopPropagation();
  customSelect.classList.toggle('open');
});

customOptions.forEach(option => {
  option.addEventListener('click', function(e) {
    e.stopPropagation();
    const val = this.getAttribute('data-value');
    const text = this.textContent;

    // Update custom UI active styles
    customOptions.forEach(opt => opt.classList.remove('selected'));
    this.classList.add('selected');

    // Update visible trigger text
    selectTrigger.querySelector('span').textContent = text;

    // Sync with hidden native select
    nativeSelect.value = val;

    // Close options list
    customSelect.classList.remove('open');
  });
});

// Close dropdown on clicking anywhere else
window.addEventListener('click', () => {
  customSelect.classList.remove('open');
});

// Function to programmatically update the custom select value
function updateCustomSelect(value) {
  nativeSelect.value = value;
  customOptions.forEach(option => {
    if (option.getAttribute('data-value') === value) {
      option.classList.add('selected');
      selectTrigger.querySelector('span').textContent = option.textContent;
    } else {
      option.classList.remove('selected');
    }
  });
}

// Restrict age input to only numeric digits (0-9) on keypress
document.getElementById('age').addEventListener('keypress', (e) => {
  if (e.key < '0' || e.key > '9') {
    e.preventDefault();
  }
});

// Intercept Chat navbar link clicks if the reflection is not yet generated
const chatNavLink = document.querySelector('.nav-links a[href="#chat"]');
if (chatNavLink) {
  chatNavLink.addEventListener('click', (e) => {
    if (!lastGeneratedResult) {
      e.preventDefault();
      showToast('Please generate your FutureMe first to unlock chat.', 'Interactive Chat Locked');
      document.getElementById('create').scrollIntoView({ behavior: 'smooth' });
    }
  });
}
