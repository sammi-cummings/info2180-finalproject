
// Dolphin CRM - Dashboard Controller

function initializeDashboard() {
    const tbody = document.getElementById('contacts-body');
    const alertBox = document.getElementById('alertBox');
    const addBtn = document.getElementById('add-contact-btn');
    const filterButtons = document.querySelectorAll('.filter-btn');

    if (!tbody || !alertBox || !addBtn) {
        console.error('Dashboard elements not found.');
        return;
    }

    let activeFilter = 'all';
    let pendingRequest = null;

    // Display a message inside the contacts table.
    function showTableMessage(message) {
        tbody.replaceChildren();

        const row = tbody.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 5;
        cell.className = 'empty';
        cell.textContent = message;
    }

    // Render contacts safely.
    function renderContacts(contacts) {
        tbody.replaceChildren();

        if (!contacts.length) {
            showTableMessage('No contacts found.');
            return;
        }

        contacts.forEach(contact => {
            const row = tbody.insertRow();

            const fullName = [
                contact.title,
                contact.firstname,
                contact.lastname
            ].filter(Boolean).join(' ');

            // Contact name
            const nameCell = row.insertCell();
            const nameLink = document.createElement('a');

            nameLink.className = 'link-action';
            nameLink.textContent = fullName;
            nameLink.href = `#contact-details/${contact.id}`;

            const strong = document.createElement('strong');
            strong.appendChild(nameLink);
            nameCell.appendChild(strong);

            // Email
            row.insertCell().textContent = contact.email;

            // Company
            row.insertCell().textContent = contact.company;

            // Contact type
            const typeCell = row.insertCell();
            const badge = document.createElement('span');

            badge.className = contact.type === 'Sales Lead'
                ? 'badge badge-sales'
                : 'badge badge-support';

            badge.textContent = contact.type;

            typeCell.appendChild(badge);

            // View contact details
            const actionCell = row.insertCell();
            const viewLink = document.createElement('a');

            viewLink.className = 'link-action';
            viewLink.textContent = 'View';
            viewLink.href = `#contact-details/${contact.id}`;

            actionCell.appendChild(viewLink);
        });
    }

    // Retrieve contacts using AJAX.
    async function loadContacts(filter = 'all') {

        if (pendingRequest) {
            pendingRequest.abort();
        }

        const controller = new AbortController();
        pendingRequest = controller;

        showTableMessage('Loading contacts...');

        try {
            const response = await fetch(
                `php/contacts.php?filter=${encodeURIComponent(filter)}`,
                {
                    credentials: 'same-origin',
                    cache: 'no-store',
                    signal: controller.signal
                }
            );

            if (response.status === 401) {
                window.location.href = 'html/login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok ||
                !data.success ||
                !Array.isArray(data.contacts)) {

                throw new Error(
                    data.message || 'Failed to load contacts.'
                );
            }

            if (controller.signal.aborted) return;

            renderContacts(data.contacts);

        } catch (error) {

            if (error.name === 'AbortError') return;

            console.error('Load contacts error:', error);

            showTableMessage(
                'Unable to load contacts. Please try again.'
            );

        } finally {
            if (pendingRequest === controller) {
                pendingRequest = null;
            }
        }
    }

    // Dashboard filter buttons.
    filterButtons.forEach(button => {

        button.addEventListener('click', () => {

            filterButtons.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            });

            button.classList.add('active');
            button.setAttribute('aria-pressed', 'true');

            activeFilter = button.dataset.filter;

            loadContacts(activeFilter);
        });
    });

    // Navigate to the New Contact page.
    addBtn.addEventListener('click', () => {
        navigateTo('new-contact');
    });

    // Load all contacts when the dashboard opens.
    loadContacts(activeFilter);
}

// Initialize whenever the shared application
// dynamically loads the Dashboard.

document.addEventListener('crm:page-loaded', event => {
    if (event.detail.page === 'dashboard') {
        initializeDashboard();
    }
});
