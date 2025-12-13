/**
 * @module GameBoard
 * @description This module controls the state of the GameBoard
 */
const GameBoard = (() => {
  const board = [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ];

  /**
   * @function getBoard
   * @description Returns a matrix containing the board
   * @returns {string[][]}
   */
  const getBoard = () => {
    // Returns a copy of the board to prevent mutating the original board
    return board.map((row) => row.slice());
  };

  const resetBoard = () => {
    for (let i = 0; i < board.length; i++) {
      for (let j = 0; j < board[i].length; j++) {
        board[i][j] = "";
      }
    }
  };

  const updateBoard = (mark, position) => {
    if (
      !mark ||
      (mark !== "x" && mark !== "o") ||
      position.x == null ||
      position.y == null
    ) {
      return;
    }

    board[position.y][position.x] = mark;
  };

  /**
   * @function checkWinner
   * @description Check if there is 3 marks consecutively on the board
   * @param {{x: string, y: string}} position
   * @returns {string | null }
   */
  const checkWinner = (position) => {
    const { x, y } = position;
    const mark = board[y][x];

    // Check row
    if (board[y][0] === mark && board[y][1] === mark && board[y][2] === mark) {
      return mark;
    }

    // Check column
    if (board[0][x] === mark && board[1][x] === mark && board[2][x] === mark) {
      return mark;
    }

    // Check main diagonal (top-left to bottom-right)
    if (x === y) {
      if (
        board[0][0] === mark &&
        board[1][1] === mark &&
        board[2][2] === mark
      ) {
        return mark;
      }
    }

    // Check anti-diagonal (top-right to bottom-left)
    if (x + y === 2) {
      if (
        board[0][2] === mark &&
        board[1][1] === mark &&
        board[2][0] === mark
      ) {
        return mark;
      }
    }

    // No winner
    return null;
  };

  const isBoardFull = () => {
    return board.every((row) => row.every((square) => square !== ""));
  };

  return { updateBoard, getBoard, resetBoard, checkWinner, isBoardFull };
})();

/**
 * @function createPlayer
 * @description This is a player factory
 * @param name this is the name of the player
 * @param mark this is the mark that the player uses, either 'x' or 'o'
 */
const createPlayer = (name = "Anonymous", mark) => {
  let wins = 0;

  const getWins = () => wins;
  const updateWins = () => ++wins;
  const getName = () => name;
  const getMark = () => mark;

  return {
    getWins,
    updateWins,
    getName,
    getMark,
  };
};

/**
 * @module Display
 * @description This module is in charge of the states of the view of the GameBoard.
 */
const Display = (() => {
  // Private variables
  const boardElement = document.getElementById("gameboard");
  const formElement = document.querySelector("form");
  let isBoardCreated = false;

  /**
   * @function createBoard
   * @description Creates the elements required to display the GameBoard in html and assigns data-attributes to identify each element
   */
  const createBoard = () => {
    // Check if the board is already created and displayed
    if (isBoardCreated) return;

    const board = GameBoard.getBoard();
    const rowLength = board.length;
    const columnLength = board[0].length;

    for (let i = 0; i < rowLength; ++i) {
      const row = document.createElement("div");

      for (let j = 0; j < columnLength; ++j) {
        const column = document.createElement("div");
        column.setAttribute("data-row", i);
        column.setAttribute("data-column", j);
        row.appendChild(column);
      }

      boardElement.appendChild(row);
      isBoardCreated = true;

      // Hide setup form
      formElement.style.display = "none";
    }
  };

  /**
   * @function updateBoard
   * @description Updates the text content of the square of the GameBoard played. Making its txtContent the same as the player's mark
   */
  const updateBoard = (mark, position) => {
    const elementToUpdate = document.querySelector(
      `[data-column="${position.x}"][data-row="${position.y}"]`
    );
    elementToUpdate.textContent = mark;
  };

  /**
   * @function resetBoard
   * @description Resets the textContent of all the squares of the GameBoard
   */
  const resetBoard = () => {
    const squares = boardElement.querySelectorAll("[data-column][data-row]");

    for (const square of squares) {
      square.textContent = "";
    }
  };

  /**
   * @function attachClickHandler
   * @description Attaches a click event handler to the board element
   */
  const attachClickHandler = (handler) => {
    boardElement.addEventListener("click", handler);
  };

  /**
   * @function getForm
   * @description return the Form element containing the game setup data
   */
  const getForm = () => {
    return formElement;
  };

  /**
   * @function getPlayerInfo
   * @description Gets player information from DOM inputs
   */
  const getPlayerInfo = () => {
    const form = document.querySelector("form");

    return {
      player1: {
        name: form.elements["player1Name"].value || "Player 1",
        mark: form.elements["player1Mark"].value,
      },
      player2: {
        name: form.elements["player2Name"].value || "Player 2",
        mark: form.elements["player2Mark"].value,
      },
      settings: {
        numberOfRounds: 5,
      },
    };
  };

  return {
    createBoard,
    updateBoard,
    resetBoard,
    attachClickHandler,
    getPlayerInfo,
    getForm,
  };
})();

/**
 * @module Game
 * @description This module controls the game cycle, including the setup, rules and end of the rounds
 */
const Game = (() => {
  // Private variables
  let round = 1;
  let player1;
  let player2;
  const settings = {};
  let turn = 0; // Player 1 starts
  let isFirstMove = true;

  /**
   * @function handleClick
   * @description Handles the flow of clicking a square of the gameboard.
   */
  const handleClick = (e) => {
    // Check if the square is already played
    if (e.target.textContent) return;

    const position = {
      x: parseInt(e.target.attributes["data-column"].value),
      y: parseInt(e.target.attributes["data-row"].value),
    };

    const mark = turn == 0 ? player1.getMark() : player2.getMark();
    GameBoard.updateBoard(mark, position);
    Display.updateBoard(mark, position);

    // Check if a player won
    const winnerMark = GameBoard.checkWinner(position);
    if (winnerMark) {
      endRound(winnerMark);
      return;
    }

    // Check if it is a tie
    if (!isFirstMove && GameBoard.isBoardFull()) {
      endRound();
      return;
    }

    // Register first move
    isFirstMove = false;

    // Update turn: 1 -> 0, 0 -> 1
    turn = (turn + 1) % 2;
  };

  /**
   * @function endRound
   * @description Manages the end of the round. Checking wether it is a tie or a player won. Also resets the states for the next round.
   * @param {string} winnerMark
   */
  const endRound = (winnerMark) => {
    if (!winnerMark) {
      console.log("Is a tie");
    } else {
      const winner =
        winnerMark == player1.getMark() ? player1.getName() : player2.getName();
      console.log(winner, " wins");
    }

    turn = 0;
    isFirstMove = true;
    Display.resetBoard();
    GameBoard.resetBoard();
  };

  /**
   * @function init
   * @description Initializes the states and functions needed to play the game.
   * @param {{name: string, mark: string}} player1Info
   * @param {{name: string, mark: string}} player2Info
   * @param {{}} settings
   */
  const init = (player1Info, player2Info, settings) => {
    // Create players
    player1 = createPlayer(player1Info.name, player1Info.mark);
    player2 = createPlayer(player2Info.name, player2Info.mark);

    Display.createBoard();
    Display.attachClickHandler(handleClick);
  };

  return { init };
})();

// Setup
form = Display.getForm();
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const { player1, player2, settings } = Display.getPlayerInfo();

  Game.init(player1, player2, settings);
});
