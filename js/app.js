console.log("★★★★★ GrandCare 1.0 ★★★★★");

// =====================================
// 전역 변수
// =====================================

let grandparent = null;
let grandchild = null;
let currentActivity = null;

// =====================================
// 페이지 시작
// =====================================

window.onload = async function () {

    // 오늘 날짜
    document.getElementById("todayDate").textContent =
        new Date().toLocaleDateString("ko-KR");

    // 현재 시간 시작
    updateClock();
    setInterval(updateClock, 1000);

    // 조부모 조회
    await loadGrandparent();

    // 진행중 돌봄 조회
    await checkRunningActivity();

    // GPS 표시
    await showLocation();

};
await loadTodayHistory();

// =====================================
// 시계
// =====================================

function updateClock() {

    document.getElementById("currentTime").textContent =
        new Date().toLocaleTimeString("ko-KR");

}

// =====================================
// 개월수 계산
// =====================================

function getMonthAge(birth) {

    const birthDate = new Date(birth);

    const today = new Date();

    let months =
        (today.getFullYear() - birthDate.getFullYear()) * 12 +
        (today.getMonth() - birthDate.getMonth());

    if (today.getDate() < birthDate.getDate()) {

        months--;

    }

    return months;

}

// =====================================
// 조부모 조회
// =====================================

async function loadGrandparent() {

    const params = new URLSearchParams(location.search);

    const qr = params.get("qr");

    if (!qr) {

        alert("QR 코드가 없습니다.");

        return;

    }

    // 조부모

    const { data, error } = await supabaseClient

        .from("grandparents")

        .select("*")

        .eq("qr_code", qr)

        .single();

    if (error) {

        console.error(error);

        alert("조부모 조회 실패");

        return;

    }

    grandparent = data;

    // 화면 표시

    document.getElementById("grandparent-name").textContent =
        grandparent.name;

    document.getElementById("qr-code").textContent =
        "QR : " + grandparent.qr_code;

    // 손주 조회

    const {

        data: child,

        error: childError

    } = await supabaseClient

        .from("grandchildren")

        .select("*")

        .eq("grandparent_id", grandparent.id)

        .single();

    if (childError) {

        console.error(childError);

        alert("손주 조회 실패");

        return;

    }

    grandchild = child;

    document.getElementById("grandchild-name").textContent =
        child.child_name +
        " (" +
        getMonthAge(child.birth) +
        "개월)";

}

// =====================================
// 진행중 활동 확인
// =====================================

async function checkRunningActivity() {

    if (!grandparent) return;

    const { data } = await supabaseClient

        .from("activities")

        .select("*")

        .eq("grandparent_id", grandparent.id)

        .eq("status", "RUNNING")

        .maybeSingle();

    if (data) {

        currentActivity = data;

        changeButtonToEnd();

    }

}

// =====================================
// 버튼 이벤트
// =====================================

document
    .getElementById("startBtn")
    .addEventListener("click", async function () {
        if (currentActivity == null) {
            await startActivity();
        } else {
            await endActivity();
        }
    });

    // =====================================
    // 돌봄 시작
// =====================================

async function startActivity() {

    let location;

    try {

        location = await getCurrentLocation();

    } catch (err) {

        alert("GPS를 사용할 수 없습니다.");
        return;

    }

    // 사진
    const file = document.getElementById("photoInput").files[0];

    if (!file) {

        alert("활동사진을 먼저 촬영해주세요.");
        return;

    }

   const photoUrl = await uploadPhoto(file);

if (!photoUrl) {

    alert("사진 업로드에 실패했습니다.");

    return;

}

    const { data, error } = await supabaseClient

        .from("activities")

        .insert({

            grandparent_id: grandparent.id,

            grandchild_id: grandchild.id,

            start_time: new Date().toISOString(),

            start_latitude: location.latitude,

            start_longitude: location.longitude,

            photo_url: photoUrl,

            status: "RUNNING"

        })

        .select()

        .single();

    if (error) {

        console.error(error);

        alert("시작 실패");

        return;

    }

    currentActivity = data;

changeButtonToEnd();

await loadTodayHistory();
await loadTodayHours();
await loadMonthHours();

alert("돌봄이 시작되었습니다.");

}

// =====================================
// 돌봄 종료
// =====================================

async function endActivity() {

    let location;

    try {

        location = await getCurrentLocation();

    }
    catch (err) {

        alert("GPS를 사용할 수 없습니다.");

        return;

    }

    const { error } = await supabaseClient

        .from("activities")

        .update({

            end_time: new Date().toISOString(),

            end_latitude: location.latitude,

            end_longitude: location.longitude,

            status: "FINISHED"

        })

        .eq("id", currentActivity.id);

    if (error) {

        console.error(error);

        alert("종료 실패");

        return;

    }

    currentActivity = null;

    changeButtonToStart();

   
await loadTodayHistory();
await loadTodayHours();
await loadMonthHours();
 alert("돌봄이 종료되었습니다.");
}

