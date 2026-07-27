// ===============================================
// GrandCare v1.1
// photo.js
// ===============================================

// 사진 업로드
async function uploadPhoto(file) {

    if (!file) {
        return null;
    }

    const ext = file.name.split(".").pop();

    const fileName =
        `${Date.now()}_${Math.random().toString(36).substring(2)}.${ext}`;
const filePath =
    `${grandparent.qr_code}/${fileName}`;
    const { error } = await supabaseClient.storage
        .from("photos")
        .upload(fileName, file);

    if (error) {

        console.error("사진 업로드 실패", error);

        alert("사진 업로드 실패");

        return null;
    }async function uploadPhoto(file){

    if(!file) return null;

    if(!file.type.startsWith("image/")){

        alert("이미지만 가능합니다.");

        return null;

    }

    if(file.size > 5 * 1024 * 1024){

        alert("5MB 이하만 가능합니다.");

        return null;

    }

    ...
}

    const { data } = supabaseClient.storage
    .from("photos")
    .getPublicUrl(filePath);
    return data.publicUrl;
}

// ===============================================
// 사진 미리보기
// ===============================================

document.addEventListener("DOMContentLoaded", () => {

    const input = document.getElementById("photoInput");

    const preview = document.getElementById("photoPreview");

    if (!input || !preview) return;

    input.addEventListener("change", (e) => {

        if (!e.target.files.length) return;

        const file = e.target.files[0];

        const reader = new FileReader();

        reader.onload = function (event) {

            preview.src = event.target.result;

            preview.style.display = "block";

        };

        reader.readAsDataURL(file);

    });

});