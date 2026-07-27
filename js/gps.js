// ===========================
// 현재 위치 가져오기
// ===========================

async function getCurrentLocation() {

    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject("GPS를 지원하지 않는 브라우저입니다.");
            return;
        }

        navigator.geolocation.getCurrentPosition(

            (position) => {

                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });

            },

            (error) => {

                reject(error.message);

            },

            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }

        );

    });

}
// ===========================
// 위치 표시
// ===========================

async function showLocation() {

    try {

        const location = await getCurrentLocation();

        document.getElementById("location").textContent =
            "위도 : " +
            location.latitude.toFixed(6) +
            " / 경도 : " +
            location.longitude.toFixed(6);

            drawMap(location.latitude, location.longitude); 

    }
    catch(err){

        document.getElementById("location").textContent =
            "위치를 확인할 수 없습니다.";

    }

}