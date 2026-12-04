
// ==============================
// 01. 歌曲数据及本地存储
// ==============================

let songs = JSON.parse(
    localStorage.getItem("musicSongs") || "[]"
);

let currentCategory = "全部";
let categoryMode = "style";
let favoritesOnly = false;

const styles = [
    "抒情",
    "甜歌",
    "古风",
    "R&B",
    "氛围",
    "摇滚",
    "怀旧",
    "流行",
    "其他"
];

const songList = document.getElementById("songList");
const searchInput = document.getElementById("searchInput");
const categories = document.getElementById("categories");

function saveSongs() {
    localStorage.setItem(
        "musicSongs",
        JSON.stringify(songs)
    );
}


// ==============================
// 02. 歌曲筛选与搜索
// ==============================

function getFilteredSongs() {

    const keyword = searchInput.value
        .trim()
        .toLowerCase();

    return songs.filter(song => {

        const matchesSearch =
            song.name.toLowerCase().includes(keyword) ||
            song.artist.toLowerCase().includes(keyword);

        const matchesCategory =
            currentCategory === "全部" ||
            song[categoryMode] === currentCategory;

        const matchesFavorite =
            !favoritesOnly || song.favorite;

        return matchesSearch &&
            matchesCategory &&
            matchesFavorite;
    });
}

searchInput.addEventListener(
    "input",
    renderSongs
);


// ==============================
// 03. 歌曲分类及数量统计
// ==============================

function renderCategories() {

    categories.replaceChildren();

    const groups = categoryMode === "style"
        ? ["全部", ...new Set([
            ...styles,
            ...songs.map(song => song.style)
        ])]
        : ["全部", ...new Set(
            songs.map(song => song.artist)
        )];

    groups.forEach(group => {

        const count = group === "全部"
            ? songs.length
            : songs.filter(
                song => song[categoryMode] === group
            ).length;

        const button = document.createElement("button");

        if (group === currentCategory) {
            button.classList.add("selected");
        }

        button.textContent = group;

        const number = document.createElement("span");

        number.textContent = count + " 首";

        button.appendChild(number);

        button.onclick = () => {

            currentCategory = group;

            renderCategories();
            renderSongs();
        };

        categories.appendChild(button);
    });
}

document.getElementById("categoryMode")
    .addEventListener("change", event => {

        categoryMode = event.target.value;
        currentCategory = "全部";

        renderCategories();
        renderSongs();
    });


// ==============================
// 04. 显示歌曲列表
// ==============================

function renderSongs() {

    songList.replaceChildren();

    document.getElementById("songCount")
        .textContent = songs.length;

    const filteredSongs = getFilteredSongs();

    if (filteredSongs.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty";

        empty.textContent = songs.length === 0
            ? "暂无歌曲，等待添加 ♡"
            : "没有找到符合条件的歌曲";

        songList.appendChild(empty);

        return;
    }

    filteredSongs.forEach(song => {

        const card = document.createElement("div");
        card.className = "song-card";

        const icon = document.createElement("div");
        icon.className = "song-icon";
        icon.textContent = "♫";

        const info = document.createElement("div");
        info.className = "song-info";

        const name = document.createElement("h3");
        name.textContent = song.name;

        const detail = document.createElement("p");

        detail.textContent =
            song.artist + " · " + song.style;

        info.append(name, detail);

        // 最近一次演唱日期

        const lastSung = document.createElement("p");

        lastSung.className = "song-last-sung";

       let lastDate = song.lastSung || null;

try {

    lastDate = getLastSungDate(song);

} catch (error) {

    lastDate = song.lastSung || null;
}
        lastSung.textContent = lastDate
            ? "上次演唱：" + lastDate
            : "暂无演唱记录";

        info.appendChild(lastSung);

        // 收藏按钮

        const favorite = document.createElement("button");

        favorite.className = "favorite";

        favorite.textContent =
            song.favorite ? "♥" : "♡";

        favorite.onclick = () => {

            song.favorite = !song.favorite;

            saveSongs();
            renderSongs();
        };

        // 编辑按钮

        const edit = document.createElement("button");

        edit.className = "edit-button";
        edit.textContent = "编辑";

        edit.onclick = () => editSong(song.id);

        // 删除按钮

        const remove = document.createElement("button");

        remove.className = "delete-button";
        remove.textContent = "删除";

        remove.onclick = () => deleteSong(song.id);

        // 记录演唱按钮

        const singing = document.createElement("button");

        singing.className = "song-singing-button";

        singing.textContent = "记录演唱";

        singing.onclick = () => {

            recordSongSinging(song.id);

            renderSongs();
        };

        // 歌曲操作按钮区域

        const actions = document.createElement("div");

        actions.className = "song-actions";

      // 快捷点歌按钮

const request = document.createElement("button");

request.className = "song-request-button";

request.textContent = "点歌";

request.onclick = () => {

    openRequestDialog(song.id);
};

// 歌曲操作按钮排列

actions.append(
    favorite,
    edit,
    remove,
    singing,
    request
);

        card.append(icon, info, actions);

        songList.appendChild(card);
    });
}
// ==============================
// 05. 添加歌曲
// ==============================

function addSong() {
    openSongDialog(null);
}
document.getElementById("addButton")
    .addEventListener("click", addSong);


// ==============================
// 06. 编辑歌曲
// ==============================

function editSong(id) {
    openSongDialog(id);
}

// ==============================
// 07. 删除歌曲
// ==============================

function deleteSong(id) {

    const song = songs.find(s => s.id === id);

    if (!song) return;

    const confirmed = confirm(
        "确定删除《" + song.name + "》吗？"
    );

    if (!confirmed) return;

    songs = songs.filter(s => s.id !== id);

    currentCategory = "全部";

    saveSongs();
    renderCategories();
    renderSongs();
}


// ==============================
// 08. 我的收藏
// ==============================

function updateFavoriteButton() {

    const button = document.getElementById(
        "favoriteButton"
    );

    button.innerHTML = favoritesOnly
        ? "<span>♥</span>显示全部"
        : "<span>♡</span>我的收藏";
}

document.getElementById("favoriteButton")
    .addEventListener("click", () => {

        favoritesOnly = !favoritesOnly;

        currentCategory = "全部";

        updateFavoriteButton();
        renderCategories();
        renderSongs();
    });


// ==============================
// 09. 随机点歌
// ==============================

document.getElementById("randomButton")
    .addEventListener("click", () => {

        const available = getFilteredSongs();

        if (available.length === 0) {

            alert("当前没有可以抽取的歌曲");

            return;
        }

        const index = Math.floor(
            Math.random() * available.length
        );

        const song = available[index];

        alert(
            "♫ 今天唱这首吧！\n\n" +
            "歌名：" + song.name + "\n" +
            "歌手：" + song.artist + "\n" +
            "曲风：" + song.style
        );
    });


// ==============================
// 10. 初始化网页
// ==============================

renderCategories();
renderSongs();

// ==============================
// 11. 添加与编辑歌曲弹窗
// ==============================

let editingSongId = null;
let selectedStyle = "抒情";

const songDialog =
    document.getElementById("songDialog");

const songForm =
    document.getElementById("songForm");

function renderStyleOptions() {

    const container =
        document.getElementById("styleOptions");

    container.replaceChildren();

    const allStyles = [...new Set([
        ...styles,
        ...songs.map(s => s.style)
    ])];

    allStyles.forEach(style => {

        const button =
            document.createElement("button");

        button.type = "button";
        button.textContent = style;

        if (style === selectedStyle) {
            button.classList.add("selected");
        }

        button.onclick = () => {
            selectedStyle = style;
            renderStyleOptions();
        };

        container.appendChild(button);
    });
}

function openSongDialog(id = null) {

    editingSongId = id;

    const song = songs.find(s => s.id === id);

    document.getElementById("dialogTitle")
        .textContent = song
        ? "♫ 编辑歌曲"
        : "♫ 添加歌曲";

    document.getElementById("songName")
        .value = song ? song.name : "";

    document.getElementById("songArtist")
        .value = song ? song.artist : "";

    selectedStyle = song
        ? song.style
        : "抒情";

    renderStyleOptions();

    songDialog.showModal();
}

songForm.addEventListener("submit", event => {

    event.preventDefault();

    const name = document
        .getElementById("songName")
        .value.trim();

    const artist = document
        .getElementById("songArtist")
        .value.trim();

    if (!name || !artist) {
        alert("请填写歌名和歌手");
        return;
    }

    if (editingSongId === null) {

        songs.push({
            id: Date.now(),
            name: name,
            artist: artist,
            style: selectedStyle,
            favorite: false,
            createdAt: new Date().toISOString(),
            lastSung: null
        });

    } else {

        const song = songs.find(
            s => s.id === editingSongId
        );

        if (!song) return;

        song.name = name;
        song.artist = artist;
        song.style = selectedStyle;
    }

    saveSongs();

    currentCategory = "全部";
    favoritesOnly = false;
    searchInput.value = "";

    updateFavoriteButton();
    renderCategories();
    renderSongs();

    songDialog.close();
});

