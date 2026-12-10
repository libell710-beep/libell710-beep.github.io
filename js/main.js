// 화면 이동 및 전체 이벤트 관리

const PAGE_NAMES = {
    home: "HOME",
    books: "MY BOOKS",
    add: "ADD BOOK",
    logs: "READING LOG",
    favorites: "MY FAVORITES",
    statistics: "STATISTICS",
    quotes: "MY QUOTES"
};

function showPage(pageName) {
    if (!PAGE_NAMES[pageName]) pageName = "home";
    document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
    document.getElementById(`page-${pageName}`).classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageName);
    });

    document.getElementById("currentSection").textContent = PAGE_NAMES[pageName];
    document.getElementById("sidebar").classList.remove("open");

    if (pageName === "books") renderBooks();
    if (pageName === "favorites") renderFavorites();
    if (pageName === "logs") renderLogs();
    if (pageName === "quotes") renderQuotes();
    if (pageName === "statistics") renderStatistics();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderHome() {
    const total = books.length;
    const reading = books.filter(book => book.status === "reading").length;
    const completed = books.filter(book => book.status === "completed").length;
    const want = books.filter(book => book.status === "want").length;

    document.getElementById("homeTotal").textContent = total;
    document.getElementById("homeReading").textContent = reading;
    document.getElementById("homeCompleted").textContent = completed;
    document.getElementById("homeWant").textContent = want;

    const readingBooks = books.filter(book => book.status === "reading").slice(0, 5);
    document.getElementById("homeReadingList").innerHTML = readingBooks.length
        ? readingBooks.map(book => `
          <div class="mini-book" data-open-book="${book.id}">
            <div class="mini-book-cover">${renderCover(book.cover, book.title)}</div>
            <strong>${escapeHTML(book.title)}</strong><small>${getBookProgress(book)}% 읽음</small>
          </div>`).join("")
        : `<div class="empty-state" style="width:100%;padding:25px">현재 읽고 있는 책이 없습니다.</div>`;

    const recentBooks = [...books].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
    document.getElementById("homeRecentList").innerHTML = recentBooks.length
        ? recentBooks.map(book => `
          <div class="recent-item" data-open-book="${book.id}">
            <div class="recent-cover">${renderCover(book.cover, book.title)}</div>
            <div><strong>${escapeHTML(book.title)}</strong><small>${escapeHTML(book.author)} · ${getStatusText(book.status)}</small></div>
          </div>`).join("")
        : `<div class="empty-state" style="padding:25px">등록한 도서가 없습니다.</div>`;

    renderGoal();
}

function renderGoal() {
    const now = new Date();
    const currentMonthCompleted = books.filter(book => {
        if (book.status !== "completed") return false;
        const date = new Date(book.completedAt || book.createdAt);
        return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    }).length;

    const target = Math.max(1, Number(readingGoal.target) || 5);
    const percent = Math.min(100, Math.round(currentMonthCompleted / target * 100));
    document.getElementById("goalProgressText").textContent = `${currentMonthCompleted} / ${target}권`;
    document.getElementById("goalProgressBar").style.width = `${percent}%`;
    document.getElementById("goalPercent").textContent = `${percent}%`;
    document.getElementById("goalMessage").textContent = percent >= 100
        ? "축하합니다! 이번 달 독서 목표를 달성했어요."
        : "이번 달 목표를 향해 꾸준히 읽어보세요.";
}

function refreshAll() {
    renderHome();
    renderBooks();
    renderFavorites();
    renderLogs();
    renderQuotes();
    renderStatistics();
}

