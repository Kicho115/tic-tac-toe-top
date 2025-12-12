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

    board[position.x][position.y] = mark;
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