document.getElementById("closeSongDialog")
    .onclick = () => songDialog.close();

document.getElementById("cancelSongDialog")
    .onclick = () => songDialog.close();

    // ==============================
// 12. 粉丝点歌数据存储
// ==============================

let requests = JSON.parse(
    localStorage.getItem("musicRequests") || "[]"
);

let fans = JSON.parse(
    localStorage.getItem("musicFans") || "[]"
);

function saveRequests() {

    localStorage.setItem(
        "musicRequests",
        JSON.stringify(requests)
    );

    localStorage.setItem(
        "musicFans",
        JSON.stringify(fans)
    );
}

function todayDate() {

    const d = new Date();

    return d.getFullYear() + "-" +
        String(d.getMonth() + 1)
            .padStart(2, "0") + "-" +
        String(d.getDate())
            .padStart(2, "0");
}

// ==============================
// 13. 页面切换功能
// ==============================

const homePage = document.querySelector("main.app");

const requestPage =
    document.getElementById("requestPage");

const fanPage =
    document.getElementById("fanPage");

const navButtons =
    document.querySelectorAll(".navigation button");

function showPage(page) {

    homePage.hidden = page !== "home";

    requestPage.hidden = page !== "request";

    fanPage.hidden = page !== "fan";

    document.getElementById("learnPage")
        .hidden = page !== "learn";
        document.getElementById("profilePage")
    .hidden = page !== "profile";

    document.getElementById("rankingPage")
    .hidden = page !== "ranking";

    document.getElementById("forgottenPage")
    .hidden = page !== "forgotten";

    document.getElementById("statisticsPage")
    .hidden = page !== "statistics";

    navButtons.forEach(button => {
        button.classList.remove("active");
    });

    if (page === "home") {
        navButtons[0].classList.add("active");
    }

    if (page === "request") {
        navButtons[1].classList.add("active");
    }

   if (page === "fan") {
    navButtons[2].classList.add("active");
    renderFans();
}

    window.scrollTo(0, 0);
}

navButtons[0].onclick = () => showPage("home");

navButtons[1].onclick = () => showPage("request");

navButtons[2].onclick = () => showPage("fan");
navButtons[3].onclick = () => showPage("learn");
navButtons[4].onclick = () => showPage("profile");

document.getElementById("historyButton")
    .onclick = () => showPage("request");

    // ==============================
// 14. 打开新增点歌弹窗
// ==============================

const requestDialog =
    document.getElementById("requestDialog");

function openRequestDialog(songId = null) {

    if (songs.length === 0) {
        alert("请先添加歌曲，再记录点歌");
        return;
    }

    const select =
        document.getElementById("requestSong");

    select.replaceChildren();

    songs.forEach(song => {

        const option =
            document.createElement("option");

        option.value = song.id;

        option.textContent =
            song.name + " — " + song.artist;

        select.appendChild(option);
    });

    if (songId !== null) {
        select.value = songId;
    }

    const fanNames =
        document.getElementById("fanNames");

    fanNames.replaceChildren();

    fans.forEach(fan => {

        const option =
            document.createElement("option");

        option.value = fan.name;

        fanNames.appendChild(option);
    });

    document.getElementById("fanName")
        .value = "";

    document.getElementById("requestDate")
        .value = todayDate();

    document.getElementById("requestStatus")
        .value = "pending";

    requestDialog.showModal();
}

document.getElementById("addRequestButton")
    .onclick = () => openRequestDialog();

document.getElementById("cancelRequest")
    .onclick = () => requestDialog.close();

    // ==============================
// 15. 保存粉丝点歌记录
// ==============================

document.getElementById("requestForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        const songId = document
            .getElementById("requestSong").value;

        const song = songs.find(
            s => String(s.id) === songId
        );

        const fanName = document
            .getElementById("fanName")
            .value.trim();

        const date = document
            .getElementById("requestDate").value;

        const status = document
            .getElementById("requestStatus").value;

        if (!song || !fanName || !date) {
            alert("请填写完整的点歌信息");
            return;
        }

        // 查找已有粉丝
        let fan = fans.find(
            f => f.name === fanName
        );

        // 如果是新粉丝，自动创建专属档案
        if (!fan) {

            fan = {
                id: Date.now(),
                name: fanName,
                createdAt: todayDate()
            };

            fans.push(fan);
        }

        // 新增独立的点歌记录
        requests.push({
            id: Date.now(),
            songId: song.id,
            songName: song.name,
            artist: song.artist,
            style: song.style,
            fanId: fan.id,
            date: date,
            status: status,
            sungDate: status === "sung"
                ? date
                : null
        });

        // 保存数据
        saveRequests();

        // 关闭弹窗
        requestDialog.close();

        alert("点歌记录保存成功 ♡");
    });

  // ==============================
// 16. 显示点歌历史记录
// ==============================

function makeElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function getFanName(id) {

    const fan = fans.find(f => f.id === id);

    return fan ? fan.name : "未知粉丝";
}

function getRequestSong(record) {

    return songs.find(
        s => s.id === record.songId
    ) || {
        name: record.songName,
        artist: record.artist,
        style: record.style
    };
}

function updateRequestCounts() {

    document.getElementById("requestCount")
        .textContent = requests.length;

    document.getElementById("fanCount")
        .textContent = fans.length;

    document.getElementById("totalRequests")
        .textContent = requests.length;

    document.getElementById("totalSung")
        .textContent = requests.filter(
            r => r.status === "sung"
        ).length;

    document.getElementById("totalPending")
        .textContent = requests.filter(
            r => r.status === "pending"
        ).length;
}

function renderRequests() {

    updateRequestCounts();

    const container =
        document.getElementById("requestList");

    container.replaceChildren();

    const keyword = document
        .getElementById("requestSearch")
        .value.trim().toLowerCase();

    // 搜索点歌记录

    const filtered = requests.filter(record => {

        const song = getRequestSong(record);

        const text = [
            song.name,
            song.artist,
            getFanName(record.fanId),
            record.date
        ].join(" ").toLowerCase();

        return text.includes(keyword);
    });

    const songIds = [
        ...new Set(filtered.map(r => r.songId))
    ];

    if (songIds.length === 0) {

        container.appendChild(
            makeElement(
                "div",
                "empty",
                "暂无点歌记录 ♡"
            )
        );

        return;
    }

    songIds.forEach(id => {

        const records = filtered.filter(
            r => r.songId === id
        ).sort((a, b) =>
            b.date.localeCompare(a.date)
        );

        const song = getRequestSong(records[0]);

        const card =
            makeElement("div", "request-card");

        const header =
            makeElement("div", "request-header");

        const info = makeElement("div");

        info.append(
            makeElement("h3", "", song.name),
            makeElement(
                "p", "",
                song.artist + " · " + song.style
            )
        );

        // 累计点歌次数

        const total = requests.filter(
            r => r.songId === id
        ).length;

        const count = makeElement(
            "span",
            "request-count",
            "累计 " + total + " 次"
        );

        header.append(info, count);

        card.appendChild(header);

        records.forEach(record => {

            const row =
                makeElement("div", "request-row");

            const fanName =
                getFanName(record.fanId);

            const avatar = makeElement(
                "div",
                "fan-avatar",
                fanName.charAt(0)
            );

            const info =
                makeElement("div", "request-info");

            // 粉丝昵称

            const fanLink = makeElement(
                "button",
                "fan-link",
                fanName + " 点歌"
            );

            fanLink.onclick = () => {

                showFanDetail(record.fanId);
            };

            // 点歌日期

            const date = makeElement(
                "span",
                "request-date",
                record.date
            );

            info.append(fanLink, date);

            // 演唱状态按钮

            const status = makeElement(
                "button",
                "status-button",
                record.status === "sung"
                    ? "已演唱"
                    : "未演唱"
            );

            status.type = "button";

            if (record.status === "sung") {

                status.classList.add("sung");
            }

            // 直接点击切换演唱状态

            status.onclick = () => {

                if (record.status === "sung") {

                    // 取消演唱状态

                    record.status = "pending";

                    record.sungDate = null;

                } else {

                    // 标记为已演唱

                    record.status = "sung";

                    record.sungDate = todayDate();
                }

                // 自动保存

                saveRequests();

                // 刷新点歌记录

                renderRequests();

                // 更新首页歌曲演唱日期

                renderSongs();
            };

            // 删除点歌记录

            const remove = makeElement(
                "button",
                "delete-button",
                "删除"
            );

            remove.onclick = () => {

                if (!confirm("确定删除这条点歌记录？")) {
                    return;
                }

                requests = requests.filter(
                    r => r.id !== record.id
                );

                saveRequests();

                renderRequests();

                renderSongs();
            };

            row.append(
                avatar,
                info,
                status,
                remove
            );

            card.appendChild(row);
        });

        container.appendChild(card);
    });
}

