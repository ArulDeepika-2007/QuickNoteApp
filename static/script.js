document.addEventListener("DOMContentLoaded", () => {
    const MAX_NOTE_LENGTH = 1000;

    const noteForm = document.getElementById("note-form");
    const noteInput = document.getElementById("note-input");
    const saveBtn = document.getElementById("save-btn");
    const charCount = document.getElementById("char-count");
    const statusMessage = document.getElementById("status-message");
    const notesList = document.getElementById("notes-list");
    const notesCount = document.getElementById("notes-count");
    const emptyState = document.getElementById("empty-state");

    let statusTimer = null;

    // Update character counter as the user types
    noteInput.addEventListener("input", () => {
        charCount.textContent = `${noteInput.value.length} / ${MAX_NOTE_LENGTH}`;
    });

    // Show a success or error banner below the form
    function showStatus(message, type) {
        if (statusTimer) {
            clearTimeout(statusTimer);
        }

        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
        statusMessage.hidden = false;

        // Auto-hide success messages after 4 seconds
        if (type === "success") {
            statusTimer = setTimeout(() => {
                statusMessage.hidden = true;
            }, 4000);
        }
    }

    // Format an ISO timestamp into a friendly local date/time string
    function formatTimestamp(isoString) {
        const date = new Date(isoString);
        if (Number.isNaN(date.getTime())) {
            return "";
        }
        return date.toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
        });
    }

    // Create a DOM <li> element for a single note safely using textContent
    function createNoteElement(note) {
        const listItem = document.createElement("li");
        listItem.className = "note-item";
        listItem.dataset.noteId = String(note.id);

        const contentEl = document.createElement("p");
        contentEl.className = "note-content";
        contentEl.textContent = note.content;

        const footerEl = document.createElement("div");
        footerEl.className = "note-footer";

        const timeEl = document.createElement("time");
        timeEl.className = "note-time";
        timeEl.dateTime = note.created_at;
        timeEl.textContent = formatTimestamp(note.created_at);

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.setAttribute("aria-label", "Delete note");
        deleteBtn.addEventListener("click", () => {
            deleteNote(note.id, listItem, deleteBtn);
        });

        footerEl.appendChild(timeEl);
        footerEl.appendChild(deleteBtn);

        listItem.appendChild(contentEl);
        listItem.appendChild(footerEl);
        return listItem;
    }

    // Delete a note from the backend and remove it from the page
    async function deleteNote(noteId, listItem, deleteBtn) {
        deleteBtn.disabled = true;
        deleteBtn.textContent = "Deleting...";

        try {
            const response = await fetch(`/api/notes/${noteId}`, {
                method: "DELETE",
            });
            const data = await response.json();

            if (!response.ok) {
                showStatus(data.error || "Could not delete the note.", "error");
                deleteBtn.disabled = false;
                deleteBtn.textContent = "Delete";
                return;
            }

            listItem.remove();
            updateNotesSummary();
            showStatus(data.message || "Note deleted successfully!", "success");
        } catch (error) {
            showStatus("Network error while deleting note. Please try again.", "error");
            deleteBtn.disabled = false;
            deleteBtn.textContent = "Delete";
        }
    }

    // Update the count badge and empty-state visibility
    function updateNotesSummary() {
        const count = notesList.children.length;
        notesCount.textContent = String(count);
        emptyState.hidden = count > 0;
    }

    // Fetch all saved notes from the Flask backend
    async function loadNotes() {
        try {
            const response = await fetch("/api/notes");
            const data = await response.json();

            if (!response.ok) {
                showStatus(data.error || "Failed to load saved notes.", "error");
                return;
            }

            notesList.innerHTML = "";
            data.notes.forEach((note) => {
                notesList.appendChild(createNoteElement(note));
            });
            updateNotesSummary();
        } catch (error) {
            showStatus("Could not connect to the server to load notes.", "error");
        }
    }

    // Handle form submission using the Fetch API
    noteForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const trimmedNote = noteInput.value.trim();

        // Basic client-side input validation
        if (!trimmedNote) {
            showStatus("Please write something before saving your note.", "error");
            noteInput.focus();
            return;
        }

        if (trimmedNote.length > MAX_NOTE_LENGTH) {
            showStatus(
                `Note is too long. Please keep it under ${MAX_NOTE_LENGTH} characters.`,
                "error"
            );
            noteInput.focus();
            return;
        }

        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";

        try {
            const response = await fetch("/api/notes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ content: trimmedNote }),
            });

            const data = await response.json();

            if (!response.ok) {
                showStatus(data.error || "Could not save the note.", "error");
                return;
            }

            // Add the newly saved note to the top of the list without refreshing
            notesList.prepend(createNoteElement(data.note));
            updateNotesSummary();

            // Reset input and show success feedback
            noteInput.value = "";
            charCount.textContent = `0 / ${MAX_NOTE_LENGTH}`;
            showStatus(data.message || "Note saved successfully!", "success");
        } catch (error) {
            showStatus("Network error while saving note. Please try again.", "error");
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = "Save Note";
        }
    });

    // Load saved notes when the page opens
    loadNotes();
});
