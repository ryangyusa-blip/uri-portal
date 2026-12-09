import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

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

let allWords = [];      // Firestoreから取得した全単語データ
let words = [];         // 選択された難易度で絞り込んだ出題用データ
let currentIndex = 0;
let score = 0;

// 1. Firestoreから全単語データを読み込む処理
async function loadWords() {
  try {
    const querySnapshot = await getDocs(collection(db, "word"));
    allWords = [];
    querySnapshot.forEach((doc) => {
      allWords.push(doc.data());
    });

    // 読み込み完了後、メッセージを切り替えて難易度選択ボタンを表示する
    document.getElementById("loading-msg").textContent = "学習したい難易度を選んでください（全" + allWords.length + "問登録済み）";
    document.getElementById("level-buttons").style.display = "flex";
  } catch (error) {
    console.error("データ取得エラー:", error);
    document.getElementById("loading-msg").textContent = "データの読み込みに失敗しました";
  }
}

// 2. 難易度ボタンが押されたときに問題を絞り込んで開始する処理
window.startQuiz = function(selectedLevel) {
  if (selectedLevel === "すべて") {
    words = allWords;
  } else {
    words = allWords.filter((item) => item.level === selectedLevel);
  }

  // 該当する難易度の問題が1問もない場合の処理
  if (words.length === 0) {
    alert("「" + selectedLevel + "」の問題はまだ登録されていません。");
    return;
  }

  // スタート画面を隠し、問題画面を表示する
  document.getElementById("start-screen").style.display = "none";
  document.getElementById("quiz-area").style.display = "block";

  currentIndex = 0;
  score = 0;
  showQuestion();
};

// 3. 問題を画面に表示する処理
function showQuestion() {
  const current = words[currentIndex];
  document.getElementById("progress").textContent = (currentIndex + 1) + " / " + words.length + "（" + (current.level || "未設定") + "）";
  document.getElementById("question-word").textContent = current.korean;
  document.getElementById("result-area").style.display = "none";

  const choicesDiv = document.getElementById("choices");
  choicesDiv.innerHTML = "";

  current.choice.forEach((choice) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = choice;
    btn.onclick = () => checkAnswer(choice);
    choicesDiv.appendChild(btn);
  });
}

// 4. 答え合わせの処理
function checkAnswer(selected) {
  const current = words[currentIndex];
  const judgeText = document.getElementById("judge-text");

  if (selected === current.answer) {
    judgeText.textContent = "⭕ 正解！";
    judgeText.style.color = "#16a34a";
    score++;
  } else {
    judgeText.textContent = "❌ 不正解... 正解は「" + current.answer + "」";
    judgeText.style.color = "#dc2626";
  }

  document.getElementById("result-area").style.display = "block";
}

// 5. 次の問題へ進む処理
window.nextQuestion = function() {
  currentIndex++;
  if (currentIndex < words.length) {
    showQuestion();
  } else {
    document.getElementById("quiz-area").innerHTML =
      "<h2>학습 완료!</h2><p>スコア: " + score + " / " + words.length + " 問正解</p>" +
      "<button class='next-btn' onclick='location.reload()'>難易度選択に戻る</button>";
  }
};

// ページを開いたら最初にデータベースから読み込み開始
loadWords();