// 初始化点歌记录

renderRequests();

// 保存新记录后自动刷新列表

document.getElementById("requestForm")
    .addEventListener("submit", () => {

        renderRequests();

        renderSongs();
    });

// 底部导航栏选中颜色

document.querySelectorAll(".navigation button")
    .forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(".navigation button")
                .forEach(item => {

                    item.classList.remove("active");
                });

            button.classList.add("active");
        });
    });

// 点歌历史实时搜索

document.getElementById("requestSearch")
    .addEventListener("input", renderRequests);
    // ==============================
// 17. 粉丝专属档案列表
// ==============================

function renderFans() {

    const container =
        document.getElementById("fanList");

    container.hidden = false;

    document.getElementById("fanSearch")
        .hidden = false;

    document.getElementById("fanDetail")
        .hidden = true;

    container.replaceChildren();

    container.replaceChildren();

    if (fans.length === 0) {

        container.appendChild(
            makeElement(
                "div",
                "empty",
                "暂无粉丝档案 ♡"
            )
        );

        return;
    }

    const keyword = document
    .getElementById("fanSearch")
    .value.trim().toLowerCase();

const filteredFans = fans.filter(fan =>
    fan.name.toLowerCase().includes(keyword)
);

filteredFans.forEach(fan => {

        const records = requests.filter(
            r => r.fanId === fan.id
        );

        const uniqueSongs = new Set(
            records.map(r => r.songId)
        ).size;

        const card =
            makeElement("button", "fan-card");

        const avatar = makeElement(
            "div",
            "fan-avatar",
            fan.name.charAt(0)
        );

        const info =
            makeElement("div", "fan-info");

        info.append(
            makeElement("h3", "", fan.name),
            makeElement(
                "p", "",
                "累计点歌 " + records.length +
                " 次 · " + uniqueSongs + " 首歌曲"
            )
        );

        card.append(
            avatar,
            info,
            makeElement("span", "", "›")
        );

        card.onclick = () => {
    showFanDetail(fan.id);
};

container.appendChild(card);
    });
}

renderFans();

// 粉丝昵称实时搜索

document.getElementById("fanSearch")
    .addEventListener("input", renderFans);

    // ==============================
// 18. 粉丝专属档案详情
// ==============================

function showFanDetail(fanId) {

    const fan = fans.find(
        f => f.id === fanId
    );

    if (!fan) return;

    showPage("fan");

    document.getElementById("fanList")
        .hidden = true;

    document.getElementById("fanSearch")
        .hidden = true;

    const detail =
        document.getElementById("fanDetail");

    detail.hidden = false;
    detail.replaceChildren();

    // 返回按钮

    const back = makeElement(
        "button",
        "back-button",
        "‹ 返回粉丝列表"
    );

    back.onclick = () => {

        detail.hidden = true;

        document.getElementById("fanList")
            .hidden = false;

        document.getElementById("fanSearch")
            .hidden = false;

        renderFans();
    };

    detail.appendChild(back);

    // 粉丝个人资料

    const profile =
        makeElement("div", "fan-profile");

    profile.append(
        makeElement(
            "div",
            "fan-avatar",
            fan.name.charAt(0)
        ),
        makeElement(
            "h2",
            "",
            fan.name + "的专属档案 ♡"
        ),
        makeElement(
            "p",
            "",
            "记录属于你的音乐回忆"
        )
    );

    detail.appendChild(profile);
    // 修改粉丝昵称

const rename = makeElement(
    "button",
    "back-button",
    "修改粉丝昵称"
);

rename.onclick = () => {

    const name = prompt(
        "请输入新的粉丝昵称",
        fan.name
    );

    if (!name || !name.trim()) return;

    if (fans.some(f =>
        f.id !== fan.id &&
        f.name === name.trim()
    )) {
        alert("这个粉丝昵称已经存在");
        return;
    }

    fan.name = name.trim();

    saveRequests();

    renderRequests();

    showFanDetail(fan.id);
};

detail.appendChild(rename);
// 删除粉丝

const deleteFan = makeElement(
    "button",
    "delete-button",
    "删除粉丝"
);

deleteFan.style.marginLeft = "10px";

deleteFan.onclick = () => {

    const confirmed = confirm(
        "确定删除粉丝「" + fan.name + "」吗？\n\n" +
        "该粉丝的所有点歌记录也将被删除，且无法恢复。"
    );

    if (!confirmed) return;

    fans = fans.filter(
        f => f.id !== fan.id
    );

    requests = requests.filter(
        r => r.fanId !== fan.id
    );

    saveRequests();

    renderRequests();

    showPage("fan");
};

detail.appendChild(deleteFan);
    // 获取该粉丝的全部点歌记录

    const records = requests.filter(
        r => r.fanId === fanId
    ).sort((a, b) =>
        b.date.localeCompare(a.date)
    );
// 粉丝个人数据统计

const uniqueSongs = new Set(
    records.map(r => r.songId)
).size;

const sungCount = records.filter(
    r => r.status === "sung"
).length;

const stats = makeElement(
    "div",
    "request-stats"
);

const items = [
    [records.length, "累计点歌"],
    [uniqueSongs, "不同歌曲"],
    [sungCount, "已演唱"]
];

items.forEach((item, index) => {

    const card = makeElement(
        "div",
        index === 1
            ? "stat pink"
            : "stat blue"
    );

    card.append(
        makeElement("strong", "", item[0]),
        makeElement("span", "", item[1])
    );

    stats.appendChild(card);
});

detail.appendChild(stats);
// 粉丝专属歌曲排行榜

detail.appendChild(
    makeElement("h2", "", "♡ 专属歌曲排行榜")
);

const songRanking = [...new Set(
    records.map(r => r.songId)
)].map(id => {

    const list = records.filter(
        r => r.songId === id
    );

    return {
        song: getRequestSong(list[0]),
        count: list.length
    };

}).sort((a, b) => b.count - a.count);

songRanking.forEach((item, index) => {

    const card = makeElement(
        "div",
        "song-card"
    );

    card.style.marginBottom = "10px";

    const rank = makeElement(
        "div",
        "song-icon",
        String(index + 1).padStart(2, "0")
    );

    const info = makeElement(
        "div",
        "song-info"
    );

    info.append(
        makeElement("h3", "", item.song.name),
        makeElement("p", "", item.song.artist)
    );

    const count = makeElement(
        "span",
        "request-count",
        item.count + " 次"
    );

    card.append(rank, info, count);

    detail.appendChild(card);
});
    detail.appendChild(
        makeElement(
            "h2",
            "",
            "历史点歌记录 · " +
            records.length + " 次"
        )
    );

    records.forEach(record => {

        const song = getRequestSong(record);

        const item = makeElement(
            "div",
            "timeline-item"
        );

        item.append(
            makeElement(
                "span",
                "request-date",
                record.date
            ),
            makeElement("h3", "", song.name),
            makeElement(
                "p",
                "request-date",
                song.artist + " · " + song.style
            )
        );

        detail.appendChild(item);
    });
}

// ==============================
// 19. 待学歌曲数据存储
// ==============================

let learningSongs = JSON.parse(
    localStorage.getItem("musicLearning") || "[]"
);

let currentLearnSource = "all";

let editingLearnId = null;

function saveLearningSongs() {

    localStorage.setItem(
        "musicLearning",
        JSON.stringify(learningSongs)
    );
}

// ==============================
// 20. 打开待学歌曲弹窗
// ==============================

const learnDialog =
    document.getElementById("learnDialog");

