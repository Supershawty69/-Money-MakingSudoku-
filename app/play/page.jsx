'use client';

import { useState, useEffect } from 'react';

export default function SudokuGame() {
  const [grid, setGrid] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [initialGrid, setInitialGrid] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [isValid, setIsValid] = useState(true);
  const [message, setMessage] = useState('');

  // Generate a random Sudoku puzzle
  const generatePuzzle = () => {
    const newGrid = Array(9).fill().map(() => Array(9).fill(0));
    const newInitialGrid = Array(9).fill().map(() => Array(9).fill(0));
    
    // Fill diagonal 3x3 boxes first (they are independent)
    fillDiagonalBoxes(newGrid);
    
    // Solve the grid to create a complete solution
    solveGrid(newGrid);
    
    // Remove some numbers to create a puzzle
    removeNumbers(newGrid, newInitialGrid, 40); // Remove 40 numbers for medium difficulty
    
    setGrid([...newGrid]);
    setInitialGrid([...newInitialGrid]);
    setIsValid(true);
    setMessage('New game started!');
  };

  // Fill diagonal 3x3 boxes
  const fillDiagonalBoxes = (grid) => {
    for (let i = 0; i < 9; i += 3) {
      fillBox(grid, i, i);
    }
  };

  // Fill a 3x3 box
  const fillBox = (grid, row, col) => {
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    shuffleArray(numbers);
    
    let index = 0;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        grid[row + i][col + j] = numbers[index++];
      }
    }
  };

  // Shuffle array
  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  };

  // Remove numbers to create puzzle
  const removeNumbers = (grid, initialGrid, count) => {
    let removed = 0;
    while (removed < count) {
      const row = Math.floor(Math.random() * 9);
      const col = Math.floor(Math.random() * 9);
      
      if (grid[row][col] !== 0) {
        initialGrid[row][col] = grid[row][col];
        grid[row][col] = 0;
        removed++;
      }
    }
  };

  // Check if a number can be placed at a position
  const isValidPlacement = (grid, row, col, num) => {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (grid[row][x] === num) return false;
    }
    
    // Check column
    for (let x = 0; x < 9; x++) {
      if (grid[x][col] === num) return false;
    }
    
    // Check 3x3 box
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[startRow + i][startCol + j] === num) return false;
      }
    }
    
    return true;
  };

  // Solve the grid using backtracking
  const solveGrid = (grid) => {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValidPlacement(grid, row, col, num)) {
              grid[row][col] = num;
              if (solveGrid(grid)) {
                return true;
              }
              grid[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  };

  // Check if the current grid is valid
  const checkGrid = () => {
    const newGrid = [...grid];
    let valid = true;
    
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (newGrid[row][col] !== 0) {
          const num = newGrid[row][col];
          newGrid[row][col] = 0;
          if (!isValidPlacement(newGrid, row, col, num)) {
            valid = false;
          }
          newGrid[row][col] = num;
        }
      }
    }
    
    setIsValid(valid);
    setMessage(valid ? 'Grid is valid!' : 'Grid has conflicts!');
    
    return valid;
  };

  // Solve the current grid
  const solveGridAction = () => {
    const newGrid = [...grid];
    if (solveGrid(newGrid)) {
      setGrid(newGrid);
      setMessage('Puzzle solved!');
      setIsValid(true);
    } else {
      setMessage('No solution found!');
    }
  };

  // Handle cell input
  const handleCellChange = (row, col, value) => {
    if (initialGrid[row][col] !== 0) return; // Don't allow editing initial numbers
    
    const newGrid = [...grid];
    newGrid[row][col] = value === '' ? 0 : parseInt(value);
    setGrid(newGrid);
    setMessage('');
  };

  // Initialize game on component mount
  useEffect(() => {
    generatePuzzle();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            Sudoku Game
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Fill in the numbers 1-9 in each row, column, and 3x3 box
          </p>
        </div>

        {/* Game Board */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 mb-6">
          <div className="grid grid-cols-9 gap-1 max-w-md mx-auto">
            {grid.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <input
                  key={`${rowIndex}-${colIndex}`}
                  type="number"
                  min="1"
                  max="9"
                  value={cell === 0 ? '' : cell}
                  onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                  className={`
                    w-10 h-10 sm:w-12 sm:h-12 text-center text-lg font-bold border-2 rounded-lg
                    focus:outline-none focus:ring-2 focus:ring-blue-500
                    ${initialGrid[rowIndex][colIndex] !== 0 
                      ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white cursor-not-allowed' 
                      : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-white hover:bg-blue-50 dark:hover:bg-gray-700'
                    }
                    ${(rowIndex + 1) % 3 === 0 ? 'border-b-4 border-gray-400' : 'border-gray-300'}
                    ${(colIndex + 1) % 3 === 0 ? 'border-r-4 border-gray-400' : 'border-gray-300'}
                    ${!isValid && cell !== 0 ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}
                  `}
                  disabled={initialGrid[rowIndex][colIndex] !== 0}
                />
              ))
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          <button
            onClick={generatePuzzle}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg transition-colors duration-200"
          >
            New Game
          </button>
          <button
            onClick={checkGrid}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-lg transition-colors duration-200"
          >
            Check
          </button>
          <button
            onClick={solveGridAction}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-lg transition-colors duration-200"
          >
            Solve
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className={`
            text-center p-4 rounded-lg font-semibold
            ${isValid ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'}
          `}>
            {message}
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>• Click on empty cells to enter numbers</p>
          <p>• Each row, column, and 3x3 box must contain numbers 1-9</p>
          <p>• Use "Check" to validate your progress</p>
        </div>
      </div>
    </div>
  );
}