function handleGlobalClick(event) {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) {
        const page = pageButton.dataset.page;
        if (page === "add" && !document.getElementById("bookId").value) resetBookForm();
        showPage(page);
        return;
    }

    const openBook = event.target.closest("[data-open-book]");
    if (openBook) {
        showBookDetail(openBook.dataset.openBook);
        return;
    }

    const favorite = event.target.closest("[data-favorite]");
    if (favorite) {
        event.stopPropagation();
        toggleFavorite(favorite.dataset.favorite);
        return;
    }

    const edit = event.target.closest("[data-edit-book]");
    if (edit) {
        const id = edit.dataset.editBook;
        closeModal(document.getElementById("bookModal"));
        editBook(id);
        return;
    }

    const remove = event.target.closest("[data-delete-book]");
    if (remove) {
        deleteBook(remove.dataset.deleteBook);
        return;
    }

    const detailFavorite = event.target.closest("[data-detail-favorite]");
    if (detailFavorite) {
        toggleFavorite(detailFavorite.dataset.detailFavorite);
        closeModal(document.getElementById("bookModal"));
        return;
    }

    const editQuote = event.target.closest("[data-edit-quote]");
    if (editQuote) { openQuoteForm(editQuote.dataset.editQuote); return; }

    const removeQuote = event.target.closest("[data-delete-quote]");
    if (removeQuote) { deleteQuote(removeQuote.dataset.deleteQuote); return; }

    const editLog = event.target.closest("[data-edit-log]");
    if (editLog) {
        openLogForm(editLog.dataset.editLog);
        return;
    }

    const removeLog = event.target.closest("[data-delete-log]");
    if (removeLog) deleteLog(removeLog.dataset.deleteLog);
}

function setTodayLabel() {
    const today = new Date();
    document.getElementById("todayLabel").textContent =
        `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`;
}

function initializeEvents() {
    document.addEventListener("click", handleGlobalClick);

    document.getElementById("bookForm").addEventListener("submit", handleBookSubmit);
    document.getElementById("coverInput").addEventListener("change", handleCoverUpload);
    document.getElementById("removeCoverButton").addEventListener("click", () => {
        currentCoverData = "";
        document.getElementById("coverInput").value = "";
        document.getElementById("coverPreview").innerHTML = `<span class="cover-placeholder">BOOK<br>COVER</span>`;
    });

    ["bookSearch", "genreFilter", "statusFilter", "sortBooks"].forEach(id => {
        const element = document.getElementById(id);
        element.addEventListener(id === "bookSearch" ? "input" : "change", renderBooks);
    });

    document.getElementById("addLogButton").addEventListener("click", () => openLogForm());
    document.getElementById("logForm").addEventListener("submit", handleLogSubmit);

    document.getElementById("addQuoteButton").addEventListener("click", () => {
        if (books.length === 0) { showToast("먼저 도서를 등록해 주세요."); return; }
        openQuoteForm();
    });
    document.getElementById("quoteForm").addEventListener("submit", handleQuoteSubmit);
    document.getElementById("quoteSearch").addEventListener("input", renderQuotes);
    document.getElementById("quoteText").addEventListener("input", updateQuoteTextCount);

    document.getElementById("editGoalButton").addEventListener("click", () => {
        document.getElementById("goalTarget").value = readingGoal.target || 5;
        openModal("goalModal");
    });
    document.getElementById("goalForm").addEventListener("submit", event => {
        event.preventDefault();
        readingGoal = {
            year: new Date().getFullYear(),
            month: new Date().getMonth() + 1,
            target: Number(document.getElementById("goalTarget").value)
        };
        saveGoal();
        closeModal(document.getElementById("goalModal"));
        renderGoal();
        showToast("독서 목표를 저장했습니다.");
    });

    document.querySelectorAll("[data-close-modal]").forEach(button => {
        button.addEventListener("click", () => closeModal(button.closest(".modal-backdrop")));
    });
    document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
        backdrop.addEventListener("click", event => {
            if (event.target === backdrop) closeModal(backdrop);
        });
    });

    document.getElementById("mobileMenu").addEventListener("click", () => {
        document.getElementById("sidebar").classList.toggle("open");
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            document.querySelectorAll(".modal-backdrop.open").forEach(closeModal);
            document.getElementById("sidebar").classList.remove("open");
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    setTodayLabel();
    initializeEvents();
    refreshAll();
    showPage("home");
});
