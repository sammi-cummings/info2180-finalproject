
// Dolphin CRM - Contact Details Controller

function initializeContactDetails(contactId) {

    const alertBox = document.getElementById('alertBox');
    const assignBtn = document.getElementById('assignToMeBtn');
    const toggleBtn = document.getElementById('ToggleBtn');

    if (!alertBox || !assignBtn || !toggleBtn) {
        console.error('Contact details elements not found.');
        return;
    }

    let contactLoaded = false;
    let busy = false;

    assignBtn.disabled = true;
    toggleBtn.disabled = true;

    // Display success or error messages.
    function showMessage(message, type = 'success') {

        alertBox.textContent = message;
        alertBox.className = `alert ${type}`;
    }

    // Format database timestamps.
    function formatContactDate(value) {

        if (!value) return 'Not available';

        const date = new Date(value.replace(' ', 'T'));

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    }

    // Safely update page elements.
    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value || 'Not available';
        }
    }

    // Display contact information.
    function renderContact(contact, currentUser) {

        const fullName = [
            contact.title,
            contact.firstname,
            contact.lastname
        ].filter(Boolean).join(' ');

        const initials = (
            (contact.firstname || '').charAt(0) +
            (contact.lastname || '').charAt(0)
        ).toUpperCase();

        setText('avatarInitials', initials);
        setText('contactFullName', fullName);

        setText(
            'createdMeta',
            `Created on ${formatContactDate(contact.created_at)} by ${contact.created_by_name || 'Unknown user'}`
        );

        setText(
            'updatedMeta',
            `Updated on ${formatContactDate(contact.updated_at)}`
        );

        setText('contactEmail', contact.email);
        setText('contactPhone', contact.telephone);
        setText('contactCompany', contact.company);
        setText('contactAssignedTo', contact.assigned_to_name);
        setText('contactType', contact.type);

        setText(
            'noteLabel',
            `Add a note about ${contact.firstname}`
        );

        // Update the Switch Type button.
        toggleBtn.textContent =
            contact.type === 'Sales Lead'
                ? 'Switch to Support'
                : 'Switch to Sales Lead';

        // Update the assignment button.
        const assignedToMe =
            Number(contact.assigned_to) === Number(currentUser);

        assignBtn.textContent = assignedToMe
            ? 'Assigned to me'
            : 'Assign to me';

        assignBtn.disabled = assignedToMe;
        toggleBtn.disabled = false;
    }

    // Retrieve contact information.
    async function loadContactDetails() {

        try {

            const response = await fetch(
                `php/contact.php?id=${encodeURIComponent(contactId)}`,
                {
                    credentials: 'same-origin',
                    cache: 'no-store'
                }
            );

            if (response.status === 401) {
                window.location.href = 'html/login.html';
                return false;
            }

            const data = await response.json();

            if (!response.ok || !data.success || !data.contact) {

                throw new Error(
                    data.message || 'Could not load contact details.'
                );
            }

            // Ignore responses after navigating away.
            if (!alertBox.isConnected) return false;

            renderContact(data.contact, data.current_user);

            contactLoaded = true;

            return true;

        } catch (error) {

            contactLoaded = false;

            assignBtn.disabled = true;
            toggleBtn.disabled = true;

            showMessage(error.message, 'error');

            return false;
        }
    }

    // Update contact information.
    async function updateContact(action) {

        if (busy || !contactLoaded) return;

        busy = true;

        assignBtn.disabled = true;
        toggleBtn.disabled = true;

        try {

            const body = new URLSearchParams({
                id: contactId,
                action: action
            });

            const response = await fetch(
                'php/update_contact.php',
                {
                    method: 'POST',
                    credentials: 'same-origin',
                    body: body
                }
            );

            if (response.status === 401) {
                window.location.href = 'html/login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok || !data.success) {

                throw new Error(
                    data.message || 'Could not update contact.'
                );
            }

            const refreshed = await loadContactDetails();

            if (refreshed) {
                showMessage(data.message, 'success');
            }

        } catch (error) {

            await loadContactDetails();

            showMessage(error.message, 'error');

        } finally {

            busy = false;
        }
    }

    // Switch between Sales Lead and Support.
    toggleBtn.addEventListener('click', () => {

        updateContact('toggle_type');
    });

    // Assign the contact to the logged-in user.
    assignBtn.addEventListener('click', () => {

        updateContact('assign_to_me');
    });

    // Load contact details and initialize Notes Management.
    async function initialize() {

        const loaded = await loadContactDetails();

        if (loaded && alertBox.isConnected) {

            if (typeof initializeNotes === 'function') {

                initializeNotes(contactId);

            } else {

                console.error('Notes controller not found.');
            }
        }
    }

    initialize();
}

// Initialize when Contact Details is loaded through AJAX.
document.addEventListener('crm:page-loaded', event => {

    if (event.detail.page === 'contact-details') {

        initializeContactDetails(event.detail.contactId);
    }
});