function openLearnDialog(id = null) {

    editingLearnId = id;

    document.getElementById("learnForm").reset();

    document.getElementById("learnDialogTitle")
        .textContent = "☆ 添加待学歌";

    document.getElementById("learnDate")
        .value = todayDate();

    document.getElementById("learnSource")
        .value = "fan";

    document.getElementById("learnFanGroup")
        .hidden = false;

    document.getElementById("learnStatus")
        .value = "pending";
// 加载已有粉丝名单

const fanNamesList =
    document.getElementById("fanNames");

fanNamesList.replaceChildren();

fans.forEach(fan => {

    const option =
        document.createElement("option");

    option.value = fan.name;

    fanNamesList.appendChild(option);
});
// 自动加载歌手名单

const artistNamesList =
    document.getElementById("artistNames");

artistNamesList.replaceChildren();

const allArtists = [...new Set([
    ...songs.map(s => s.artist),
    ...learningSongs.map(s => s.artist)
])].filter(Boolean);

allArtists.sort((a, b) =>
    a.localeCompare(b, "zh-CN")
);

allArtists.forEach(artist => {

    const option =
        document.createElement("option");

    option.value = artist;

    artistNamesList.appendChild(option);
});
// 编辑时读取原来的歌曲信息

if (id !== null) {

    const song = learningSongs.find(
        s => s.id === id
    );

    if (!song) return;

    document.getElementById("learnDialogTitle")
        .textContent = "☆ 编辑待学歌曲";

    document.getElementById("learnName")
        .value = song.name;

    document.getElementById("learnArtist")
        .value = song.artist;

    document.getElementById("learnSource")
        .value = song.source;

    document.getElementById("learnFanGroup")
        .hidden = song.source !== "fan";

    document.getElementById("learnFan")
        .required = song.source === "fan";

    document.getElementById("learnFan")
        .value = song.fanId
            ? getFanName(song.fanId)
            : "";

    document.getElementById("learnDate")
        .value = song.date;

    document.getElementById("learnStatus")
        .value = song.status;

    document.getElementById("learnNote")
        .value = song.note || "";
}
// 读取已经保存的学会日期

const currentLearnSong = learningSongs.find(
    s => s.id === editingLearnId
);

document.getElementById("learnCompletedDate")
    .value = currentLearnSong
        ? (currentLearnSong.completedDate || "")
        : "";

updateLearnCompletedDate();
    learnDialog.showModal();
}

document.getElementById("addLearnButton")
    .onclick = () => openLearnDialog();

document.getElementById("cancelLearn")
    .onclick = () => learnDialog.close();

    // 切换待学歌曲来源

document.getElementById("learnSource")
    .addEventListener("change", event => {

        const isFan = event.target.value === "fan";

        document.getElementById("learnFanGroup")
            .hidden = !isFan;

        document.getElementById("learnFan")
            .required = isFan;
    });

    // ==============================
// 21. 保存待学歌曲
// ==============================

document.getElementById("learnForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        const name = document
            .getElementById("learnName").value.trim();

        const artist = document
            .getElementById("learnArtist").value.trim();

        const source = document
            .getElementById("learnSource").value;

        const fanName = document
            .getElementById("learnFan").value.trim();

        const date = document
            .getElementById("learnDate").value;

        const status = document
            .getElementById("learnStatus").value;

        const note = document
            .getElementById("learnNote").value.trim();

        if (!name || !artist || !date) {
            alert("请填写完整的歌曲信息");
            return;
        }

        if (source === "fan" && !fanName) {
            alert("请选择或输入推荐粉丝");
            return;
        }

        let fanId = null;

        if (source === "fan") {

            let fan = fans.find(
                f => f.name === fanName
            );

            if (!fan) {

                fan = {
                    id: Date.now(),
                    name: fanName,
                    createdAt: todayDate()
                };

                fans.push(fan);
                saveRequests();
            }

            fanId = fan.id;
        }

        if (editingLearnId === null) {

    // 添加新歌曲

    learningSongs.push({
        id: Date.now(),
        name: name,
        artist: artist,
        source: source,
        fanId: fanId,
        date: date,
        status: status,
        note: note
    });

} else {

    // 更新已有歌曲

    const song = learningSongs.find(
        s => s.id === editingLearnId
    );

    if (song) {

        song.name = name;
        song.artist = artist;
        song.source = source;
        song.fanId = fanId;
        song.date = date;
        song.status = status;
        song.note = note;
    }
}
// 保存学会日期

const savedLearnSong = editingLearnId === null
    ? learningSongs[learningSongs.length - 1]
    : learningSongs.find(s => s.id === editingLearnId);

if (savedLearnSong) {

    savedLearnSong.completedDate =
        status === "completed"
            ? document.getElementById("learnCompletedDate").value
            : null;
}

saveLearningSongs();  saveLearningSongs();

        updateRequestCounts();

        learnDialog.close();

        alert("待学歌曲保存成功 ♡");
    });

    // ==============================
// 22. 显示待学歌曲列表
// ==============================

function renderLearningSongs() {

    const container =
        document.getElementById("learnList");

    container.replaceChildren();

    // 更新数量统计

    document.getElementById("learnPending")
        .textContent = learningSongs.filter(
            s => s.status === "pending"
        ).length;

    document.getElementById("learnProgress")
        .textContent = learningSongs.filter(
            s => s.status === "learning"
        ).length;

    document.getElementById("learnCompleted")
        .textContent = learningSongs.filter(
            s => s.status === "completed"
        ).length;

    document.getElementById("learnCount")
        .textContent = learningSongs.filter(
            s => s.status !== "completed"
        ).length;

    if (learningSongs.length === 0) {

        container.appendChild(
            makeElement(
                "div",
                "empty",
                "暂无待学歌曲 ♡"
            )
        );

        return;
    }

    const groups = [
        ["fan", "♡ 粉丝让学"],
        ["self", "☆ 自己想学"]
    ];

    groups.forEach(group => {

       const keyword = document
    .getElementById("learnSearch")
    .value.trim().toLowerCase();

const list = learningSongs.filter(s => {

    const fanName = s.fanId
        ? getFanName(s.fanId)
        : "";

    return s.source === group[0] &&

    (currentLearnSource === "all" ||
     s.source === currentLearnSource) && (

        s.name.toLowerCase().includes(keyword) ||

        s.artist.toLowerCase().includes(keyword) ||

        fanName.toLowerCase().includes(keyword)

    );
});

        if (list.length === 0) return;

        container.appendChild(
            makeElement("h2", "", group[1])
        );

        list.forEach(song => {

            const card = makeElement(
                "div",
                "request-card"
            );

            const header = makeElement(
                "div",
                "request-header"
            );

            const info = makeElement("div");

            info.append(
                makeElement("h3", "", song.name),
                makeElement("p", "", song.artist)
            );

            const statusNames = {
                pending: "待学习",
                learning: "学习中",
                completed: "已学会"
            };

            const status = makeElement(
                "span",
                "status-button",
                statusNames[song.status]
            );

            if (song.status === "completed") {
                status.classList.add("sung");
            }
// 点击切换学习进度

status.style.cursor = "pointer";

status.onclick = () => {

    const nextStatus = {
        pending: "learning",
        learning: "completed",
        completed: "pending"
    };

    song.status = nextStatus[song.status];

// 自动更新学会日期

if (song.status === "completed") {

    song.completedDate =
        song.completedDate || todayDate();

} else {

    song.completedDate = null;
}

    saveLearningSongs();

    renderLearningSongs();
};
            // 添加待学歌曲编辑按钮

const edit = makeElement(
    "button",
    "edit-button",
    "编辑"
);

edit.type = "button";

edit.onclick = () => {
    openLearnDialog(song.id);
};

// 一键标记已学会

const complete = makeElement(
    "button",
    "edit-button",
    "✓ 已学会"
);

complete.type = "button";

complete.disabled = song.status === "completed";

complete.onclick = () => {

    song.status = "completed";

song.completedDate = todayDate();

    saveLearningSongs();

    renderLearningSongs();
};

// 编辑按钮放在右上角

header.append(info, edit);

// 学习状态按钮放在卡片底部

const statusRow = makeElement(
    "div",
    "learn-status-row"
);

status.classList.add("learn-status");

complete.classList.add("learn-complete");

statusRow.append(status, complete);
// 已学会歌曲加入正式歌单

if (song.status === "completed") {

    const transfer = makeElement(
        "button",
        "add-button",
        "＋ 加入歌单"
    );

    transfer.type = "button";

    transfer.onclick = () => {

        const exists = songs.some(s =>
            s.name === song.name &&
            s.artist === song.artist
        );

        if (exists) {
            alert("这首歌曲已经在正式歌单中");
            return;
        }

        openSongDialog(null);

        document.getElementById("songName")
            .value = song.name;

        document.getElementById("songArtist")
            .value = song.artist;
    };

    card.appendChild(transfer);
}

card.appendChild(header);

// 显示推荐粉丝

if (song.source === "fan") {

    card.appendChild(
        makeElement(
            "p",
            "fan-link",
            "♡ " +
            getFanName(song.fanId) +
            " 推荐"
        )
    );
}

// 显示添加日期

card.appendChild(
    makeElement(
        "p",
        "request-date",
        "添加日期：" + song.date
    )
);

// 显示学会日期

if (song.status === "completed") {

    card.appendChild(
        makeElement(
            "p",
            "request-date",
            "学会日期：" +
            (song.completedDate || "未记录")
        )
    );
}

// 显示备注

if (song.note) {

    card.appendChild(
        makeElement(
            "p",
            "request-date",
            "备注：" + song.note
        )
    );
}

            card.appendChild(statusRow);

container.appendChild(card);
        });
    });
}

renderLearningSongs();

// 保存后自动刷新待学列表

