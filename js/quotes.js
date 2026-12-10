// 필사노트 등록, 조회, 수정, 삭제

function fillQuoteBookOptions(selectedId = "") {
    const select = document.getElementById("quoteBook");
    const availableBooks = books;
    select.innerHTML = `<option value="">도서를 선택하세요.</option>` +
        availableBooks.map(book => `<option value="${book.id}">${escapeHTML(book.title)} - ${escapeHTML(book.author)}</option>`).join("");
    select.value = String(selectedId || "");
}

function renderQuotes() {
    const grid = document.getElementById("quoteGrid");
    const keyword = document.getElementById("quoteSearch").value.trim().toLowerCase();
    const filtered = [...savedQuotes].filter(quote => {
        const book = books.find(item => String(item.id) === String(quote.bookId));
        const haystack = `${quote.text} ${quote.note || ""} ${book?.title || ""} ${book?.author || ""}`.toLowerCase();
        return haystack.includes(keyword);
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    grid.innerHTML = filtered.length ? filtered.map(quote => {
        const book = books.find(item => String(item.id) === String(quote.bookId));
        return `<article class="quote-card">
            <div>
                <div class="quote-mark">“</div>
                <blockquote class="quote-text">${escapeHTML(quote.text)}</blockquote>
            </div>
            <div>
                <div class="quote-source">
                    <strong>${escapeHTML(book ? book.title : "삭제된 도서")}</strong>
                    ${book ? escapeHTML(book.author) : ""}${quote.page ? ` · ${quote.page}쪽` : ""} · ${escapeHTML(quote.date || "")}
                </div>
                ${quote.note ? `<p class="quote-note">${escapeHTML(quote.note)}</p>` : ""}
                <div class="quote-actions">
                    <button type="button" data-edit-quote="${quote.id}">수정</button>
                    <button type="button" data-delete-quote="${quote.id}">삭제</button>
                </div>
            </div>
        </article>`;
    }).join("") : `<div class="quote-empty">${keyword ? "검색 결과가 없습니다." : "아직 기록한 문장이 없습니다."}<br><br>마음에 남는 문장을 첫 번째로 기록해 보세요.</div>`;
    document.getElementById("quoteCount").textContent = `총 ${filtered.length}개의 문장`;
}

function openQuoteForm(id = "") {
    const form = document.getElementById("quoteForm");
    form.reset();
    document.getElementById("quoteId").value = "";
    document.getElementById("quoteModalTitle").textContent = "마음에 남은 문장";
    document.getElementById("quoteDate").value = new Date().toISOString().slice(0, 10);
    fillQuoteBookOptions();

    if (id) {
        const quote = savedQuotes.find(item => String(item.id) === String(id));
        if (!quote) return;
        document.getElementById("quoteId").value = quote.id;
        document.getElementById("quoteBook").value = String(quote.bookId);
        document.getElementById("quoteText").value = quote.text;
        document.getElementById("quotePage").value = quote.page || "";
        document.getElementById("quoteDate").value = quote.date;
        document.getElementById("quoteNote").value = quote.note || "";
        document.getElementById("quoteModalTitle").textContent = "필사 문장 수정";
    }
    updateQuoteTextCount();
    openModal("quoteModal");
}

function updateQuoteTextCount() {
    document.getElementById("quoteTextCount").textContent = document.getElementById("quoteText").value.length;
}

function handleQuoteSubmit(event) {
    event.preventDefault();
    const id = document.getElementById("quoteId").value;
    const quoteData = {
        id: id || makeId(),
        bookId: document.getElementById("quoteBook").value,
        text: document.getElementById("quoteText").value.trim(),
        page: document.getElementById("quotePage").value,
        date: document.getElementById("quoteDate").value,
        note: document.getElementById("quoteNote").value.trim(),
        createdAt: id ? (savedQuotes.find(item => String(item.id) === String(id))?.createdAt || Date.now()) : Date.now()
    };
    if (!quoteData.text) return;

    if (id) {
        savedQuotes = savedQuotes.map(item => String(item.id) === String(id) ? quoteData : item);
    } else {
        savedQuotes.push(quoteData);
    }
    saveQuotes();
    closeModal(document.getElementById("quoteModal"));
    renderQuotes();
    showToast(id ? "필사 문장을 수정했습니다." : "새 문장을 필사노트에 저장했습니다.");
}

function deleteQuote(id) {
    if (!confirm("이 문장을 필사노트에서 삭제할까요?")) return;
    savedQuotes = savedQuotes.filter(item => String(item.id) !== String(id));
    saveQuotes();
    renderQuotes();
    showToast("문장을 삭제했습니다.");
}
