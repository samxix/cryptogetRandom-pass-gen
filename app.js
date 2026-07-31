 const passwordEl = document.getElementById('password');
  const lengthEl = document.getElementById('length');
  const lengthValue = document.getElementById('lengthValue');
  const strengthBar = document.getElementById('strengthBar');
  const strengthText = document.getElementById('strengthText');
  const generateBtn = document.getElementById('generateBtn');
  const copyBtn = document.getElementById('copyBtn');
  const toast = document.getElementById('toast');

  const charSets = {
    upper:   'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower:   'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
  };

  // Cryptographically secure random integer in [0, max)
  function secureRandom(max) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0xFFFFFFFF / max) * max;
    let r;
    do { crypto.getRandomValues(arr); r = arr[0]; } while (r >= limit);
    return r % max;
  }

  function generatePassword() {
    const length = parseInt(lengthEl.value);
    let pool = '';
    const required = [];

    ['upper','lower','numbers','symbols'].forEach(key => {
      if (document.getElementById(key).checked) {
        pool += charSets[key];
        required.push(charSets[key][secureRandom(charSets[key].length)]);
      }
    });

    if (!pool) {
      passwordEl.value = 'Select at least one option';
      updateStrength('');
      return;
    }

    // Fill the rest randomly, then shuffle
    const chars = [...required];
    while (chars.length < length) {
      chars.push(pool[secureRandom(pool.length)]);
    }
    // Fisher-Yates shuffle
    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureRandom(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    passwordEl.value = chars.join('');
    updateStrength(passwordEl.value);
  }

  function updateStrength(pwd) {
    if (!pwd) {
      strengthBar.style.width = '0%';
      strengthText.textContent = 'Strength: —';
      return;
    }
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (pwd.length >= 16) score++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    const levels = [
      { max: 2, label: 'Very Weak', color: '#e53e3e', width: '20%' },
      { max: 3, label: 'Weak',      color: '#ed8936', width: '40%' },
      { max: 4, label: 'Fair',      color: '#ecc94b', width: '60%' },
      { max: 5, label: 'Strong',    color: '#48bb78', width: '80%' },
      { max: 9, label: 'Very Strong', color: '#38a169', width: '100%' }
    ];
    const level = levels.find(l => score <= l.max);
    strengthBar.style.width = level.width;
    strengthBar.style.background = level.color;
    strengthText.textContent = `Strength: ${level.label}`;
    strengthText.style.color = level.color;
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1800);
  }

  lengthEl.addEventListener('input', () => {
    lengthValue.textContent = lengthEl.value;
    generatePassword();
  });
  document.querySelectorAll('.checkboxes input').forEach(cb => {
    cb.addEventListener('change', generatePassword);
  });
  generateBtn.addEventListener('click', generatePassword);

  copyBtn.addEventListener('click', () => {
    if (!passwordEl.value) return;
    navigator.clipboard.writeText(passwordEl.value)
      .then(() => showToast('Copied to clipboard!'))
      .catch(() => showToast('Copy failed'));
  });

  // Generate on load
  generatePassword();