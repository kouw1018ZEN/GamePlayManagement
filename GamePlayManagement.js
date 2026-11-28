'use strict';

const recordButton = document.getElementById("record");


//作品のリストをローカルストレージから読み込む
let games = JSON.parse(
  localStorage.getItem("games") || "[]"
);


let playTimeChart = null;
let clearChart = null;
let ratingChart = null;
updateDisplay();
displayRange();
displayCheckBox();


recordButton.addEventListener(
  'click',
  () => {
    addGame();
  }
);


/**
 * 作品の概要を渡すと、ローカルストレージに記録する関数
 */
function addGame() {
  const titleInput = document.getElementById("gameTitle");
  const playTimeInput = document.getElementById("playTime");
  const ratingInput = document.getElementById("rating");
  const statusInput = document.getElementById("status");
  const reviewInput = document.getElementById("review");

  const gameTitle = titleInput.value;
  const gamePlayTime = Number(playTimeInput.value);
  const gameRating = Number(ratingInput.value);
  let gameStatus;
  const gameReview = reviewInput.value;

  if (statusInput.checked) {
    gameStatus = "クリア済み";
  } else {
    gameStatus = "未クリア";
  }

  if (!isValidGame(gameTitle, playTimeInput.value)) {
    return;
  }

  const game = {
    title: gameTitle,
    playTime: gamePlayTime,
    rating: gameRating,
    status: gameStatus,
    review: gameReview
  };

  games.push(game);
  saveGames();
  updateDisplay();

  titleInput.value = "";
  playTimeInput.value = "";
  reviewInput.value = "";

}

/**
 * 作品をリストから削除する関数
 * @param {number} index 配列の番号
 */
function deleteGame(index) {
  games.splice(index, 1);
  saveGames();
  updateDisplay();


}

/**
 * リスト内の記録を編集する関数
 * @param {number} index 配列の番号
 * @param {element} row 　行要素
 */
function editGame(index, row) {
  const game = games[index];

  const titleEdit = document.createElement("input");
  titleEdit.classList.add("form-control", "form-control-sm");
  titleEdit.type = "text";
  titleEdit.value = game.title;

  const playTimeEdit = document.createElement("input");
  playTimeEdit.classList.add("form-control", "form-control-sm");
  playTimeEdit.type = "text";
  playTimeEdit.value = game.playTime;

  const ratingEdit = document.createElement("input");
  ratingEdit.classList.add("form-range");
  ratingEdit.type = "range";
  ratingEdit.value = game.rating;
  ratingEdit.min = 1;
  ratingEdit.max = 5;

  const statusEditDivision = document.createElement("div");
  statusEditDivision.classList.add("form-check", "form-switch");
  const statusEdit = document.createElement("input");
  statusEdit.classList.add("form-check-input");
  statusEdit.type = "checkbox";
  statusEdit.role = "switch";
  if (game.status === "クリア済み") {
    statusEdit.checked = true;
  } else {
    statusEdit.checked = false;
  }
  statusEditDivision.appendChild(statusEdit);

  const reviewEdit = document.createElement("input");
  reviewEdit.classList.add("form-control", "form-control-sm");
  reviewEdit.type = "text";
  reviewEdit.value = game.review;

  const saveButton = document.createElement("button");
  saveButton.classList.add("btn", "btn-primary");
  saveButton.textContent = "保存";

  const cancelButton = document.createElement("button");
  cancelButton.classList.add("btn", "btn-outline-light");
  cancelButton.textContent = "キャンセル";

  row.cells[0].replaceChildren(titleEdit);
  row.cells[1].replaceChildren(playTimeEdit);
  row.cells[2].replaceChildren(ratingEdit);
  row.cells[3].replaceChildren(statusEditDivision);
  row.cells[4].replaceChildren(reviewEdit);
  row.cells[5].replaceChildren(saveButton, cancelButton);

  saveButton.addEventListener(
    'click',
    () => {
      const title = titleEdit.value;
      const playTime = Number(playTimeEdit.value);
      const rating = Number(ratingEdit.value);
      let status;
      const review = reviewEdit.value;

      if (statusEdit.checked) {
        status = "クリア済み";
      } else {
        status = "未クリア";
      }

      if (!isValidGame(title, playTimeEdit.value)) {
        return;
      }

      games[index].title = title;
      games[index].playTime = playTime;
      games[index].rating = rating;
      games[index].status = status;
      games[index].review = review;

      saveGames();
      updateDisplay();
    }
  );



  cancelButton.addEventListener(
    'click',
    () => {
      updateDisplay();
    });
}

