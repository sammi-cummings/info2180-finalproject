// New Contact page: fills the "Assigned To" dropdown, validates the form,
// and saves the contact with AJAX (no page refresh).
document.addEventListener('DOMContentLoaded', () => {
  const form     = document.getElementById('contact-form');
  const messages = document.getElementById('messages');
  const assigned = document.getElementById('assigned_to');

  // Show a success or error box. Same markup style as users.js.
  function showMessages(type, list) {
    messages.replaceChildren();
    if (!list.length) return;
    const box = document.createElement('div');
    box.className = `alert alert-${type}`;
    box.setAttribute('role', type === 'error' ? 'alert' : 'status');
    list.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      box.appendChild(p);
    });
    messages.appendChild(box);
  }

  // Fill the "Assigned To" dropdown with every user in the system
  async function loadUsers() {
    try {
      const res = await fetch('php/get_users.php', { credentials: 'same-origin' });
      if (res.status === 401) { window.location.href = 'login.html'; return; }
      const data = await res.json();

      assigned.replaceChildren();
      if (!data.success || !data.users.length) {
        assigned.add(new Option('No users found', ''));
        return;
      }
      data.users.forEach((u) => {
        assigned.add(new Option(`${u.firstname} ${u.lastname}`, u.id));
      });
    } catch {
      assigned.replaceChildren();
      assigned.add(new Option('Could not load users', ''));
    }
  }

  // Check the form in the browser before sending it
  function validate() {
    const errors = [];
    if (!form.firstname.value.trim()) errors.push('First name is required.');
    if (!form.lastname.value.trim())  errors.push('Last name is required.');
    if (!form.email.value.trim() || !form.email.validity.valid) {
      errors.push('Enter a valid email address.');
    }
    const phone = form.telephone.value.trim();
    if (phone && !/^[0-9+\-\s()]{7,20}$/.test(phone)) {
      errors.push('Enter a valid telephone number.');
    }
    if (!form.company.value.trim()) errors.push('Company is required.');
    if (!form.assigned_to.value)    errors.push('Choose who the contact is assigned to.');
    return errors;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();   // stops the page from reloading

    const problems = validate();
    if (problems.length) { showMessages('error', problems); return; }

    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const res = await fetch('php/add_contact.php', {
        method: 'POST',
        body: new FormData(form),
        credentials: 'same-origin',
      });
      if (res.status === 401) { window.location.href = 'login.html'; return; }
      const data = await res.json();

      if (data.success) {
        form.reset();
        showMessages('success', [data.message]);
      } else {
        showMessages('error', data.errors || ['Could not save the contact.']);
      }
    } catch {
      showMessages('error', ['Could not save the contact. Try again.']);
    } finally {
      submit.disabled = false;
    }
  });

  loadUsers();
});