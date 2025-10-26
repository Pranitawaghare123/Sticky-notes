let noteId = 0; // counter to give each note a unique id

function create() {
    let div = document.createElement("div");
    div.className = "notes";
    div.dataset.id = "note-" + (++noteId); // assign unique id

    div.innerHTML = `
        <h4 class="header" contenteditable="true">Task name</h4>
        <p contenteditable="true">Write Your Task</p>
        <img class="img" src="https://cdn4.iconfinder.com/data/icons/essentials-71/24/013_-_Trash-1024.png" alt="Delete">
        <img class="color" src="https://cdn3.iconfinder.com/data/icons/soda-red/128/Color-picker3.png"  alt="Color">
        <img class="pin" src="https://cdn0.iconfinder.com/data/icons/small-n-flat/24/678093-pin-128.png" alt="Pin">
    `;

    document.body.appendChild(div);
    drag(div);
    saveNotes();
    attachNoteEvents(div);
}

function saveNotes() {
    let notesData = [];
    document.querySelectorAll(".notes").forEach((e) => {
        notesData.push({
            id: e.dataset.id,
            header: e.querySelector(".header").innerText,
            content: e.querySelector("p").innerText,
            left: e.offsetLeft,
            top: e.offsetTop,
            color: e.style.backgroundColor || "#ffffff",
            pinned: e.classList.contains("pinned") // ✅ store pinned state
        });
    });
    localStorage.setItem("myNotes", JSON.stringify(notesData));
}

function loadingNotes() {
    let notes = JSON.parse(localStorage.getItem("myNotes")) || [];
    notes.forEach((e) => {
        let div = document.createElement("div");
        div.className = "notes";
        div.dataset.id = e.id;
        div.style.left = e.left + "px";
        div.style.top = e.top + "px";
        div.style.backgroundColor = e.color;

        if (e.pinned) {
            div.classList.add("pinned");
            div.style.zIndex = 9999; // keep on top
        }

        div.innerHTML = `
            <h4 class="header" contenteditable="true">${e.header}</h4>
            <p contenteditable="true">${e.content}</p>
            <img class="img" src="https://cdn4.iconfinder.com/data/icons/essentials-71/24/013_-_Trash-1024.png" alt="Delete">
            <img class="color" src="https://cdn3.iconfinder.com/data/icons/soda-red/128/Color-picker3.png"  alt="Color">
            <img class="pin" src="https://cdn0.iconfinder.com/data/icons/small-n-flat/24/678093-pin-128.png" alt="Pin">
        `;
        document.body.appendChild(div);
        drag(div);
        attachNoteEvents(div);
    });
}

function attachNoteEvents(note) {
    // Save when editing header or paragraph
    note.querySelector(".header").addEventListener("input", saveNotes);
    note.querySelector("p").addEventListener("input", saveNotes);

    // Delete
    note.querySelector(".img").addEventListener("click", () => {
        note.remove();
        saveNotes();
    });

    // 🎨 Color picker
    const colorBtn = note.querySelector(".color");
    const colorPanel = document.getElementById("color-panel");

    colorBtn.addEventListener("click", (e) => {
        const rect = e.target.getBoundingClientRect();
        colorPanel.style.left = rect.left + "px";
        colorPanel.style.top = rect.bottom + "px";
        colorPanel.style.display = "flex";
        colorPanel.dataset.activeNoteId = note.dataset.id;
    });

    // 📌 Pin
    const pinBtn = note.querySelector(".pin");
    pinBtn.addEventListener("click", () => {
        note.classList.toggle("pinned");
        if (note.classList.contains("pinned")) {
            note.style.zIndex = 9999; // keep on top
        } else {
            note.style.zIndex = ""; // reset
        }
        saveNotes();
    });
}

// Global color panel logic
document.querySelectorAll(".color-option").forEach(opt => {
    opt.addEventListener("click", (e) => {
        const selectedColor = e.target.style.background;
        const activeNoteId = document.getElementById("color-panel").dataset.activeNoteId;
        const activeNote = document.querySelector(`.notes[data-id='${activeNoteId}']`);

        if (activeNote) {
            activeNote.style.backgroundColor = selectedColor;
            saveNotes();
        }

        document.getElementById("color-panel").style.display = "none";
    });
});

// Hide panel when clicking outside
document.addEventListener("click", (e) => {
    const panel = document.getElementById("color-panel");
    if (!panel.contains(e.target) && !e.target.classList.contains("color")) {
        panel.style.display = "none";
    }
});

function drag(notes) {
    let xAxis = 0, yAxis = 0, isDraggable = false;

    notes.addEventListener("mousedown", (e) => {
        if (notes.classList.contains("pinned")) return; // ⛔ pinned notes are not draggable
        isDraggable = true;
        xAxis = e.clientX - notes.offsetLeft;
        yAxis = e.clientY - notes.offsetTop;
        notes.style.cursor = "grabbing";
    });

    document.addEventListener("mousemove", (e) => {
        if (!isDraggable) return;
        notes.style.left = e.clientX - xAxis + "px";
        notes.style.top = e.clientY - yAxis + "px";
    });

    notes.addEventListener("mouseup", () => {
        if (!isDraggable) return;
        isDraggable = false;
        notes.style.cursor = "grab";
        saveNotes();
    });
}

window.onload = loadingNotes;
