
// Users page: New User form, users table,
// success and error messages.

function initializeUsers() {
    const tbody = document.getElementById('users-body');
    const form = document.getElementById('user-form');
    const panel = document.getElementById('form-panel');
    const addBtn = document.getElementById('add-user-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const messages = document.getElementById('messages');

    if (!tbody || !form || !panel || !addBtn ||
        !cancelBtn || !messages) {
        console.error('User Management elements not found.');
        return;
    }

    const PASSWORD_RULE =
        /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;

    function showMessages(type, list) {
        messages.replaceChildren();

        if (!list.length) return;

        const box = document.createElement('div');

        box.className = `alert alert-${type}`;

        box.setAttribute(
            'role',
            type === 'error' ? 'alert' : 'status'
        );

        list.forEach(text => {
            const p = document.createElement('p');
            p.textContent = text;
            box.appendChild(p);
        });

        messages.appendChild(box);
    }

    function setFormOpen(open) {
        panel.hidden = !open;
        addBtn.hidden = open;

        if (open) {
            form.firstname.focus();
        }
    }

    function formatDate(value) {
        const d = new Date(
            String(value).replace(' ', 'T')
        );

        return isNaN(d)
            ? value
            : d.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
    }

    function renderUsers(users) {
        tbody.replaceChildren();

        if (!users.length) {
            const tr = tbody.insertRow();
            const td = tr.insertCell();

            td.colSpan = 4;
            td.className = 'empty';
            td.textContent =
                'No users yet. Add the first one.';

            return;
        }

        users.forEach(u => {
            const tr = tbody.insertRow();

            const nameCell = tr.insertCell();
            nameCell.className = 'name';

            nameCell.textContent =
                `${u.firstname} ${u.lastname}`;

            tr.insertCell().textContent = u.email;

            const badge = document.createElement('span');

            badge.className =
                `badge ${u.role === 'Admin'
                    ? 'badge-admin'
                    : 'badge-member'}`;

            badge.textContent = u.role;

            tr.insertCell().appendChild(badge);

            tr.insertCell().textContent =
                formatDate(u.created_at);
        });
    }

    async function loadUsers() {
        try {
            const res = await fetch('php/users.php', {
                credentials: 'same-origin',
                cache: 'no-store'
            });

            if (res.status === 401) {
                window.location.href = 'html/login.html';
                return;
            }

            const data = await res.json();

            if (!res.ok || !data.success) {
                showMessages(
                    'error',
                    data.errors || [
                        data.message || 'Could not load users.'
                    ]
                );

                tbody.replaceChildren();
                return;
            }

            renderUsers(data.users);

        } catch (error) {
            console.error('Load users error:', error);

            tbody.replaceChildren();

            showMessages('error', [
                'Could not load users. Check your connection and try again.'
            ]);
        }
    }

    function validate() {
        const errors = [];

        if (!form.firstname.value.trim()) {
            errors.push('First name is required.');
        }

        if (!form.lastname.value.trim()) {
            errors.push('Last name is required.');
        }

        if (!form.email.value.trim() ||
            !form.email.validity.valid) {

            errors.push('Enter a valid email address.');
        }

        if (!PASSWORD_RULE.test(form.password.value)) {
            errors.push(
                'Password must be at least 8 characters and include a number, a lowercase letter and an uppercase letter.'
            );
        }

        if (!['Admin', 'Member'].includes(form.role.value)) {
            errors.push('Choose a role of Admin or Member.');
        }

        return errors;
    }

    addBtn.addEventListener('click', () => {
        showMessages('error', []);
        setFormOpen(true);
    });

    cancelBtn.addEventListener('click', () => {
        form.reset();
        showMessages('error', []);
        setFormOpen(false);
    });

    form.addEventListener('submit', async e => {
        e.preventDefault();

        const problems = validate();

        if (problems.length) {
            showMessages('error', problems);
            return;
        }

        const submit = form.querySelector(
            'button[type="submit"]'
        );

        submit.disabled = true;

        try {
            const res = await fetch('php/add_user.php', {
                method: 'POST',
                body: new FormData(form),
                credentials: 'same-origin'
            });

            if (res.status === 401) {
                window.location.href = 'html/login.html';
                return;
            }

            const data = await res.json();

            if (res.ok && data.success) {
                form.reset();
                setFormOpen(false);

                showMessages('success', [data.message]);

                await loadUsers();

            } else {
                showMessages(
                    'error',
                    data.errors || [
                        data.message || 'Could not save the user.'
                    ]
                );
            }

        } catch (error) {
            console.error('Add user error:', error);

            showMessages('error', [
                'Could not save the user. Try again.'
            ]);

        } finally {
            submit.disabled = false;
        }
    });

    loadUsers();
}

// Initialize whenever the shared application loads Users.
document.addEventListener('crm:page-loaded', event => {
    if (event.detail.page === 'users') {
        initializeUsers();
    }
});
