// 도서 등록, 조회, 수정, 삭제 및 검색

let currentCoverData = "";

function renderCover(cover, title, className = "") {
    if (cover) {
        return `<img class="${className}" src="${cover}" alt="${escapeHTML(title)} 표지">`;
    }
    return `<span class="book-cover-placeholder">${escapeHTML(title || "MY BOOK")}</span>`;
}

function renderBookCard(book) {
    const progress = getBookProgress(book);
    return `
      <article class="book-card" data-book-id="${book.id}">
        <div class="book-cover" data-open-book="${book.id}">
          ${renderCover(book.cover, book.title)}
          <button class="book-fav ${book.favorite ? "active" : ""}" data-favorite="${book.id}" aria-label="즐겨찾기">${book.favorite ? "♥" : "♡"}</button>
        </div>
        <div class="book-info" data-open-book="${book.id}">
          <h3>${escapeHTML(book.title)}</h3>
          <p>${escapeHTML(book.author)}</p>
          <span class="status-tag ${book.status}">${getStatusText(book.status)}</span>
          ${book.status === "reading" ? `<div class="book-progress"><span style="width:${progress}%"></span></div>` : ""}
        </div>
      </article>`;
}

function renderBooks() {
    const grid = document.getElementById("bookGrid");
    if (!grid) return;

    const keyword = (document.getElementById("bookSearch")?.value || "").trim().toLowerCase();
    const genre = document.getElementById("genreFilter")?.value || "";
    const status = document.getElementById("statusFilter")?.value || "";
    const sort = document.getElementById("sortBooks")?.value || "newest";

    let filtered = books.filter(book => {
        const matchesKeyword = book.title.toLowerCase().includes(keyword) || book.author.toLowerCase().includes(keyword);
        return matchesKeyword && (!genre || book.genre === genre) && (!status || book.status === status);
    });

    if (sort === "title") filtered.sort((a, b) => a.title.localeCompare(b.title, "ko"));
    else if (sort === "rating") filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else filtered.sort((a, b) => b.createdAt - a.createdAt);

    grid.innerHTML = filtered.length
        ? filtered.map(renderBookCard).join("")
        : `<div class="empty-state"><strong>등록된 도서가 없습니다.</strong>검색 조건을 바꾸거나 새로운 책을 등록해 보세요.</div>`;

    const count = document.getElementById("bookCount");
    if (count) count.textContent = `총 ${filtered.length}권의 도서`;
}

function renderFavorites() {
    const grid = document.getElementById("favoriteGrid");
    if (!grid) return;
    const favorites = books.filter(book => book.favorite);
    grid.innerHTML = favorites.length
        ? favorites.map(renderBookCard).join("")
        : `<div class="empty-state"><strong>즐겨찾기한 책이 없습니다.</strong>도서 카드의 하트 버튼을 눌러 책을 추가하세요.</div>`;
}

function resetBookForm() {
    document.getElementById("bookForm").reset();
    document.getElementById("bookId").value = "";
    document.getElementById("bookFormTitle").textContent = "새로운 책 등록";
    document.getElementById("saveBookButton").textContent = "도서 저장하기";
    document.getElementById("coverPreview").innerHTML = `<span class="cover-placeholder">BOOK<br>COVER</span>`;
    currentCoverData = "";
}

function editBook(bookId) {
    const book = books.find(item => item.id === Number(bookId));
    if (!book) return;

    resetBookForm();
    document.getElementById("bookId").value = book.id;
    document.getElementById("bookTitle").value = book.title;
    document.getElementById("bookAuthor").value = book.author;
    document.getElementById("bookPublisher").value = book.publisher || "";
    document.getElementById("bookYear").value = book.year || "";
    document.getElementById("bookGenre").value = book.genre || "기타";
    document.getElementById("bookStatus").value = book.status;
    document.getElementById("bookRating").value = book.rating || 0;
    document.getElementById("totalPages").value = book.totalPages || "";
    document.getElementById("currentPage").value = book.currentPage || 0;
    document.getElementById("bookFavorite").checked = !!book.favorite;
    currentCoverData = book.cover || "";
    if (book.cover) document.getElementById("coverPreview").innerHTML = `<img src="${book.cover}" alt="표지 미리보기">`;
    document.getElementById("bookFormTitle").textContent = "도서 정보 수정";
    document.getElementById("saveBookButton").textContent = "수정 내용 저장";
    showPage("add");
}

function deleteBook(bookId) {
    const id = Number(bookId);
    const book = books.find(item => item.id === id);
    if (!book) return;
    if (!confirm(`'${book.title}' 도서를 삭제할까요?\n관련 독서 기록도 함께 삭제됩니다.`)) return;

    books = books.filter(item => item.id !== id);
    readingLogs = readingLogs.filter(log => log.bookId !== id);
    saveBooks();
    saveLogs();
    closeModal(document.getElementById("bookModal"));
    refreshAll();
    showToast("도서가 삭제되었습니다.");
}

