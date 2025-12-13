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

  const getBoard = () => {
    // Returns a copy of the board to prevent mutating the original board
    return board.map((row) => row.slice());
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

  return { updateBoard, getBoard };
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

  return {
    wins,
    getWins,
    updateWins,
  };
};

/**
 * @module Display
 * @description This module is in charge of the states of the view of the GameBoard.
 */
const Display = (() => {
  // Private variables
  const boardElement = document.getElementById("gameboard");

  /**
   * @function createBoard
   * @description Creates the elements required to display the GameBoard in html and assigns data-attributes to identify each element
   */
  const createBoard = () => {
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

  return { createBoard, updateBoard, resetBoard, attachClickHandler };
})();