document.getElementById("learnForm")
    .addEventListener("submit", () => {
        renderLearningSongs();
    });
    // 待学歌曲实时搜索

document.getElementById("learnSearch")
    .addEventListener("input", renderLearningSongs);
    // ==============================
// 23. 待学歌曲分类切换
// ==============================

document.querySelectorAll("#learnCategories button")
    .forEach(button => {

        button.addEventListener("click", () => {

            currentLearnSource = button.dataset.source;

            document.querySelectorAll("#learnCategories button")
                .forEach(item => {
                    item.classList.remove("selected");
                });

            button.classList.add("selected");

            renderLearningSongs();
        });
    });
    // 学会日期显示控制

function updateLearnCompletedDate() {

    const status = document
        .getElementById("learnStatus").value;

    const dateGroup = document
        .getElementById("learnCompletedDateGroup");

    const dateInput = document
        .getElementById("learnCompletedDate");

    dateGroup.hidden = status !== "completed";

    if (status === "completed" && !dateInput.value) {

        dateInput.value = todayDate();
    }
}

document.getElementById("learnStatus")
    .addEventListener("change", updateLearnCompletedDate);
 
    // ==============================
// 24. 个人头像上传与保存
// ==============================

const profileAvatar =
    document.getElementById("profileAvatar");

const avatarInput =
    document.getElementById("avatarInput");

// 显示头像，同时同步首页头像

function displayAvatar(url) {

    const avatars = [
        document.getElementById("profileAvatar"),
        document.querySelector(".header .avatar")
    ];

    avatars.forEach(avatar => {

        if (!avatar) return;

        avatar.replaceChildren();

        const img = document.createElement("img");

        img.src = url;

        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        img.style.borderRadius = "50%";

        avatar.appendChild(img);
    });
}

// 点击头像选择图片

profileAvatar.onclick = () => {
    avatarInput.click();
};

// 上传并保存头像

avatarInput.addEventListener("change", () => {

    const file = avatarInput.files[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
        alert("请选择小于 2MB 的图片");
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {

        try {
            localStorage.setItem(
                "musicAvatar",
                reader.result
            );

            displayAvatar(reader.result);

        } catch (error) {
            alert("存储空间不足，请选择较小的图片");
        }
    };

    reader.readAsDataURL(file);
});

// 读取之前保存的头像

const savedAvatar =
    localStorage.getItem("musicAvatar");

if (savedAvatar) {
    displayAvatar(savedAvatar);
}

// ==============================
// 25. 编辑个人资料
// ==============================

const profileDialog =
    document.getElementById("profileDialog");

// 打开编辑资料弹窗

document.getElementById("editProfileButton")
    .onclick = () => {

        document.getElementById("editProfileName")
            .value = document
                .getElementById("profileName")
                .textContent.trim();

        document.getElementById("editMusicTitle")
            .value = localStorage.getItem("musicTitle")
                || "寻钰的音乐手记";

        document.getElementById("editProfileBio")
            .value = document
                .getElementById("profileBio")
                .textContent.trim();

        profileDialog.showModal();
    };

// 取消编辑

document.getElementById("cancelProfile")
    .onclick = () => {

        profileDialog.close();
    };

    // ==============================
// 26. 保存个人资料
// ==============================

document.getElementById("profileForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        const name = document
            .getElementById("editProfileName")
            .value.trim();

        const title = document
            .getElementById("editMusicTitle")
            .value.trim();

        const bio = document
            .getElementById("editProfileBio")
            .value.trim();

        if (!name || !title) {
            alert("昵称和歌单名称不能为空");
            return;
        }

        localStorage.setItem("musicProfileName", name);

        localStorage.setItem("musicTitle", title);

        localStorage.setItem("musicProfileBio", bio);

        renderProfile();

        profileDialog.close();

        alert("个人资料保存成功 ♡");
    });

function renderProfile() {

    document.getElementById("profileName")
        .textContent = localStorage
            .getItem("musicProfileName")
            ?? "𝒀·寻钰🍼";

    document.getElementById("profileBio")
        .textContent = localStorage
            .getItem("musicProfileBio")
            ?? "用音乐记录每一份喜欢 ♡";
// 同步个人中心数据统计

document.getElementById("profileSongCount")
    .textContent = songs.length;

document.getElementById("profileRequestCount")
    .textContent = requests.length;

document.getElementById("profileFanCount")
    .textContent = fans.length;
    // 同步歌单名称

    const title = localStorage
        .getItem("musicTitle")
        || "寻钰的音乐手记";

    document.getElementById("homeMusicTitle")
        .textContent = title + " ♡";

    // 同步浏览器标签页名称

    document.title = title;
} {

    document.getElementById("profileName")
        .textContent = localStorage
            .getItem("musicProfileName")
            ?? "𝒀·寻钰🍼";

    document.getElementById("profileBio")
        .textContent = localStorage
            .getItem("musicProfileBio")
            ?? "用音乐记录每一份喜欢 ♡";
}

renderProfile();


// ==============================
// 27. 个性化主题配色
// ==============================

// 十套主题五色循环配色

const themePalettes = {

    bluepink: [
        "#DCEBFA", "#F8DDEB", "#C4D9EF",
        "#E9C6DA", "#E5E0F3"
    ],

    reed: [
        "#A1C1A1", "#8BA995", "#D2C4B2",
        "#DFDAD3", "#EBEBE4"
    ],

    mountain: [
        "#A8BEDF", "#C7D5E8", "#D8C9BA",
        "#EFE4D4", "#F3F1ED"
    ],

    peachwater: [
        "#E6A6AC", "#D48D95", "#A1C2B1",
        "#B7D5C6", "#F5EEEB"
    ],

    mist: [
        "#B6A9C8", "#A09BC3", "#9DBFC3",
        "#D8E6EA", "#F1EFF3"
    ],

    ceramic: [
        "#99B6B4", "#BACFCE", "#D48982",
        "#DFB199", "#F1F3F1"
    ],

    tea: [
        "#CBAF98", "#DBB9A4", "#E1D8C7",
        "#EDE0D0", "#F7F4EF"
    ],

    embroidery: [
        "#EABFC3", "#F2CB8E", "#EAC077",
        "#F5D5D9", "#F8F3EF"
    ],

    apricot: [
        "#E8C49A", "#9EB995", "#C8D3C0",
        "#F1EEE9", "#FAF6EF"
    ],

    snow: [
        "#C4C0C1", "#BA9B92", "#987F74",
        "#F0ECEB", "#F5F3F1"
    ]
};

// 各主题深色文字

const themeTextColors = {

    bluepink: "#344D68",
    reed: "#354D3B",
    mountain: "#344962",
    peachwater: "#43584C",
    mist: "#49445C",
    ceramic: "#3E5351",
    tea: "#594638",
    embroidery: "#654B40",
    apricot: "#46563D",
    snow: "#413835"
};

// 应用主题

function applyMusicTheme(themeName) {

    if (!themePalettes[themeName]) {
        themeName = "bluepink";
    }

    const palette = themePalettes[themeName];

    const textColor = themeTextColors[themeName];

    const root = document.documentElement;

    // 设置五种循环颜色

    palette.forEach((color, index) => {

        root.style.setProperty(
            "--palette-" + (index + 1),
            color
        );
    });

    // 兼容原来的颜色变量

    root.style.setProperty("--blue", palette[0]);

    root.style.setProperty("--pink", palette[1]);

    root.style.setProperty("--text-main", textColor);

    root.style.setProperty("--text-secondary", textColor);

    root.style.setProperty("--accent-blue", textColor);

    root.style.setProperty("--accent-pink", textColor);

    // 网页背景

    document.body.style.background =
        `linear-gradient(
            135deg,
            #FFFFFF,
            ${palette[4]}
        )`;

    // 更新选中的主题按钮

    document.querySelectorAll("#themeOptions button")
        .forEach(button => {

            button.classList.toggle(
                "selected",
                button.dataset.theme === themeName
            );
        });

    // 保存当前主题

    localStorage.setItem("musicTheme", themeName);
}

// 点击主题按钮

document.querySelectorAll("#themeOptions button")
    .forEach(button => {

        button.onclick = () => {
            applyMusicTheme(button.dataset.theme);
        };
    });

// 恢复上次选择的主题

applyMusicTheme(
    localStorage.getItem("musicTheme") || "bluepink"
);

// ==============================
// 28. 热门歌曲排行榜
// ==============================

// 打开排行榜

document.getElementById("rankingButton")
    .onclick = () => {

        showPage("ranking");

        navButtons[0].classList.add("active");

        renderRanking();
    };

// 返回歌单首页

document.getElementById("rankingBackButton")
    .onclick = () => {

        showPage("home");
    };

    // 计算热门歌曲排名

let currentRankingPeriod = "all";

