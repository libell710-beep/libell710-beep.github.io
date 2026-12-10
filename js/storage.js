// LocalStorage 데이터 관리

const STORAGE_KEYS = {
    books: "myLibrary_books",
    logs: "myLibrary_logs",
    goal: "myLibrary_goal"
};

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.error("저장 데이터 읽기 오류:", error);
        return fallback;
    }
}

let books = loadData(STORAGE_KEYS.books, []);
let readingLogs = loadData(STORAGE_KEYS.logs, []);
let readingGoal = loadData(STORAGE_KEYS.goal, { year: new Date().getFullYear(), month: new Date().getMonth() + 1, target: 5 });

function saveBooks() {
    localStorage.setItem(STORAGE_KEYS.books, JSON.stringify(books));
}

function saveLogs() {
    localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(readingLogs));
}

function saveGoal() {
    localStorage.setItem(STORAGE_KEYS.goal, JSON.stringify(readingGoal));
}

function makeId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[char]);
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
    }
}

function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

function getStatusText(status) {
    if (status === "reading") return "읽는 중";
    if (status === "completed") return "완독";
    return "읽고 싶은 책";
}

function getBookProgress(book) {
    const total = Number(book.totalPages) || 0;
    const current = Number(book.currentPage) || 0;
    if (total <= 0) return 0;
    return Math.min(100, Math.round((current / total) * 100));
}

// 필사 문장 데이터
const STORAGE_KEYS_QUOTES = "myLibrary_quotes";
let savedQuotes = loadData(STORAGE_KEYS_QUOTES, []);

function saveQuotes() {
    localStorage.setItem(STORAGE_KEYS_QUOTES, JSON.stringify(savedQuotes));
}
