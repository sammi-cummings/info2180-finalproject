
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    const errorBox = document.getElementById('login-error');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorBox.textContent = '';

        try {
            const response = await fetch('../php/login.php', {
                method: 'POST',
                credentials: 'same-origin',
                body: new FormData(form)
            });

            const result = await response.json();

            if (response.ok && result.success) {
                window.location.href = '../index.html';
            } else {
                errorBox.textContent =
                    result.message || 'Login failed.';
            }

        } catch (err) {
            console.error('Login error:', err);

            errorBox.textContent =
                'Something went wrong. Please try again.';
        }
    });
});