function getSongRanking() {

    const ranking = new Map();

    // 根据时间范围筛选点歌记录

const today = todayDate();

const currentMonth = today.slice(0, 7);

const currentYear = today.slice(0, 4);

const filteredRequests = requests.filter(record => {

    if (currentRankingPeriod === "month") {

        return record.date.startsWith(currentMonth)
            && record.date <= today;
    }

    if (currentRankingPeriod === "year") {

        return record.date.startsWith(currentYear)
            && record.date <= today;
    }

    return true;
});

filteredRequests.forEach(record => {
        const song = getRequestSong(record);

        if (!ranking.has(record.songId)) {

            ranking.set(record.songId, {
                id: record.songId,
                name: song.name,
                artist: song.artist,
                total: 0,
                sung: 0,
                pending: 0
            });
        }

        const item = ranking.get(record.songId);

        item.total++;

        if (record.status === "sung") {
            item.sung++;
        } else {
            item.pending++;
        }
    });

    return [...ranking.values()].sort(
        (a, b) => b.total - a.total
    );
}

// 显示热门歌曲排行榜

function renderRanking() {

    const container =
        document.getElementById("rankingList");

    container.replaceChildren();

    const ranking = getSongRanking();

    if (ranking.length === 0) {

        container.appendChild(
            makeElement("div", "empty", "暂无点歌记录 ♡")
        );

        return;
    }

    ranking.forEach((song, index) => {

        const card = makeElement(
            "div", "ranking-card"
        );

        const header = makeElement(
            "div", "ranking-header"
        );

        const rank = makeElement(
            "div",
            "ranking-number rank-" + (index + 1),
            String(index + 1).padStart(2, "0")
        );

        const info = makeElement(
            "div", "ranking-info"
        );

        info.append(
            makeElement("h3", "", song.name),
            makeElement("p", "", song.artist)
        );

        const count = makeElement(
            "div", "ranking-count"
        );

        count.append(
            makeElement("strong", "", song.total + " 次"),
            makeElement("p", "", "累计点歌")
        );

        header.append(rank, info, count);

        const bar = makeElement(
            "div", "ranking-bar"
        );

        const fill = makeElement(
            "div", "ranking-fill"
        );

        fill.style.width =
            (song.total / ranking[0].total * 100) + "%";

        bar.appendChild(fill);

        const footer = makeElement(
            "div", "ranking-footer"
        );

        footer.append(
            makeElement("span", "ranking-sung",
                "已演唱 " + song.sung + " 次"),

            makeElement("span", "ranking-pending",
                "待演唱 " + song.pending + " 次")
        );

        card.append(header, bar, footer);

        container.appendChild(card);
    });
}
// 主题按钮五色预览

document.querySelectorAll("#themeOptions button")
    .forEach(button => {

        const palette =
            themePalettes[button.dataset.theme];

        if (!palette) return;

        const name = button.textContent.trim();

        button.replaceChildren();

        const preview = makeElement(
            "div", "theme-preview"
        );

        palette.forEach(color => {

            const block = makeElement(
                "span", "theme-color"
            );

            block.style.background = color;

            preview.appendChild(block);
        });

        const label = makeElement(
            "span", "theme-name", name
        );

        button.append(preview, label);
    });

    // 排行榜时间筛选切换

document.querySelectorAll("#rankingCategories button")
    .forEach(button => {

        button.addEventListener("click", () => {

            currentRankingPeriod = button.dataset.period;

            document.querySelectorAll("#rankingCategories button")
                .forEach(item => {
                    item.classList.remove("selected");
                });

            button.classList.add("selected");

            renderRanking();
        });
    });

    // ==============================
// 29. 许久未唱功能
// ==============================

// 进入许久未唱页面

document.getElementById("forgottenButton")
    .onclick = () => {

        showPage("forgotten");

        navButtons[0].classList.add("active");
    };

// 返回歌单

document.getElementById("forgottenBackButton")
    .onclick = () => {

        showPage("home");
    };

    // 获取歌曲最近一次演唱日期

function getLastSungDate(song) {

    const dates = requests
        .filter(record =>
            record.songId === song.id &&
            record.status === "sung" &&
            record.sungDate
        )
        .map(record => record.sungDate);

    if (song.lastSung) {
        dates.push(song.lastSung);
    }

    if (dates.length === 0) {
        return null;
    }

    return dates.sort().reverse()[0];
}

// 计算距离上次演唱的天数

function getDaysSinceSung(song) {

    const lastDate = getLastSungDate(song);

    if (!lastDate) {
        return null;
    }

    const today = Date.parse(todayDate());

    const previous = Date.parse(lastDate);

    return Math.max(
        0,
        Math.floor(
            (today - previous) / (1000 * 60 * 60 * 24)
        )
    );
}

// 当前未演唱筛选条件

let currentForgottenDays = "30";

// 获取符合条件的歌曲

function getForgottenSongs() {

    const results = songs.map(song => {

        return {
            ...song,
            lastSungDate: getLastSungDate(song),
            daysSinceSung: getDaysSinceSung(song)
        };
    });

    // 从未演唱的歌曲

    if (currentForgottenDays === "never") {

        return results.filter(song =>
            song.daysSinceSung === null
        );
    }

    // 按未演唱天数筛选

    const minimumDays = Number(currentForgottenDays);

    return results
        .filter(song =>
            song.daysSinceSung !== null &&
            song.daysSinceSung >= minimumDays
        )
        .sort((a, b) =>
            b.daysSinceSung - a.daysSinceSung
        );
}

// 渲染许久未唱歌曲列表

function renderForgottenSongs() {

    const container =
        document.getElementById("forgottenList");

    container.replaceChildren();

    const results = getForgottenSongs();

    if (results.length === 0) {

        container.appendChild(
            makeElement(
                "div",
                "empty",
                "暂无符合条件的歌曲 ♡"
            )
        );

        return;
    }

    // 显示歌曲数量

    container.appendChild(
        makeElement(
            "p",
            "forgotten-count",
            "共 " + results.length + " 首歌曲"
        )
    );

    results.forEach(song => {

        const card = makeElement(
            "div", "forgotten-card"
        );

        const header = makeElement(
            "div", "forgotten-header"
        );

        const icon = makeElement(
            "div", "forgotten-icon", "♫"
        );

        const info = makeElement(
            "div", "forgotten-info"
        );

        info.append(
            makeElement("h3", "", song.name),
            makeElement("p", "", song.artist)
        );

        const days = makeElement(
            "div",
            "forgotten-days",
            song.daysSinceSung === null
                ? "从未演唱"
                : song.daysSinceSung + " 天"
        );

        header.append(icon, info, days);

        const footer = makeElement(
            "div", "forgotten-footer"
        );

        const date = makeElement(
            "span",
            "forgotten-date",
            song.lastSungDate
                ? "上次演唱：" + song.lastSungDate
                : "暂无演唱记录"
        );

        const sungButton = makeElement(
            "button",
            "forgotten-sung-button",
            "记录演唱"
        );

        sungButton.type = "button";
        sungButton.onclick = () => {

    recordSongSinging(song.id);

};

        footer.append(date, sungButton);

        card.append(header, footer);

        container.appendChild(card);
    });
}

// 独立演唱记录

let singingRecords = JSON.parse(
    localStorage.getItem("musicSingingRecords") || "[]"
);

// 保存演唱记录

function saveSingingRecords() {

    localStorage.setItem(
        "musicSingingRecords",
        JSON.stringify(singingRecords)
    );
}

// 手动记录歌曲演唱

function recordSongSinging(songId) {

    const song = songs.find(
        item => item.id === songId
    );

    if (!song) return;

    const date = prompt(
        "请输入《" + song.name + "》的演唱日期：",
        todayDate()
    );

    if (date === null) return;

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        isNaN(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date ||
        date > todayDate()
    ) {
        alert("请输入有效的演唱日期，不能晚于今天。");
        return;
    }

    // 保存每一次演唱

    singingRecords.push({

        id: Date.now(),

        songId: song.id,

        songName: song.name,

        artist: song.artist,

        date: date
    });

    saveSingingRecords();

    // 更新最近一次演唱日期

    if (!song.lastSung || date > song.lastSung) {
        song.lastSung = date;
    }

    saveSongs();

    renderForgottenSongs();

    alert("演唱记录已保存 ♡");
}

// 许久未唱时间筛选按钮

document.querySelectorAll("#forgottenCategories button")
    .forEach(button => {

        button.addEventListener("click", () => {

            currentForgottenDays = button.dataset.days;

            document.querySelectorAll("#forgottenCategories button")
                .forEach(item => {
                    item.classList.remove("selected");
                });

            button.classList.add("selected");

            renderForgottenSongs();
        });
    });

// 进入许久未唱页面时自动加载歌曲

