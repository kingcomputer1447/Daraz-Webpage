/* auth.js – signup & login */
const showErr = msg => { const e = $('formErr'); e.textContent = msg; e.hidden = !msg; };

if (getUser()) location.replace(getUser().role === 'admin' ? 'admin/dashboard.html' : 'shop.html');

$('signupForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('fName').value.trim(), email = $('fEmail').value.trim().toLowerCase(), pw = $('fPass').value, cpw = $('fConfirm').value;
  if (!name || !email || !pw || !cpw) return showErr('Please fill in all fields.');
  if (!emailRe.test(email)) return showErr('Enter a valid email address.');
  if (pw.length < 6) return showErr('Password must be at least 6 characters.');
  if (pw !== cpw) return showErr('Passwords do not match.');
  const users = DB.get('users');
  if (users.some(u => u.email === email)) return showErr('This email is already registered. Try logging in.');
  users.push({ id: uid('USR'), name, email, password: pw, role: 'customer' }); DB.set('users', users);
  showErr(''); toast('Account created! Please log in.'); setTimeout(() => location.href = 'login.html', 900);
});

$('loginForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const email = $('fEmail').value.trim().toLowerCase(), pw = $('fPass').value;
  if (!email || !pw) return showErr('Enter your email and password.');
  const u = DB.get('users').find(u => u.email === email && u.password === pw);
  if (!u) return showErr('Incorrect email or password.');
  DB.set('currentUser', { id: u.id, name: u.name, email: u.email, role: u.role });
  location.href = u.role === 'admin' ? 'admin/dashboard.html' : 'shop.html';
});

/* show/hide password */
document.querySelectorAll('[data-eye]').forEach(b => b.addEventListener('click', () => {
  const i = b.parentElement.querySelector('input'), show = i.type === 'password';
  i.type = show ? 'text' : 'password'; b.innerHTML = ic(show ? 'eyeoff' : 'eye', 19);
}));

/* password strength meter */
if ($('meter')) $('fPass').addEventListener('input', () => {
  const v = $('fPass').value; let s = 0;
  if (v.length >= 6) s++; if (v.length >= 10) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++;
  const col = ['#dc2626', '#f59e0b', '#84cc16', '#16a34a'][Math.max(0, s - 1)];
  $('meter').querySelectorAll('i').forEach((b, i) => b.style.background = v && i < s ? col : '');
  $('meterTxt').textContent = v ? ['Weak', 'Fair', 'Good', 'Strong'][Math.max(0, s - 1)] : 'Use 6+ characters with a number and a capital letter.';
});
