// ===============================================
// GrandCare v1.1
// history.js
// ===============================================

// 오늘 활동 조회
async function loadTodayHistory() {

    if (!grandparent) return;

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabaseClient

        .from("activities")

        .select("*")

        .eq("grandparent_id", grandparent.id)

        .gte("start_time", today.toISOString())

        .order("start_time", { ascending: false });

    if (error) {

        console.error(error);

        return;

    }

    const history = document.getElementById("todayHistory");

    if (!data.length) {

        history.innerHTML = "오늘 활동 내역이 없습니다.";

        return;

    }

    history.innerHTML = "";

    data.forEach(item => {

        let text = "";

        const start = new Date(item.start_time);

        text += "🟢 시작 : ";

        text += start.toLocaleTimeString("ko-KR", {

            hour: "2-digit",

            minute: "2-digit"

        });

        if (item.end_time) {

            const end = new Date(item.end_time);

            const minutes = Math.floor(

                (end - start) / 60000

            );

            const hour = Math.floor(minutes / 60);

            const minute = minutes % 60;

            text += "<br>🔴 종료 : ";

            text += end.toLocaleTimeString("ko-KR", {

                hour: "2-digit",

                minute: "2-digit"

            });

            text += `<br><b>인정시간 : ${hour}시간 ${minute}분</b>`;

        } else {

            text += "<br><span style='color:red'>진행중</span>";

        }

        history.innerHTML += `

            <div class="history-item">

                ${text}

            </div>

            <hr>

        `;

    });

}// ===============================================
// 오늘 인정시간
// ===============================================

async function loadTodayHours() {

    if (!grandparent) return;

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabaseClient

        .from("activities")

        .select("start_time,end_time")

        .eq("grandparent_id", grandparent.id)

        .gte("start_time", today.toISOString())

        .not("end_time", "is", null);

    if (error) {

        console.error(error);

        return;

    }

    let totalMinutes = 0;

    data.forEach(item => {

        const start = new Date(item.start_time);

        const end = new Date(item.end_time);

        totalMinutes += Math.floor((end - start) / 60000);

    });

    const hour = Math.floor(totalMinutes / 60);

    const minute = totalMinutes % 60;

    document.getElementById("todayHours").textContent =
        `${hour}시간 ${minute}분`;

}
// ===============================================
// 이번달 인정시간
// ===============================================

async function loadMonthHours() {

    if (!grandparent) return;

    const firstDay = new Date();

    firstDay.setDate(1);

    firstDay.setHours(0,0,0,0);

    const { data, error } = await supabaseClient

        .from("activities")

        .select("start_time,end_time")

        .eq("grandparent_id", grandparent.id)

        .gte("start_time", firstDay.toISOString())

        .not("end_time","is",null);

    if(error){

        console.error(error);

        return;

    }

    let totalMinutes = 0;

    data.forEach(item=>{

        const start = new Date(item.start_time);

        const end = new Date(item.end_time);

        totalMinutes += Math.floor((end-start)/60000);

    });

    const hour = Math.floor(totalMinutes/60);

    const minute = totalMinutes%60;

    document.getElementById("monthHours").textContent =
        `${hour}시간 ${minute}분`;

}