/**
 * リストを保存する関数
 */
function saveGames() {
  localStorage.setItem(
    "games", JSON.stringify(games)
  );
}

/**
 * 表を作成・表示する関数
 */
function displayGames() {
  const gameList = document.getElementById("gameList");
  gameList.innerText = '';

  games.forEach((game, index) => {
    const row = document.createElement("tr");

    const values = [
      game.title,
      game.playTime,
      game.rating,
      game.status,
      game.review
    ]

    values.forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    })

    const deleteCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.classList.add("btn", "btn-danger");
    deleteButton.textContent = "削除";
    deleteButton.addEventListener(
      'click',
      () => {
        deleteGame(index);
      }
    );

    const editCell = document.createElement("td");
    const editButton = document.createElement("button");
    editButton.classList.add("btn", "btn-light");
    editButton.textContent = "編集";
    editButton.addEventListener(
      'click',
      () => {
        editGame(index, row);
      }
    );
    editCell.appendChild(editButton);
    deleteCell.appendChild(deleteButton);
    row.appendChild(editCell);
    row.appendChild(deleteCell);

    gameList.appendChild(row);
  });
}

/**
 * 統計情報を作成・表示する関数
*/
function displayStats() {
  const gameCount = games.length;

  const totalPlayTime = games.reduce((sum, game) => {
    return sum + game.playTime;
  }, 0);

  const totalRating = games.reduce((sum, game) => {
    return sum + game.rating;
  }, 0);

  let averageRating;
  if (gameCount === 0) {
    averageRating = 0;
  } else {
    averageRating = totalRating / gameCount;
  }

  const clearCount = games.filter(game => {
    return game.status === "クリア済み";
  }).length;

  let clearRate;
  if (gameCount === 0) {
    clearRate = 0;
  } else {
    clearRate = clearCount / gameCount * 100;
  }

  const playHours = Math.floor(totalPlayTime / 60);
  const playMinutes = totalPlayTime % 60;

  const gameCountInput = document.getElementById("gameCount");
  const totalPlayTimeInput = document.getElementById("totalPlayTime");
  const averageRatingInput = document.getElementById("averageRating");
  const clearRateInput = document.getElementById("clearRate");

  gameCountInput.textContent = `${gameCount}作品`;
  totalPlayTimeInput.textContent = `${playHours}時間${playMinutes}分`;
  averageRatingInput.textContent = averageRating.toFixed(2);
  clearRateInput.textContent = `${clearRate.toFixed(1)}%`;

}

