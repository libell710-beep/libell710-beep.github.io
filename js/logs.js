// 독서 기록 관리

function renderLogBookOptions(selectedId = "") {
    const select = document.getElementById("logBook");
    if (!select) return;
    select.innerHTML = books.length
        ? books.map(book => `<option value="${book.id}" ${Number(selectedId) === book.id ? "selected" : ""}>${escapeHTML(book.title)} - ${escapeHTML(book.author)}</option>`).join("")
        : `<option value="">먼저 도서를 등록해 주세요.</option>`;
}

function renderLogs() {
    const list = document.getElementById("logList");
    if (!list) return;

    const sortedLogs = [...readingLogs].sort((a, b) => b.date.localeCompare(a.date));
    list.innerHTML = sortedLogs.length ? sortedLogs.map(log => {
        const book = books.find(item => item.id === log.bookId);
        return `
          <article class="log-card">
            <div class="log-card-top">
              <div><h3>${escapeHTML(book ? book.title : "삭제된 도서")}</h3><small>${escapeHTML(book ? book.author : "")} · ${escapeHTML(log.date)}</small></div>
              <span class="log-rating">${"★".repeat(log.rating)}${"☆".repeat(5 - log.rating)}</span>
            </div>
            ${log.review ? `<p class="log-review">${escapeHTML(log.review)}</p>` : ""}
            ${log.quote ? `<div class="log-quote">“${escapeHTML(log.quote)}”</div>` : ""}
            <div class="log-actions"><button data-edit-log="${log.id}">수정</button><button data-delete-log="${log.id}">삭제</button></div>
          </article>`;
    }).join("") : `<div class="empty-state"><strong>아직 작성한 독서 기록이 없습니다.</strong>읽은 책에 대한 생각을 기록해 보세요.</div>`;
}

function openLogForm(logId = null) {
    if (books.length === 0) {
        showToast("먼저 도서를 등록해 주세요.");
        showPage("add");
        return;
    }
    document.getElementById("logForm").reset();
    document.getElementById("logId").value = "";
    document.getElementById("logModalTitle").textContent = "독서 기록 작성";
    renderLogBookOptions();

    if (logId !== null) {
        const log = readingLogs.find(item => item.id === Number(logId));
        if (!log) return;
        document.getElementById("logId").value = log.id;
        renderLogBookOptions(log.bookId);
        document.getElementById("logDate").value = log.date;
        document.getElementById("logRating").value = log.rating;
        document.getElementById("logReview").value = log.review || "";
        document.getElementById("logQuote").value = log.quote || "";
        document.getElementById("logModalTitle").textContent = "독서 기록 수정";
    } else {
        document.getElementById("logDate").value = new Date().toISOString().slice(0, 10);
    }
    openModal("logModal");
}

function handleLogSubmit(event) {
    event.preventDefault();
    const id = Number(document.getElementById("logId").value);
    const bookId = Number(document.getElementById("logBook").value);
    if (!bookId) {
        showToast("기록할 도서를 선택해 주세요.");
        return;
    }

    const logData = {
        id: id || makeId(),
        bookId,
        date: document.getElementById("logDate").value,
        rating: Number(document.getElementById("logRating").value),
        review: document.getElementById("logReview").value.trim(),
        quote: document.getElementById("logQuote").value.trim()
    };

    if (id) readingLogs = readingLogs.map(log => log.id === id ? logData : log);
    else readingLogs.unshift(logData);

    saveLogs();
    closeModal(document.getElementById("logModal"));
    refreshAll();
    showToast(id ? "독서 기록을 수정했습니다." : "독서 기록을 저장했습니다.");
}

function deleteLog(logId) {
    if (!confirm("이 독서 기록을 삭제할까요?")) return;
    readingLogs = readingLogs.filter(log => log.id !== Number(logId));
    saveLogs();
    refreshAll();
    showToast("독서 기록을 삭제했습니다.");
}
