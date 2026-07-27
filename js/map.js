let map;
let marker;

console.log("map.js 로드");

function drawMap(latitude, longitude) {

    console.log("drawMap 호출");

    console.log("kakao =", typeof kakao);

    const container = document.getElementById("map");

    console.log(container);

    const position = new kakao.maps.LatLng(latitude, longitude);

    if (!map) {

        map = new kakao.maps.Map(container, {
            center: position,
            level: 3
        });

        marker = new kakao.maps.Marker({
            position: position
        });

        marker.setMap(map);

    } else {

        map.setCenter(position);
        marker.setPosition(position);

    }

}