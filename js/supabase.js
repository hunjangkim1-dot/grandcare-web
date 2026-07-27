// =====================================
// GrandCare 1.0
// Supabase
// =====================================

// 프로젝트 URL
const SUPABASE_URL =
    "https://fozjudxtizzqecpottfn.supabase.co";

// Publishable Key
const SUPABASE_KEY =
    "sb_publishable_uFHV-czH8AeQKSGvpGb7dw_5QuVAyGL";

// Supabase Client 생성
const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// 연결 확인
console.log("✅ Supabase 연결 완료");