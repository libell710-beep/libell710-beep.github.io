// 독서 통계 및 배지

function getMonthlyCompletedCount(year, month) {
    return books.filter(book => {
        if (book.status !== "completed") return false;
        const date = new Date(book.completedAt || book.createdAt);
        return date.getFullYear() === year && date.getMonth() + 1 === month;
    }).length;
}

function renderStatistics() {
    const total = books.length;
    const completed = books.filter(book => book.status === "completed").length;
    const ratedBooks = books.filter(book => Number(book.rating) > 0);
    const average = ratedBooks.length
        ? (ratedBooks.reduce((sum, book) => sum + Number(book.rating), 0) / ratedBooks.length).toFixed(1)
        : "-";

    document.getElementById("statTotal").textContent = total;
    document.getElementById("statCompleted").textContent = completed;
    document.getElementById("statRate").textContent = total ? Math.round(completed / total * 100) + "%" : "0%";
    document.getElementById("statRating").textContent = average;

    const genreCounts = {};
    books.forEach(book => {
        const genre = book.genre || "기타";
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
    });
    const genreEntries = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]);
    const maxGenre = Math.max(1, ...genreEntries.map(item => item[1]));
    document.getElementById("genreStats").innerHTML = genreEntries.length
        ? genreEntries.map(([genre, count]) => `<div class="bar-row"><span>${escapeHTML(genre)}</span><div class="bar-track"><span style="width:${count / maxGenre * 100}%"></span></div><strong>${count}권</strong></div>`).join("")
        : `<p class="field-help">도서를 등록하면 장르별 통계가 표시됩니다.</p>`;

    const logCount = readingLogs.length;
    const badges = [
        { icon: "✦", title: "FIRST BOOK", desc: "첫 번째 도서 등록", earned: total >= 1 },
        { icon: "✓", title: "FIRST FINISH", desc: "첫 번째 도서 완독", earned: completed >= 1 },
        { icon: "▣", title: "BOOK LOVER", desc: "도서 10권 완독", earned: completed >= 10 },
        { icon: "✎", title: "READER", desc: "독서 기록 5개 작성", earned: logCount >= 5 }
    ];
    document.getElementById("badgeList").innerHTML = badges.map(badge => `
      <div class="achievement ${badge.earned ? "" : "locked"}">
        <span class="medal">${badge.icon}</span><strong>${badge.title}</strong><small>${badge.desc}</small>
      </div>`).join("");

    const now = new Date();
    const months = [];
    for (let offset = 5; offset >= 0; offset--) {
        const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        months.push({ label: `${month}월`, count: getMonthlyCompletedCount(year, month) });
    }
    const maxMonth = Math.max(1, ...months.map(item => item.count));
    document.getElementById("monthlyStats").innerHTML = months.map(item => `
      <div class="month-column">
        <strong>${item.count}</strong>
        <div class="month-bar"><span style="height:${item.count / maxMonth * 100}%"></span></div>
        <small>${item.label}</small>
      </div>`).join("");
}