function toggleFavorite(bookId) {
    const book = books.find(item => item.id === Number(bookId));
    if (!book) return;
    book.favorite = !book.favorite;
    saveBooks();
    refreshAll();
    showToast(book.favorite ? "즐겨찾기에 추가했습니다." : "즐겨찾기에서 해제했습니다.");
}

function showBookDetail(bookId) {
    const book = books.find(item => item.id === Number(bookId));
    if (!book) return;
    const progress = getBookProgress(book);
    const logs = readingLogs.filter(log => log.bookId === book.id).sort((a, b) => b.date.localeCompare(a.date));

    document.getElementById("bookDetailContent").innerHTML = `
      <div class="detail-layout">
        <div class="detail-cover">${renderCover(book.cover, book.title)}</div>
        <div class="detail-content">
          <p class="eyebrow">BOOK DETAILS</p>
          <h2 id="modalBookTitle">${escapeHTML(book.title)}</h2>
          <p class="detail-author">${escapeHTML(book.author)}</p>
          <span class="status-tag ${book.status}">${getStatusText(book.status)}</span>
          <div class="detail-meta">
            <div><span>출판사</span><strong>${escapeHTML(book.publisher || "-")}</strong></div>
            <div><span>출판 연도</span><strong>${book.year || "-"}</strong></div>
            <div><span>장르</span><strong>${escapeHTML(book.genre || "-")}</strong></div>
            <div><span>별점</span><strong>${book.rating ? "★".repeat(book.rating) : "평가 전"}</strong></div>
            <div><span>전체 페이지</span><strong>${book.totalPages || "-"}페이지</strong></div>
            <div><span>현재 페이지</span><strong>${book.currentPage || 0}페이지</strong></div>
          </div>
          ${book.status === "reading" ? `<div class="detail-progress"><div class="section-title-row"><strong>독서 진행률</strong><b>${progress}%</b></div><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div></div>` : ""}
          <div class="detail-actions">
            <button class="secondary-button" data-edit-book="${book.id}">수정</button>
            <button class="secondary-button" data-detail-favorite="${book.id}">${book.favorite ? "♥ 즐겨찾기 해제" : "♡ 즐겨찾기"}</button>
            <button class="secondary-button" data-delete-book="${book.id}">삭제</button>
          </div>
        </div>
      </div>
      <section style="margin-top:25px">
        <p class="eyebrow">READING NOTES</p>
        <h3 style="margin:0 0 12px;font-size:14px">이 책의 독서 기록 (${logs.length})</h3>
        ${logs.length ? logs.slice(0, 3).map(log => `<div class="log-quote">${escapeHTML(log.quote || log.review || "작성한 내용이 없습니다.")}<small style="display:block;margin-top:6px;color:#999">${escapeHTML(log.date)}</small></div>`).join("") : `<p class="field-help">아직 독서 기록이 없습니다.</p>`}
      </section>`;
    openModal("bookModal");
}

function handleBookSubmit(event) {
    event.preventDefault();

    const id = Number(document.getElementById("bookId").value);
    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    const totalPages = Number(document.getElementById("totalPages").value) || 0;
    const currentPage = Number(document.getElementById("currentPage").value) || 0;

    if (!title || !author) {
        showToast("책 제목과 작가를 입력해 주세요.");
        return;
    }
    if (totalPages > 0 && currentPage > totalPages) {
        showToast("현재 페이지는 전체 페이지보다 클 수 없습니다.");
        return;
    }

    const status = document.getElementById("bookStatus").value;
    const bookData = {
        id: id || makeId(),
        title,
        author,
        publisher: document.getElementById("bookPublisher").value.trim(),
        year: Number(document.getElementById("bookYear").value) || "",
        genre: document.getElementById("bookGenre").value,
        cover: currentCoverData,
        status,
        rating: Number(document.getElementById("bookRating").value),
        totalPages,
        currentPage: status === "completed" && totalPages ? totalPages : currentPage,
        favorite: document.getElementById("bookFavorite").checked,
        createdAt: id ? (books.find(book => book.id === id)?.createdAt || Date.now()) : Date.now(),
        completedAt: status === "completed"
            ? (books.find(book => book.id === id)?.completedAt || Date.now())
            : null
    };

    if (id) {
        books = books.map(book => book.id === id ? bookData : book);
        showToast("도서 정보가 수정되었습니다.");
    } else {
        books.unshift(bookData);
        showToast("새로운 도서가 등록되었습니다.");
    }

    saveBooks();
    resetBookForm();
    refreshAll();
    showPage("books");
}

function handleCoverUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        showToast("JPG, PNG, WEBP 이미지 파일만 등록할 수 있습니다.");
        event.target.value = "";
        return;
    }
    if (file.size > 2 * 1024 * 1024) {
        showToast("이미지는 2MB 이하로 등록해 주세요.");
        event.target.value = "";
        return;
    }

    const reader = new FileReader();
    reader.onload = function () {
        currentCoverData = reader.result;
        document.getElementById("coverPreview").innerHTML = `<img src="${currentCoverData}" alt="표지 미리보기">`;
    };
    reader.readAsDataURL(file);
}