document.getElementById("forgottenButton")
    .onclick = () => {

        showPage("forgotten");

        navButtons[0].classList.add("active");

        renderForgottenSongs();
    };

    // ==============================
// 30. 演唱统计功能
// ==============================

// 进入演唱统计页面

document.getElementById("statisticsButton")
    .onclick = () => {

        showPage("statistics");

        navButtons[0].classList.add("active");
    };

// 返回歌单

document.getElementById("statisticsBackButton")
    .onclick = () => {

        showPage("home");
    };

    // 合并所有实际演唱记录

function getAllSingingRecords() {

    // 粉丝点歌演唱记录

    const requestSinging = requests
        .filter(record =>
            record.status === "sung" &&
            record.sungDate
        )
        .map(record => {

            const song = getRequestSong(record);

            return {

                id: "request-" + record.id,

                songId: record.songId,

                songName: song.name,

                artist: song.artist,

                date: record.sungDate,

                source: "request",

                fanName: getFanName(record.fanId)
            };
        });

    // 自主演唱记录

    const manualSinging = singingRecords
        .map(record => {

            return {

                ...record,

                id: "manual-" + record.id,

                source: "manual",

                fanName: ""
            };
        });

    // 合并并按照日期从新到旧排序

    return [
        ...requestSinging,
        ...manualSinging
    ].sort((a, b) =>
        b.date.localeCompare(a.date)
    );
}

// 当前演唱统计时间范围

let currentStatisticsPeriod = "month";

// 根据时间范围筛选演唱记录

function getFilteredSingingRecords() {

    const records = getAllSingingRecords();

    const today = todayDate();

    const currentMonth = today.slice(0, 7);

    const currentYear = today.slice(0, 4);

    return records.filter(record => {

        if (currentStatisticsPeriod === "month") {

            return record.date.startsWith(currentMonth)
                && record.date <= today;
        }

        if (currentStatisticsPeriod === "year") {

            return record.date.startsWith(currentYear)
                && record.date <= today;
        }

        return true;
    });
}
// 更新演唱统计数字

function updateSingingSummary() {

    const records = getFilteredSingingRecords();

    // 1. 总演唱次数

    const total = records.length;

    // 2. 不重复的演唱曲目数量

    const songCount = new Set(
        records.map(record => record.songId)
    ).size;

    // 3. 实际演唱天数

    const days = new Set(
        records.map(record => record.date)
    ).size;

    // 4. 日均演唱次数

    const average = days > 0
        ? (total / days).toFixed(2)
        : "0.00";

    // 更新页面数字

    document.getElementById("singingTotal")
        .textContent = total;

    document.getElementById("singingSongCount")
        .textContent = songCount;

    document.getElementById("singingDays")
        .textContent = days;

    document.getElementById("singingAverage")
        .textContent = average;
}

// 生成演唱趋势数据

function getSingingTrend() {

    const records = getFilteredSingingRecords();

    const trend = new Map();

    const today = todayDate();

    // 本月：按每天统计

    if (currentStatisticsPeriod === "month") {

        const month = today.slice(0, 7);

        const currentDay = Number(today.slice(8, 10));

        for (let day = 1; day <= currentDay; day++) {

            const key = month + "-" +
                String(day).padStart(2, "0");

            trend.set(key, 0);
        }
    }

    // 本年：按每月统计

    if (currentStatisticsPeriod === "year") {

        const year = today.slice(0, 4);

        for (let month = 1; month <= 12; month++) {

            const key = year + "-" +
                String(month).padStart(2, "0");

            trend.set(key, 0);
        }
    }

    // 累计演唱次数

    records.forEach(record => {

        let key = record.date;

        if (currentStatisticsPeriod === "year") {

            key = record.date.slice(0, 7);
        }

        if (currentStatisticsPeriod === "all") {

            key = record.date.slice(0, 4);
        }

        trend.set(
            key,
            (trend.get(key) || 0) + 1
        );
    });

    // 按时间顺序返回数据

    return Array.from(trend.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([date, count]) => ({
            date: date,
            count: count
        }));
}

// 渲染演唱趋势图

function renderSingingTrend() {

    const container =
        document.getElementById("singingTrend");

    container.replaceChildren();

    const data = getSingingTrend();

    if (data.length === 0) {

        container.appendChild(
            makeElement(
                "div",
                "empty",
                "暂无演唱记录 ♡"
            )
        );

        return;
    }

    // 获取最大演唱次数

    const maxCount = Math.max(
        1,
        ...data.map(item => item.count)
    );

    const chart = makeElement(
        "div", "singing-chart"
    );

    data.forEach((item, index) => {

        const column = makeElement(
            "div", "singing-chart-column"
        );

        const value = makeElement(
            "span",
            "singing-chart-value",
            String(item.count)
        );

        const track = makeElement(
            "div", "singing-chart-track"
        );

        const bar = makeElement(
            "div", "singing-chart-bar"
        );

        // 计算柱状图高度

        bar.style.height =
            (item.count / maxCount * 100) + "%";

        // 五色循环

        bar.style.background =
            "var(--palette-" +
            (index % 5 + 1) + ")";

        // 设置日期标签

        let labelText = item.date;

        if (currentStatisticsPeriod === "month") {

            labelText =
                Number(item.date.slice(8, 10)) + "日";
        }

        if (currentStatisticsPeriod === "year") {

            labelText =
                Number(item.date.slice(5, 7)) + "月";
        }

        if (currentStatisticsPeriod === "all") {

            labelText = item.date + "年";
        }

        const label = makeElement(
            "span",
            "singing-chart-label",
            labelText
        );

        column.title =
            item.date + "：演唱 " + item.count + " 次";

        track.appendChild(bar);

        column.append(value, track, label);

        chart.appendChild(column);
    });

    container.appendChild(chart);
}

// 计算实际演唱频率排行榜

function getSingingRanking() {

    const records = getFilteredSingingRecords();

    const ranking = new Map();

    records.forEach(record => {

        if (!ranking.has(record.songId)) {

            ranking.set(record.songId, {

                id: record.songId,

                name: record.songName,

                artist: record.artist,

                total: 0,

                requestCount: 0,

                manualCount: 0
            });
        }

        const item = ranking.get(record.songId);

        item.total++;

        // 区分演唱来源

        if (record.source === "request") {

            item.requestCount++;

        } else {

            item.manualCount++;
        }
    });

    // 按实际演唱次数从高到低排序

    return Array.from(ranking.values())
        .sort((a, b) => b.total - a.total);
}

// 渲染实际演唱频率排行榜

function renderSingingRanking() {

    const container =
        document.getElementById("singingRanking");

    container.replaceChildren();

    const ranking = getSingingRanking();

    if (ranking.length === 0) {

        container.appendChild(
            makeElement(
                "div",
                "empty",
                "暂无演唱记录 ♡"
            )
        );

        return;
    }

    ranking.forEach((song, index) => {

        const card = makeElement(
            "div", "ranking-card"
        );

        const header = makeElement(
            "div", "ranking-header"
        );

        // 排名数字

        const rank = makeElement(
            "div",
            "ranking-number rank-" + (index + 1),
            String(index + 1).padStart(2, "0")
        );

        // 歌曲信息

        const info = makeElement(
            "div", "ranking-info"
        );

        info.append(
            makeElement("h3", "", song.name),
            makeElement("p", "", song.artist)
        );

        // 实际演唱次数

        const count = makeElement(
            "div", "ranking-count"
        );

        count.append(
            makeElement("strong", "", song.total + " 次"),
            makeElement("p", "", "实际演唱")
        );

        header.append(rank, info, count);

        // 演唱频率进度条

        const bar = makeElement(
            "div", "ranking-bar"
        );

        const fill = makeElement(
            "div", "ranking-fill"
        );

        fill.style.width =
            (song.total / ranking[0].total * 100) + "%";

        fill.style.background =
            "var(--palette-" + (index % 5 + 1) + ")";

        bar.appendChild(fill);

        // 演唱来源

        const footer = makeElement(
            "div", "ranking-footer"
        );

        footer.append(
            makeElement(
                "span",
                "ranking-sung",
                "粉丝点歌 " + song.requestCount + " 次"
            ),

            makeElement(
                "span",
                "ranking-pending",
                "自主演唱 " + song.manualCount + " 次"
            )
        );

        card.append(header, bar, footer);

        container.appendChild(card);
    });
}

// 渲染演唱历史记录

