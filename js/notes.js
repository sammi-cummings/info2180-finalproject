
async function loadNotes(contactId) {
    const notesList = document.getElementById("notes-list");

    if (!notesList) return;

    notesList.textContent = "Loading notes...";

    try {
        const response = await fetch(
            `php/notes.php?contact_id=${encodeURIComponent(contactId)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message);
        }

        notesList.innerHTML = "";

        if (data.notes.length === 0) {
            notesList.textContent = "No notes available.";
            return;
        }

        data.notes.forEach(note => {
            const noteItem = document.createElement("div");
            noteItem.className = "note-item";

            const author = document.createElement("h4");
            author.textContent = note.author;

            const comment = document.createElement("p");
            comment.textContent = note.comment;

            const date = document.createElement("small");
            date.className = "note-date";
            date.textContent = note.created_at;

            noteItem.appendChild(author);
            noteItem.appendChild(comment);
            noteItem.appendChild(date);

            notesList.appendChild(noteItem);
        });

    } catch (error) {
        notesList.textContent =
            error.message || "Unable to retrieve notes.";
    }
}


function initializeNotes(contactId) {
    const noteForm = document.getElementById("add-note-form");
    const noteInput = document.getElementById("note-comment");
    const message = document.getElementById("note-message");

    if (!noteForm || !noteInput || !message) return;

    loadNotes(contactId);

    noteForm.onsubmit = async function (event) {
        event.preventDefault();

        const comment = noteInput.value.trim();

        message.textContent = "";

        if (comment === "") {
            message.textContent = "Please enter a note.";
            return;
        }

        const submitButton = noteForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        const formData = new FormData();

        formData.append("contact_id", contactId);
        formData.append("comment", comment);

        try {
            const response = await fetch("php/notes.php", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message);
            }

            noteInput.value = "";
            message.textContent = data.message;

            await loadNotes(contactId);

        } catch (error) {
            message.textContent =
                error.message || "Unable to add note.";

        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    };
}
