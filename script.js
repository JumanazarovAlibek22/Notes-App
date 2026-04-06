    // ========== NOTES APP ==========
    let notes = [];  // { id, title, description, color, date }
    let editId = null;
    
    // Rang tanlash uchun
    let selectedColor = "#f59e0b"; // default
    
    // DOM elementlari
    const notesGrid = document.getElementById('notesGrid');
    const addBtn = document.getElementById('addNoteBtn');
    const titleInput = document.getElementById('noteTitle');
    const descInput = document.getElementById('noteDesc');
    const searchInput = document.getElementById('searchInput');
    const totalSpan = document.getElementById('totalNotes');
    const searchCountSpan = document.getElementById('searchCount');
    const modal = document.getElementById('editModal');
    const editTitle = document.getElementById('editTitle');
    const editDesc = document.getElementById('editDesc');
    const saveEditBtn = document.getElementById('saveEditBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    
    // Rang elementlari
    const colorCircles = document.querySelectorAll('.color-circle');
    
    function initColorSelection() {
        colorCircles.forEach(circle => {
            circle.addEventListener('click', () => {
                colorCircles.forEach(c => c.classList.remove('active'));
                circle.classList.add('active');
                selectedColor = circle.getAttribute('data-color');
            });
        });
        // default active
        document.querySelector('.color-circle').classList.add('active');
    }
    
    // Toast
    function showToast(message) {
        const toast = document.getElementById('toastMsg');
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }
    
    // LocalStorage dan yuklash
    function loadNotes() {
        const stored = localStorage.getItem('notes_app_uz');
        if(stored) {
            notes = JSON.parse(stored);
        } else {
            // demo eslatmalar
            notes = [
                { id: Date.now()+1, title: "Salom!", description: "Notes App ga xush kelibsiz. Rangli va interaktiv!", color: "#f59e0b", date: new Date().toLocaleString() },
                { id: Date.now()+2, title: "Ish rejasi", description: "React loyihasini tugatish, dizayn tayyorlash", color: "#3b82f6", date: new Date().toLocaleString() }
            ];
            saveToLocal();
        }
        renderNotes();
        updateStats();
    }
    
    function saveToLocal() {
        localStorage.setItem('notes_app_uz', JSON.stringify(notes));
    }
    
    // Yangi eslatma qo'shish
    function addNote() {
        let title = titleInput.value.trim();
        let description = descInput.value.trim();
        if(title === "" && description === "") {
            showToast("⚠️ Iltimos, sarlavha yoki matn kiriting!");
            return;
        }
        if(title === "") title = "Eslatma";
        const newNote = {
            id: Date.now(),
            title: title,
            description: description,
            color: selectedColor,
            date: new Date().toLocaleString('uz-UZ')
        };
        notes.unshift(newNote);
        saveToLocal();
        renderNotes();
        updateStats();
        clearForm();
        showToast("✅ Yangi eslatma qo'shildi!");
    }
    
    function clearForm() {
        titleInput.value = "";
        descInput.value = "";
        // default rangni aktiv qilish
        selectedColor = "#f59e0b";
        colorCircles.forEach(c => {
            c.classList.remove('active');
            if(c.getAttribute('data-color') === "#f59e0b") c.classList.add('active');
        });
    }
    
    // O'chirish
    function deleteNote(id) {
        if(confirm("Eslatmani o'chirmoqchimisiz?")) {
            notes = notes.filter(note => note.id !== id);
            saveToLocal();
            renderNotes();
            updateStats();
            showToast("🗑️ Eslatma o'chirildi");
        }
    }
    
    // Tahrirlash modalini ochish
    function openEditModal(id) {
        const note = notes.find(n => n.id === id);
        if(note) {
            editId = id;
            editTitle.value = note.title;
            editDesc.value = note.description;
            modal.style.display = "flex";
        }
    }
    
    function saveEditedNote() {
        if(editId !== null) {
            const newTitle = editTitle.value.trim();
            const newDesc = editDesc.value.trim();
            if(newTitle === "" && newDesc === "") {
                showToast("Sarlavha yoki matn bo'sh bo'lmasligi kerak");
                return;
            }
            const index = notes.findIndex(n => n.id === editId);
            if(index !== -1) {
                notes[index].title = newTitle || "Eslatma";
                notes[index].description = newDesc;
                notes[index].date = new Date().toLocaleString('uz-UZ') + " (tahrirlangan)";
                saveToLocal();
                renderNotes();
                updateStats();
                showToast("✏️ Eslatma tahrirlandi");
            }
            closeModal();
        }
    }
    
    function closeModal() {
        modal.style.display = "none";
        editId = null;
        editTitle.value = "";
        editDesc.value = "";
    }
    
    // Qidiruv
    let currentSearchTerm = "";
    function filterNotes() {
        const term = searchInput.value.trim().toLowerCase();
        currentSearchTerm = term;
        renderNotes(term);
        updateStats(term);
    }
    
    function renderNotes(searchTerm = "") {
        let filteredNotes = [...notes];
        if(searchTerm) {
            filteredNotes = notes.filter(note => 
                note.title.toLowerCase().includes(searchTerm) || 
                note.description.toLowerCase().includes(searchTerm)
            );
        }
        searchCountSpan.textContent = filteredNotes.length;
        
        if(filteredNotes.length === 0) {
            notesGrid.innerHTML = `<div class="empty-notes"><i class="fas fa-folder-open fa-3x"></i><p>Hech qanday eslatma topilmadi</p></div>`;
            return;
        }
        
        notesGrid.innerHTML = "";
        filteredNotes.forEach(note => {
            const card = document.createElement('div');
            card.className = "note-card";
            card.style.borderLeftColor = note.color;
            card.style.background = `rgba(30, 41, 59, 0.85)`;
            card.innerHTML = `
                <div class="note-title" style="color: ${note.color};">${escapeHtml(note.title)}</div>
                <div class="note-content">${escapeHtml(note.description).substring(0, 120)}${note.description.length > 120 ? '...' : ''}</div>
                <div class="note-date"><i class="far fa-calendar-alt"></i> ${note.date}</div>
                <div class="note-actions">
                    <button class="edit-btn" data-id="${note.id}"><i class="fas fa-pen"></i> Tahrirlash</button>
                    <button class="delete-btn" data-id="${note.id}"><i class="fas fa-trash"></i> O'chirish</button>
                </div>
            `;
            notesGrid.appendChild(card);
        });
        
        // Eventlarni qayta bog'lash
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                openEditModal(id);
            });
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                deleteNote(id);
            });
        });
    }
    
    function updateStats(searchTerm = "") {
        totalSpan.textContent = notes.length;
        let filteredLen = notes.length;
        if(searchTerm) {
            filteredLen = notes.filter(n => 
                n.title.toLowerCase().includes(searchTerm) || n.description.toLowerCase().includes(searchTerm)
            ).length;
        } else if(currentSearchTerm) {
            filteredLen = notes.filter(n => 
                n.title.toLowerCase().includes(currentSearchTerm) || n.description.toLowerCase().includes(currentSearchTerm)
            ).length;
        }
        searchCountSpan.textContent = filteredLen;
    }
    
    // XSS himoyasi
    function escapeHtml(str) {
        if(!str) return "";
        return str.replace(/[&<>]/g, function(m) {
            if(m === '&') return '&amp;';
            if(m === '<') return '&lt;';
            if(m === '>') return '&gt;';
            return m;
        }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function(c) {
            return c;
        });
    }
    
    // Eventlar
    addBtn.addEventListener('click', addNote);
    searchInput.addEventListener('input', filterNotes);
    saveEditBtn.addEventListener('click', saveEditedNote);
    closeModalBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if(e.target === modal) closeModal();
    });
    
    // Enter bilan qo'shish (option)
    document.addEventListener('keydown', (e) => {
        if(e.ctrlKey && e.key === 'Enter') {
            addNote();
        }
    });
    
    // Boshlang'ich
    initColorSelection();
    loadNotes();