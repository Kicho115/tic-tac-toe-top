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