// =====================================
// 버튼 모양 변경
// =====================================

function changeButtonToEnd() {

    const btn = document.getElementById("startBtn");

    btn.innerHTML = "🔴 돌봄 종료하기";

    btn.style.background = "#ef4444";

}

function changeButtonToStart() {

    const btn = document.getElementById("startBtn");

    btn.innerHTML = "🟢 돌봄 시작하기";

    btn.style.background = "#22c55e";

}

// =====================================
// GPS 표시
// =====================================

async function showLocation() {

    try {

        const location = await getCurrentLocation();

        document.getElementById("location").innerHTML =
            "위도 : " + location.latitude.toFixed(6) +
            "<br>경도 : " + location.longitude.toFixed(6);

    }
    catch (err) {

        document.getElementById("location").textContent =
            "위치를 확인할 수 없습니다.";

    }

}

// =====================================
// 사진 미리보기
// =====================================

const photoInput = document.getElementById("photoInput");

if (photoInput) {

    photoInput.addEventListener("change", function (e) {

        if (!e.target.files.length) return;

        const file = e.target.files[0];

        const reader = new FileReader();

        reader.onload = function (event) {

            const img = document.getElementById("photoPreview");

            img.src = event.target.result;

            img.style.display = "block";

        };

        reader.readAsDataURL(file);

    });

}

// =====================================
// 오늘 활동 조회
// =====================================

async function loadTodayHistory() {

    if (!grandparent) return;

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabaseClient

        .from("activities")

        .select("*")

        .eq("grandparent_id", grandparent.id)

        .gte("start_time", today.toISOString())

        .order("start_time");

    if (error) {

        console.error(error);

        return;

    }

    const box = document.getElementById("todayHistory");

    if (!data || data.length == 0) {

        box.innerHTML = "오늘 활동 내역이 없습니다.";

        return;

    }

    let html = "";

    let totalMinutes = 0;

    data.forEach(function (item) {

        const start = new Date(item.start_time);

        const end = item.end_time
            ? new Date(item.end_time)
            : new Date();

        const diff =
            Math.floor((end - start) / 1000 / 60);

        totalMinutes += diff;

        html +=

            "<div style='padding:10px 0;border-bottom:1px solid #eee'>" +

            start.toLocaleTimeString("ko-KR", {
                hour: "2-digit",
                minute: "2-digit"
            })

            +

            " ~ "

            +

            (item.end_time
                ? end.toLocaleTimeString("ko-KR", {
                    hour: "2-digit",
                    minute: "2-digit"
                })
                : "진행중")

            +

            " (" + diff + "분)"

            +

            "</div>";

    });

    box.innerHTML = html;

    document.getElementById("todayHours").textContent =
        (totalMinutes / 60).toFixed(1) + "시간";

}

// =====================================
// 이번달 인정시간
// =====================================

async function loadMonthHours() {

    if (!grandparent) return;

    const firstDay = new Date();

    firstDay.setDate(1);

    firstDay.setHours(0, 0, 0, 0);

    const { data } = await supabaseClient

        .from("activities")

        .select("*")

        .eq("grandparent_id", grandparent.id)

        .gte("start_time", firstDay.toISOString());

    if (!data) return;

    let totalMinutes = 0;

    data.forEach(function (item) {

        if (!item.end_time) return;

        const start = new Date(item.start_time);

        const end = new Date(item.end_time);

        totalMinutes +=
            Math.floor((end - start) / 1000 / 60);

    });

    document.getElementById("monthHours").textContent =
        (totalMinutes / 60).toFixed(1) + "시간";

}

// =====================================
// 화면 새로고침
// =====================================

async function refreshScreen() {

    await checkRunningActivity();

    await loadTodayHistory();

    await loadMonthHours();

}

// =====================================
// 시작/종료 후 자동 새로고침
// =====================================

setInterval(async function () {

    if (grandparent) {

        await refreshScreen();

    }

}, 30000);


// =====================================
// 사진 업로드
// =====================================

async function uploadPhoto(file){

    const fileName =
        Date.now() + "_" + file.name;

    const { error } = await supabaseClient
        .storage
        .from("photos")
        .upload(fileName, file);

    if(error){

        console.error(error);

        alert("사진 업로드 실패");

        return null;

    }

    const { data } =
        supabaseClient
        .storage
        .from("photos")
        .getPublicUrl(fileName);

    return data.publicUrl;

}

// =====================================
// 사진 업로드
// =====================================

async function uploadPhoto(file) {

    const ext = file.name.split(".").pop();

    const fileName =
        Date.now() + "." + ext;

    const { error } = await supabaseClient
        .storage
        .from("photos")
        .upload(fileName, file);

    if (error) {
        console.error(error);
        return null;
    }

    const { data } = supabaseClient
        .storage
        .from("photos")
        .getPublicUrl(fileName);

    return data.publicUrl;

}