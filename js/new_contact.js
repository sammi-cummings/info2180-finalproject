
// New Contact page: loads assigned users,
// validates the form and saves contacts using AJAX.

function initializeNewContact() {
    const form = document.getElementById('contact-form');
    const messages = document.getElementById('messages');
    const assigned = document.getElementById('assigned_to');

    if (!form || !messages || !assigned) {
        console.error('Contact Creation elements not found.');
        return;
    }

    const submit = form.querySelector('button[type="submit"]');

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

    // Load users into the Assigned To dropdown
    async function loadUsers() {
        assigned.disabled = true;
        submit.disabled = true;

        try {
            const res = await fetch('php/get_users.php', {
                credentials: 'same-origin',
                cache: 'no-store'
            });

            if (res.status === 401) {
                window.location.href = 'html/login.html';
                return;
            }

            const data = await res.json();

            assigned.replaceChildren();

            if (!res.ok || !data.success ||
                !Array.isArray(data.users)) {

                throw new Error('Could not load users.');
            }

            if (!data.users.length) {
                assigned.add(new Option('No users found', ''));
                return;
            }

            assigned.add(new Option('Select a user', ''));

            data.users.forEach(u => {
                assigned.add(
                    new Option(
                        `${u.firstname} ${u.lastname}`,
                        u.id
                    )
                );
            });

            assigned.disabled = false;
            submit.disabled = false;

        } catch (error) {
            console.error('Load assigned users error:', error);

            assigned.replaceChildren();

            assigned.add(
                new Option('Could not load users', '')
            );

            showMessages('error', [
                'Unable to load assigned users. Please try again.'
            ]);
        }
    }

    // Validate contact information
    function validate() {
        const errors = [];

        if (!['Mr', 'Mrs', 'Ms', 'Dr', 'Prof']
            .includes(form.title.value)) {

            errors.push('Choose a valid title.');
        }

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

        const phone = form.telephone.value.trim();

        if (phone && !/^[0-9+\-\s()]{7,20}$/.test(phone)) {
            errors.push('Enter a valid telephone number.');
        }

        if (!form.company.value.trim()) {
            errors.push('Company is required.');
        }

        if (!['Sales Lead', 'Support']
            .includes(form.type.value)) {

            errors.push('Choose a valid contact type.');
        }

        if (!form.assigned_to.value) {
            errors.push('Choose who the contact is assigned to.');
        }

        return errors;
    }

    // Save the contact
    form.addEventListener('submit', async e => {
        e.preventDefault();

        const problems = validate();

        if (problems.length) {
            showMessages('error', problems);
            return;
        }

        submit.disabled = true;

        try {
            const res = await fetch('php/add_contact.php', {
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

                showMessages('success', [
                    data.message
                ]);

            } else {
                showMessages('error',
                    data.errors || [
                        data.message ||
                        'Could not save the contact.'
                    ]
                );
            }

        } catch (error) {
            console.error('Add contact error:', error);

            showMessages('error', [
                'Could not save the contact. Try again.'
            ]);

        } finally {
            submit.disabled = false;
        }
    });

    loadUsers();
}

// Initialize whenever the shared application
// dynamically loads the New Contact page.

document.addEventListener('crm:page-loaded', event => {
    if (event.detail.page === 'new-contact') {
        initializeNewContact();
    }
});