function renderSingingHistory() {

    const container =
        document.getElementById("singingHistory");

    container.replaceChildren();

    const records = getFilteredSingingRecords();

    if (records.length === 0) {

        container.appendChild(
            makeElement(
                "div",
                "empty",
                "暂无演唱历史 ♡"
            )
        );

        return;
    }

    let previousDate = "";

    records.forEach((record, index) => {

        // 按演唱日期分组

        if (record.date !== previousDate) {

            const dateTitle = makeElement(
                "div",
                "singing-history-date",
                record.date
            );

            container.appendChild(dateTitle);

            previousDate = record.date;
        }

        // 演唱记录卡片

        const card = makeElement(
            "div", "singing-history-card"
        );

        const icon = makeElement(
            "div", "singing-history-icon", "♫"
        );

        icon.style.background =
            "var(--palette-" + (index % 5 + 1) + ")";

        // 歌曲与歌手

        const info = makeElement(
            "div", "singing-history-info"
        );

        info.append(
            makeElement("h3", "", record.songName),
            makeElement("p", "", record.artist)
        );

        // 演唱来源

        const source = makeElement(
            "div",
            "singing-history-source",
            record.source === "request"
                ? "粉丝点歌"
                : "自主演唱"
        );

        // 显示点歌粉丝昵称

        if (record.source === "request") {

            info.appendChild(
                makeElement(
                    "p",
                    "singing-history-fan",
                    "点歌粉丝：" + record.fanName
                )
            );
        }

        card.append(icon, info, source);

        container.appendChild(card);
    });
}

// 统一更新演唱统计页面

function renderStatistics() {

    updateSingingSummary();

    renderSingingTrend();

    renderSingingRanking();

    renderSingingHistory();
}

// 演唱统计时间筛选

document.querySelectorAll("#statisticsCategories button")
    .forEach(button => {

        button.addEventListener("click", () => {

            currentStatisticsPeriod =
                button.dataset.period;

            document.querySelectorAll(
                "#statisticsCategories button"
            ).forEach(item => {

                item.classList.remove("selected");
            });

            button.classList.add("selected");

            renderStatistics();
        });
    });

// 进入演唱统计页面时自动加载

document.getElementById("statisticsButton")
    .onclick = () => {

        showPage("statistics");

        navButtons[0].classList.add("active");

        renderStatistics();
    };

    // ==============================
// 31. 完成数据初始化后刷新首页
// ==============================

renderSongs();

// ==============================
// 32. 数据备份与恢复
// ==============================

// 需要备份的数据

const backupKeys = [

    "musicSongs",

    "musicRequests",

    "musicFans",

    "musicLearning",

    "musicSingingRecords",

    "musicAvatar",

    "musicProfileName",

    "musicTitle",

    "musicProfileBio",

    "musicTheme"
];

// 导出数据备份

function exportMusicData() {

    const backup = {

        app: "music-room",

        version: 1,

        exportedAt: new Date().toISOString(),

        data: {}
    };

    // 读取所有音乐手记数据

    backupKeys.forEach(key => {

        backup.data[key] =
            localStorage.getItem(key);
    });

    // 生成 JSON 文件

    const blob = new Blob(

        [JSON.stringify(backup, null, 4)],

        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "音乐手记备份_" +
        todayDate() +
        ".json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

    // 保存最近备份时间

    localStorage.setItem(
        "musicLastBackup",
        new Date().toISOString()
    );

    alert("备份文件已生成，请确认文件已保存 ♡");
}

// 绑定导出按钮

document.getElementById("exportDataButton")
    .onclick = exportMusicData;

    // 导入备份文件

document.getElementById("importDataButton")
    .onclick = () => {

        document.getElementById("backupFileInput")
            .click();
    };

// 读取并恢复备份数据

document.getElementById("backupFileInput")
    .addEventListener("change", async event => {

        const file = event.target.files[0];

        if (!file) return;

        const previousData = {};

        try {

            const text = await file.text();

            const backup = JSON.parse(text);

            // 验证备份文件格式

            if (
                !backup ||
                backup.app !== "music-room" ||
                backup.version !== 1 ||
                !backup.data ||
                typeof backup.data !== "object"
            ) {

                throw new Error("不是有效的音乐手记备份文件");
            }

            // 验证数据完整性

            backupKeys.forEach(key => {

                if (
                    !Object.prototype.hasOwnProperty.call(
                        backup.data, key
                    )
                ) {
                    throw new Error("备份文件缺少必要数据");
                }

                const value = backup.data[key];

                if (
                    value !== null &&
                    typeof value !== "string"
                ) {
                    throw new Error("备份数据格式错误");
                }
            });

            // 验证列表数据

            const arrayKeys = [

                "musicSongs",
                "musicRequests",
                "musicFans",
                "musicLearning",
                "musicSingingRecords"
            ];

            arrayKeys.forEach(key => {

                const value = backup.data[key];

                if (
                    value !== null &&
                    !Array.isArray(JSON.parse(value))
                ) {
                    throw new Error("歌曲或历史记录格式错误");
                }
            });

            // 导入前确认

            const confirmed = confirm(

                "确定恢复这份备份吗？\n\n" +

                "导入后将覆盖当前音乐手记的数据。\n\n" +

                "建议先导出当前数据作为备份。"
            );

            if (!confirmed) return;

            // 保存当前数据快照

            backupKeys.forEach(key => {

                previousData[key] =
                    localStorage.getItem(key);
            });

            // 恢复备份数据

            try {

                backupKeys.forEach(key => {

                    const value = backup.data[key];

                    if (value === null) {

                        localStorage.removeItem(key);

                    } else {

                        localStorage.setItem(key, value);
                    }
                });

            } catch (error) {

                // 恢复失败时尝试还原原始数据

                backupKeys.forEach(key => {

                    if (previousData[key] === null) {

                        localStorage.removeItem(key);

                    } else {

                        localStorage.setItem(
                            key, previousData[key]
                        );
                    }
                });

                throw error;
            }

            alert("备份数据已恢复 ♡");

            location.reload();

        } catch (error) {

            alert(
                "导入失败：" + error.message
            );

        } finally {

            event.target.value = "";
        }
    });

    // 更新最近备份时间

function updateBackupTime() {

    const lastBackup =
        localStorage.getItem("musicLastBackup");

    document.getElementById("lastBackupTime")
        .textContent = lastBackup

        ? "最近备份：" +
            new Date(lastBackup).toLocaleString("zh-CN")

        : "最近备份：尚未备份";
}

// 计算音乐手记数据大小

function getMusicStorageSize() {

    let totalBytes = 0;

    backupKeys.forEach(key => {

        const value = localStorage.getItem(key);

        if (value !== null) {

            totalBytes += new Blob(
                [key, value]
            ).size;
        }
    });

    return (totalBytes / 1024).toFixed(2);
}

// 查看本地数据状态

document.getElementById("dataStatusButton")
    .onclick = () => {

        const lastBackup =
            localStorage.getItem("musicLastBackup");

        const backupTime = lastBackup

            ? new Date(lastBackup)
                .toLocaleString("zh-CN")

            : "尚未备份";

        alert(

            "♡ 音乐手记 · 本地数据状态\n\n" +

            "歌曲数量：" + songs.length + " 首\n" +

            "收藏歌曲：" +
            songs.filter(song => song.favorite).length +
            " 首\n" +

            "粉丝数量：" + fans.length + " 位\n" +

            "点歌记录：" + requests.length + " 条\n" +

            "待学歌曲：" + learningSongs.length + " 首\n" +

            "演唱记录：" +
            getAllSingingRecords().length + " 条\n\n" +

            "数据大小：" +
            getMusicStorageSize() + " KB\n\n" +

            "最近备份：" + backupTime
        );
    };

// 导出后同步更新备份时间

document.getElementById("exportDataButton")
    .onclick = () => {

        exportMusicData();

        updateBackupTime();
    };

// 页面加载时显示最近备份时间

updateBackupTime();

// ==============================
// 33. 电脑端导航栏个性化同步
// ==============================

function updateDesktopBrand() {

    const logo =
        document.querySelector(".desktop-logo");

    const title =
        document.querySelector(".desktop-brand h2");

    const avatar =
        localStorage.getItem("musicAvatar");

    const musicTitle =
        localStorage.getItem("musicTitle")
        || "寻钰的音乐手记";

    // 更新音乐手记名称

    title.textContent = musicTitle;

    // 更新个人头像

    logo.replaceChildren();

    if (avatar) {

        const img = document.createElement("img");

        img.src = avatar;

        img.style.width = "100%";

        img.style.height = "100%";

        img.style.objectFit = "cover";

        img.style.borderRadius = "50%";

        logo.appendChild(img);

    } else {

        logo.textContent = "♫";
    }
}

// 监听个人信息及头像变化

const desktopProfileObserver = new MutationObserver(() => {

    updateDesktopBrand();
});

desktopProfileObserver.observe(
    document.getElementById("profileAvatar"),
    {
        childList: true,
        subtree: true,
        attributes: true
    }
);

desktopProfileObserver.observe(
    document.getElementById("homeMusicTitle"),
    {
        childList: true,
        characterData: true,
        subtree: true
    }
);

// 初始化电脑端导航栏

updateDesktopBrand();