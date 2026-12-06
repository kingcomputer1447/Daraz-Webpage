/* contact.js – saves messages to LocalStorage */
$('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const m = { id: uid('MSG'), name: $('cn').value.trim(), email: $('ce').value.trim(), message: $('cm').value.trim(), date: new Date().toISOString() };
  if (!m.name || !emailRe.test(m.email) || m.message.length < 5) return toast('Enter your name, a valid email and a message.', 'error');
  DB.set('messages', [...DB.get('messages'), m]); $('contactForm').reset(); toast('Message sent. Thank you!');
});