/**
 * グラフを作成・表示する関数
*/
function displayChart() {
  //棒グラフ
  const playTimeCanvas = document.getElementById("playTimeChart");

  const topGames = games.toSorted(
    (a, b) => b.playTime - a.playTime
  ).slice(0, 5);
  const titles = topGames.map(topGame => topGame.title);
  const playTimes = topGames.map(topGame => topGame.playTime / 60);

  if (playTimeChart !== null) {
    playTimeChart.destroy();
  }

  playTimeChart = new Chart(playTimeCanvas, {
    type: "bar",
    data: {
      labels: titles,
      datasets: [{
        label: "プレイ時間（時間）",
        data: playTimes,
        backgroundColor: "#8299e9"
      }]
    },
    options: {
      color: '#f2f5fc',
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: "y",
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            color: '#f2f5fc',
          },
          title: {
            display: true,
            text: "時間(h)",
            color: '#f2f5fc',
            font: {
              size: 15, weight: "bold"
            },
          },
          grid: {
            color: '#f2f5fc',
          },
          border: {
            color: '#f2f5fc',
          },
        },
        y: {
          ticks: {
            color: '#f2f5fc',
            font: {
              size: 15, weight: "bold"
            },
          },
          grid: {
            display: false,
          },
        }
      },
      plugins: {
        title: {
          display: true,
          text: "作品ごとのプレイ時間（上位５作品）",
          color: '#f2f5fc',
          font: {
            size: 30,
            weight: "bold",
          },
          align: "start",
        },
        legend: {
          labels: {
            color: '#f2f5fc',
            font: {
              size: 15, weight: "bold"
            },
          },
        },
      }
    }
  });


  //円グラフ1
  const clearCanvas = document.getElementById("clearChart");
  const cleared = games.filter(game => {
    return game.status === "クリア済み";
  }).length;
  const uncleared = games.length - cleared;

  if (clearChart !== null) {
    clearChart.destroy();
  }

  clearChart = new Chart(clearCanvas, {
    type: "doughnut",
    data: {
      labels: ["クリア済み", "未クリア"],
      datasets: [{
        data: [cleared, uncleared],
        backgroundColor: ["#8299e9", "#f2f5fc"]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "クリア状況",
          font: {
            size: 30,
            weight: "bold",
          },
          color: '#f2f5fc',
          align: "start",
        },
        legend: {
          labels: {
            color: '#f2f5fc',
            font: {
              size: 10, weight: "bold"
            },
          }
        }
      }
    }
  });

  //円グラフ2
  const ratingCanvas = document.getElementById("ratingChart");
  const ratingCounts = [0, 0, 0, 0, 0];

  games.forEach(game => {
    ratingCounts[game.rating - 1]++;
  })

  if (ratingChart !== null) {
    ratingChart.destroy();
  }

  ratingChart = new Chart(ratingCanvas, {
    type: "doughnut",
    data: {
      labels: ["1", "2", "3", "4", "5"],
      datasets: [{
        data: ratingCounts,
        backgroundColor: ["#e3e9ff", "#91b2fd", "#6895ff", "#2365ff", "#004cff"]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "評価割合",
          font: {
            size: 30,
            weight: "bold",
          },
          color: '#f2f5fc',
          align: "start",
        },
        legend: {
          labels: {
            color: '#f2f5fc',
            font: {
              size: 15, weight: "bold"
            },
          }
        }
      }
    }
  });
}

/**
 * 不正な入力を検知してはじく関数
 * @param {text} title 入力されたタイトルの値
 * @param {text} playTime 入力されたプレイ時間の値
*/
function isValidGame(title, playTime) {
  if (
    title.trim() === "" ||
    playTime.trim() === ""
  ) {
    alert("空の入力欄があります")
    return false;
  }

  const time = Number(playTime);
  if (
    !Number.isFinite(time) ||
    time < 0
  ) {
    alert("入力形式が正しくありません")
    return false;
  }
  return true;
}

/**
 * スライダー操作時に値を表示する関数
 * @param {string} ratingValue 値を表示したい箇所のid
 * @param {string} rating 値を取りたい箇所のid
*/
function displayRange() {
  const rangeOutput = document.getElementById("ratingValue");
  const rangeInput = document.getElementById("rating");

  rangeOutput.textContent = "3";

  rangeInput.addEventListener(
    "input", () => {
      rangeOutput.textContent = rangeInput.value;
    });
}

/**
 * チェックボックスのオンオフで表示を切り替える関数
*/
function displayCheckBox() {
  const checkBoxOutput = document.getElementById("statusValue");
  const checkBoxInput = document.getElementById("status");

  checkBoxOutput.textContent = "４．未クリア";

  checkBoxInput.addEventListener(
    "input", () => {
      if (checkBoxInput.checked) {
        checkBoxOutput.textContent = "４．クリア済み";
      } else {
        checkBoxOutput.textContent = "４．未クリア";
      }
    });
}

/**
 * 表示をまとめる関数
*/
function updateDisplay() {
  displayGames();
  displayStats();
  displayChart();
}


