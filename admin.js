import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBRVYFUK_aENlbf69V_uUukSVhIZ836I0o",
  authDomain: "uri-portal-7fcc5.firebaseapp.com",
  projectId: "uri-portal-7fcc5",
  storageBucket: "uri-portal-7fcc5.firebasestorage.app",
  messagingSenderId: "811324235345",
  appId: "1:811324235345:web:5ac361f7ca92d65f7b2270",
  measurementId: "G-0RBLBH9G9E"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const uploadBtn = document.getElementById("upload-btn");
const statusMsg = document.getElementById("status-msg");

uploadBtn.addEventListener("click", async () => {
  const fileInput = document.getElementById("csv-file");
  const selectedLevel = document.getElementById("level-select").value;
  const file = fileInput.files[0];

  if (!file) {
    statusMsg.style.color = "#dc2626";
    statusMsg.textContent = "⚠️ CSVファイルを選択してください。";
    return;
  }

  uploadBtn.disabled = true;
  statusMsg.style.color = "#2563eb";
  statusMsg.textContent = "既存データを確認して登録中...";

  try {
    // 1. すでに登録されている単語一覧をFirebaseから取得
    const snapshot = await getDocs(collection(db, "word"));
    const existingWords = new Set();
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.korean) {
        existingWords.add(data.korean.trim());
      }
    });

    // 2. CSVファイルを読み込み
    const rawText = await file.text();
    const cleanText = rawText.replace(/^\uFEFF/, "");
    const lines = cleanText.split(/\r?\n/).filter((line) => line.trim() !== "");

    if (lines.length === 0) {
      throw new Error("CSVファイルの中身が空です。");
    }

    const firstCols = lines[0].split(",").map((c) => c.trim().toLowerCase());
    const startIndex = (firstCols[0] === "korean" && firstCols[1] === "answer") ? 1 : 0;

    let successCount = 0;
    let skipCount = 0;

    for (let i = startIndex; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());

      if (cols.length >= 6 && cols[0] && cols[1]) {
        // すでに同じ単語が登録されていればスキップ
        if (existingWords.has(cols[0])) {
          skipCount++;
          continue;
        }

        const wordData = {
          korean: cols[0],
          answer: cols[1],
          choice: [cols[2], cols[3], cols[4], cols[5]],
          level: selectedLevel
        };

        await addDoc(collection(db, "word"), wordData);
        existingWords.add(cols[0]);
        successCount++;
      }
    }

    statusMsg.style.color = "#16a34a";
    statusMsg.textContent = `✅ 「${selectedLevel}」として ${successCount} 問を新規登録しました（重複スキップ: ${skipCount} 問）`;
    fileInput.value = "";
  } catch (error) {
    console.error("一括登録エラー:", error);
    statusMsg.style.color = "#dc2626";
    statusMsg.textContent = "❌ 登録中にエラーが発生しました: " + error.message;
  } finally {
    uploadBtn.disabled = false;
  }
});