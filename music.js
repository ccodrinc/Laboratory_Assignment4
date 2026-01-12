let albums = [];
const grid = document.getElementById("albumGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const modal = new bootstrap.Modal(document.getElementById("trackModal"));
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const playBtn = document.getElementById("playBtn");

fetch("assets/data/library.json")
    .then(res => res.json())
    .then(data => {
        albums = data;
        renderAlbums(albums);
    });

function renderAlbums(list) {
    grid.innerHTML = "";

    list.forEach(album => {
        const col = document.createElement("div");
        col.className = "col-xl-2 col-md-3 col-sm-6 col-12 mb-4";

        col.innerHTML = `
            <div class="card h-100 position-relative">
                <img src="assets/img/${album.thumbnail}" class="card-img-top" alt="${album.album}">
                
                <div class="overlay-title">${album.album}</div>

                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${album.artist}</h5>
                    <p class="card-text">${album.album}</p>
                </div>

                <div class="album-footer">
                    <button class="btn btn-primary w-100" data-id="${album.id}">View Tracklist</button>
                </div>
            </div>
        `;

        grid.appendChild(col);
    });
}

document.addEventListener("click", e => {
    if (e.target.matches("button[data-id]")) {
        const id = Number(e.target.dataset.id);
        const album = albums.find(a => a.id === id);

        openModal(album);
    }
});


function openModal(album) {
    modalTitle.textContent = `${album.artist} - ${album.album}`;

    const tracks = album.tracklist;

    let totalSeconds = 0;
    let longest = {title: "", sec: 0};
    let shortest = {title: "", sec: Infinity};

    function toSec(t) {
        let [m, s] = t.split(":").map(Number);
        return m * 60 + s;
    }

    tracks.forEach(t => {
        const sec = toSec(t.trackLength);
        totalSeconds += sec;

        if (sec > longest.sec) longest = {title: t.title, sec};
        if (sec < shortest.sec) shortest = {title: t.title, sec};
    });

    let totalMin = Math.floor(totalSeconds / 60);
    let totalSec = totalSeconds % 60;
    let avg = Math.floor(totalSeconds / tracks.length);

    let avgMin = Math.floor(avg / 60);
    let avgSec = avg % 60;

    modalBody.innerHTML = `
        <h5 class="mb-3">Album Statistics</h5>
        <ul>
            <li><strong>Total tracks:</strong> ${tracks.length}</li>
            <li><strong>Total duration:</strong> ${totalMin}:${totalSec.toString().padStart(2, "0")}</li>
            <li><strong>Average track length:</strong> ${avgMin}:${avgSec.toString().padStart(2,"0")}</li>
            <li><strong>Longest track:</strong> ${longest.title}</li>
            <li><strong>Shortest track:</strong> ${shortest.title}</li>
        </ul>

        <hr>

        <h5 class="mt-3">Tracklist</h5>
        <ol class="list-group list-group-numbered">
            ${tracks
                .map(
                    t => `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                <a href="${t.url}" target="_blank" class="fw-bold text-decoration-none">${t.title}</a>
                <span>${t.trackLength}</span>
            </li>`
                )
                .join("")}
        </ol>
    `;

    playBtn.onclick = () => window.open(tracks[0].url, "_blank");

    modal.show();
}


searchInput.addEventListener("input", e => {
    const text = e.target.value.toLowerCase();

    const filtered = albums.filter(a =>
        a.artist.toLowerCase().includes(text) ||
        a.album.toLowerCase().includes(text)
    );

    renderAlbums(filtered);
});


sortSelect.addEventListener("change", () => {
    let sorted = [...albums];

    switch (sortSelect.value) {
        case "artist":
            sorted.sort((a, b) => a.artist.localeCompare(b.artist));
            break;
        case "album":
            sorted.sort((a, b) => a.album.localeCompare(b.album));
            break;
        case "tracksAsc":
            sorted.sort((a, b) => a.tracklist.length - b.tracklist.length);
            break;
        case "tracksDesc":
            sorted.sort((a, b) => b.tracklist.length - a.tracklist.length);
            break;
    }

    renderAlbums(sorted);
});


const backToTopBtn = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
        backToTopBtn.classList.add("show");
        backToTopBtn.classList.remove("hide");
    } else {
        backToTopBtn.classList.add("hide");
        backToTopBtn.classList.remove("show");
    }
});

backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});