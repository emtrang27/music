// ==========================================
// LYRICS PLAYER
// ==========================================

// ===============================
// LẤY CÁC PHẦN TỬ HTML
// ===============================

const audio = document.getElementById("audio");
const currentLine = document.getElementById("currentLine");
const playButton = document.getElementById("playButton");
const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");
const timeText = document.getElementById("time");
const fullscreenButton = document.getElementById("fullscreenButton");

let lyrics = [];
let currentIndex = -1;


// ==========================================
// KIỂM TRA AUDIO
// ==========================================

console.log("Đã tìm thấy audio:");

if (audio) {
    console.log(audio);
} else {
    console.error("Không tìm thấy #audio");
}


// ==========================================
// ĐỌC FILE SONG.LRC
// ==========================================

async function loadLyrics() {

    try {

        const response = await fetch(
            "lyrics/song.lrc?" + Date.now()
        );

        if (!response.ok) {
            throw new Error(
                "Không thể đọc lyrics/song.lrc"
            );
        }

        const text = await response.text();

        console.log("Nội dung LRC:");
        console.log(text);


        // ===============================
        // CHUYỂN LRC → MẢNG LYRICS
        // ===============================

        lyrics = text
            .split(/\r?\n/)
            .map(line => {

                /*
                    Dạng:

                    [00:01.00]Mỗi khi em buồn
                    [00:08.00]Người anh yêu...
                */

                const match = line.match(
                    /^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/
                );

                if (!match) {
                    return null;
                }

                const minutes = Number(match[1]);
                const seconds = Number(match[2]);

                return {
                    time: minutes * 60 + seconds,
                    text: match[3].trim()
                };

            })
            .filter(item => item !== null);


        // Sắp xếp theo thời gian

        lyrics.sort(
            (a, b) => a.time - b.time
        );


        console.log(
            "Lyrics đã tải:",
            lyrics
        );

        console.log(
            "Số dòng lyrics:",
            lyrics.length
        );


        if (lyrics.length === 0) {

            currentLine.textContent =
                "Không có lyrics";

        } else {

            currentLine.textContent =
                "♪ Nhấn Play để bắt đầu ♪";

        }

    } catch (error) {

        console.error(
            "Lỗi đọc lyrics:",
            error
        );

        currentLine.textContent =
            "Không đọc được lyrics";

    }

}


// ==========================================
// TÌM DÒNG LYRICS HIỆN TẠI
// ==========================================

function findLyric(currentTime) {

    let index = -1;

    for (let i = 0; i < lyrics.length; i++) {

        if (currentTime >= lyrics[i].time) {

            index = i;

        } else {

            break;

        }

    }

    return index;

}


// ==========================================
// HIỂN THỊ LYRICS
// ==========================================

function showLyric(index) {

    if (
        index < 0 ||
        index >= lyrics.length
    ) {
        return;
    }


    currentLine.textContent =
        lyrics[index].text;


    // ===============================
    // CHẠY LẠI HIỆU ỨNG
    // ===============================

    currentLine.classList.remove(
        "animate"
    );

    void currentLine.offsetWidth;

    currentLine.classList.add(
        "animate"
    );

}


// ==========================================
// AUDIO TIME UPDATE
// ==========================================

audio.addEventListener(
    "timeupdate",
    () => {

        const currentTime =
            audio.currentTime;


        // ===============================
        // TÌM CÂU HIỆN TẠI
        // ===============================

        const index =
            findLyric(currentTime);


        // ===============================
        // CHUYỂN SANG CÂU MỚI
        // ===============================

        if (
            index !== -1 &&
            index !== currentIndex
        ) {

            currentIndex = index;

            showLyric(index);

        }


        // ===============================
        // THANH TIẾN TRÌNH
        // ===============================

        if (
            audio.duration &&
            !isNaN(audio.duration)
        ) {

            const percent =
                (currentTime /
                    audio.duration) * 100;


            if (progressBar) {

                progressBar.style.width =
                    percent + "%";

            }

        }


        // ===============================
        // HIỂN THỊ THỜI GIAN
        // ===============================

        if (timeText) {

            const minutes =
                Math.floor(
                    currentTime / 60
                );


            const seconds =
                Math.floor(
                    currentTime % 60
                )
                .toString()
                .padStart(2, "0");


            timeText.textContent =
                `${minutes}:${seconds}`;

        }

    }
);


// ==========================================
// NÚT PLAY / PAUSE
// ==========================================

playButton.addEventListener(
    "click",
    async () => {

        try {

            if (audio.paused) {

                await audio.play();

            } else {

                audio.pause();

            }

        } catch (error) {

            console.error(
                "Không thể phát nhạc:",
                error
            );

        }

    }
);


// ==========================================
// KHI NHẠC BẮT ĐẦU PHÁT
// ==========================================

audio.addEventListener(
    "play",
    () => {

        playButton.textContent = "Ⅱ";

    }
);


// ==========================================
// KHI NHẠC TẠM DỪNG
// ==========================================

audio.addEventListener(
    "pause",
    () => {

        playButton.textContent = "▶";

    }
);


// ==========================================
// CLICK THANH TIẾN TRÌNH
// ==========================================

progressContainer.addEventListener(
    "click",
    (event) => {

        if (
            !audio.duration ||
            isNaN(audio.duration)
        ) {
            return;
        }


        const rect =
            progressContainer
                .getBoundingClientRect();


        const position =
            event.clientX - rect.left;


        let percent =
            position / rect.width;


        // Không cho vượt quá 0 → 1

        percent =
            Math.max(
                0,
                Math.min(1, percent)
            );


        audio.currentTime =
            percent * audio.duration;

    }
);


// ==========================================
// KHI NHẠC ĐƯỢC LOAD
// ==========================================

audio.addEventListener(
    "loadedmetadata",
    () => {

        console.log(
            "Thời lượng nhạc:",
            audio.duration,
            "giây"
        );

    }
);


// ==========================================
// KHI NHẠC KẾT THÚC
// ==========================================

audio.addEventListener(
    "ended",
    () => {

        currentIndex = -1;


        currentLine.textContent =
            "♪ End ♪";


        if (progressBar) {

            progressBar.style.width =
                "100%";

        }


        playButton.textContent =
            "▶";

    }
);


// ==========================================
// FULLSCREEN
// ==========================================

if (fullscreenButton) {

    fullscreenButton.addEventListener(
        "click",
        async () => {

            try {

                if (!document.fullscreenElement) {

                    await document.documentElement
                        .requestFullscreen();

                } else {

                    await document.exitFullscreen();

                }

            } catch (error) {

                console.error(
                    "Không thể fullscreen:",
                    error
                );

            }

        }
    );

}


// ==========================================
// XỬ LÝ LỖI AUDIO
// ==========================================

audio.addEventListener(
    "error",
    () => {

        console.error(
            "Không thể tải music/song.mp3"
        );

        currentLine.textContent =
            "Không thể phát nhạc";

    }
);


// ==========================================
// TẢI LYRICS KHI WEBSITE MỞ
// ==========================================

loadLyrics();