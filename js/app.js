
// Dolphin CRM - Shared Application Controller

const pages = {
    dashboard: "html/dashboard.html",
    "new-contact": "html/new_contact.html",
    users: "html/users.html",
    "contact-details": "html/contact_details.html"
};

let activeRequest = null;
let currentUser = null;

// Shared AJAX request function
async function ajaxRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: "same-origin"
    });

    if (response.status === 401) {
        window.location.href = "html/login.html";
        throw new Error("Authentication required.");
    }

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    return response;
}

// Verify authenticated session
async function verifySession() {
    try {
        const response = await ajaxRequest("php/session.php", {
            cache: "no-store"
        });

        const data = await response.json();

        if (!data.success || !data.user_id) {
            window.location.href = "html/login.html";
            return false;
        }

        currentUser = data;

        const usersNav = document.getElementById("users-nav");

        if (usersNav) {
            usersNav.hidden = currentUser.role !== "Admin";
        }

        return true;

    } catch (error) {
        console.error("Session verification error:", error);

        if (error.message !== "Authentication required.") {
            showAppMessage(
                "Unable to verify your session. Please refresh."
            );
        }

        return false;
    }
}

// Display application messages
function showAppMessage(message, type = "error") {
    const main = document.getElementById("main-content");

    const box = document.createElement("div");
    box.className = `alert alert-${type}`;
    box.setAttribute("role", "alert");
    box.textContent = message;

    main.replaceChildren(box);
}

// Highlight the active sidebar link
function updateNavigation(page) {
    document.querySelectorAll(".sidebar a[data-page]").forEach(link => {
        link.removeAttribute("aria-current");

        if (link.dataset.page === page) {
            link.setAttribute("aria-current", "page");
        }
    });
}

// Load page content dynamically
async function loadPage(page, contactId = null) {
    const main = document.getElementById("main-content");

    if (activeRequest) {
        activeRequest.abort();
        activeRequest = null;
        main.removeAttribute("aria-busy");
    }

    if (!currentUser) {
        window.location.href = "html/login.html";
        return;
    }

    if (!Object.hasOwn(pages, page)) {
        showAppMessage("The requested page does not exist.");
        return;
    }

    if (page === "users" && currentUser.role !== "Admin") {
        showAppMessage("Access denied. Administrators only.");
        return;
    }

    const controller = new AbortController();
    activeRequest = controller;

    main.textContent = "Loading...";
    main.setAttribute("aria-busy", "true");

    try {
        const response = await ajaxRequest(pages[page], {
            signal: controller.signal
        });

        const html = await response.text();

        const parser = new DOMParser();

        const documentContent = parser.parseFromString(
            html,
            "text/html"
        );

        const pageContent = documentContent.querySelector("main");

        if (!pageContent) {
            throw new Error("Page content could not be found.");
        }

        if (controller.signal.aborted) return;

        main.replaceChildren(...pageContent.childNodes);

        updateNavigation(
            page === "contact-details" ? "dashboard" : page
        );

        // Notify page-specific controllers
        document.dispatchEvent(
            new CustomEvent("crm:page-loaded", {
                detail: { page, contactId }
            })
        );

    } catch (error) {
        if (error.name !== "AbortError" &&
            !controller.signal.aborted) {

            console.error("Page loading error:", error);

            showAppMessage(
                "Unable to load this page. Please try again."
            );
        }

    } finally {
        if (activeRequest === controller) {
            main.removeAttribute("aria-busy");
            activeRequest = null;
        }
    }
}

// Navigate to a page using the URL hash
function navigateTo(page, contactId = null) {
    const hash = contactId !== null
        ? `${page}/${encodeURIComponent(contactId)}`
        : page;

    if (window.location.hash === `#${hash}`) {
        handleNavigation();
    } else {
        window.location.hash = hash;
    }
}

// Handle navigation and browser history
function handleNavigation() {
    const hash = window.location.hash.slice(1) || "dashboard";

    const [page, contactId] = hash.split("/");

    if (page === "contact-details") {
        if (!contactId || !/^[1-9]\d*$/.test(contactId)) {
            if (activeRequest) {
                activeRequest.abort();
                activeRequest = null;
            }

            document.getElementById("main-content")
                .removeAttribute("aria-busy");

            showAppMessage("Invalid contact ID.");
            return;
        }
    }

    loadPage(page, contactId || null);
}

// Handle logout
async function logout() {
    try {
        await ajaxRequest("php/logout.php");

        currentUser = null;

        window.location.href = "html/login.html";

    } catch (error) {
        console.error("Logout error:", error);

        if (error.message !== "Authentication required.") {
            showAppMessage("Unable to log out. Please try again.");
        }
    }
}

// Initialize the shared application
document.addEventListener("DOMContentLoaded", async () => {

    const authenticated = await verifySession();

    if (!authenticated) return;

    document.querySelectorAll(".sidebar a[data-page]")
        .forEach(link => {
            link.addEventListener("click", event => {
                event.preventDefault();
                navigateTo(link.dataset.page);
            });
        });

    const logoutLink = document.getElementById("logout-link");

    if (logoutLink) {
        logoutLink.addEventListener("click", event => {
            event.preventDefault();
            logout();
        });
    }

    window.addEventListener("hashchange", handleNavigation);

    // Load the initial page
    handleNavigation();
});
