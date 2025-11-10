import { useMemo, useState } from 'react';
import './App.css';

/* ---------- logică ---------- */
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],[3, 4, 5],[6, 7, 8],
    [0, 3, 6],[1, 4, 7],[2, 5, 8],
    [0, 4, 8],[2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { player: squares[a], line: [a, b, c] };
    }
  }
  return null;
}

function Square({ value, onSquareClick, isWinning }) {
  const valClass = value === 'X' ? 'val-x' : value === 'O' ? 'val-o' : '';
  return (
    <button
      className={`square ${valClass} ${isWinning ? 'win' : ''}`}
      onClick={onSquareClick}
      aria-label={value ? `celulă ${value}` : 'celulă liberă'}
    >
      <span className="mark">{value}</span>
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) return;
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  const isDraw = !winner && squares.every(Boolean);
  const status = winner
    ? 'Winner: ' + winner.player
    : isDraw
    ? 'Remiză'
    : 'Next player: ' + (xIsNext ? 'X' : 'O');

  return (
    <>
      <div className="status">{status}</div>
      <div className="board">
        {Array.from({ length: 9 }).map((_, i) => (
          <Square
            key={i}
            value={squares[i]}
            onSquareClick={() => handleClick(i)}
            isWinning={winner?.line?.includes(i)}
          />
        ))}
      </div>
    </>
  );
}

/* ---------- joc ---------- */
export default function Game() {
  const [userMark, setUserMark] = useState(null); // 'X' | 'O' | null
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);

  const baseTurn = userMark === 'X' ? 0 : 1;
  const xIsNext = ((currentMove + baseTurn) % 2 === 0);
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function startAs(mark) {
    setUserMark(mark);
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
  }

  function restartSameSide() {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
  }

  function changeSide() {
    setUserMark(m => (m === 'X' ? 'O' : 'X'));
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
  }

  // ---------- UNDO / REDO ----------
  const canUndo = currentMove > 0;
  const canRedo = currentMove < history.length - 1;

  function handleUndo() {
    if (canUndo) setCurrentMove(currentMove - 1);
  }

  function handleRedo() {
    if (canRedo) setCurrentMove(currentMove + 1);
  }

  // ecran start
  if (userMark === null) {
    return (
      <div className="bg-wrap">
        <div className="pattern"></div>
        <div className="container">
          <div className="card start-card">
            <h1 className="title">Tic-Tac-Toe</h1>
            <p className="muted">Alege cu cine vrei să joci:</p>
            <div className="actions">
              <button className="btn primary" onClick={() => startAs('X')}>Joc cu X (încep eu)</button>
              <button className="btn" onClick={() => startAs('O')}>Joc cu O (începe O)</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ecran joc
  return (
    <div className="bg-wrap">
      <div className="pattern"></div>
      <div className="container">
        <div className="card game-card">
          <div className="topbar">
            <div className="playing-as">Joci ca: <b>{userMark}</b></div>
            <div className="actions">
              <button className="btn" onClick={restartSameSide}>Restart</button>
              <button className="btn" onClick={changeSide}>Schimbă X/O</button>
            </div>
          </div>

          <div className="layout">
            <div className="left">
              <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
              <div className="undo-redo">
                <button className="btn" onClick={handleUndo} disabled={!canUndo}>Undo</button>
                <button className="btn" onClick={handleRedo} disabled={!canRedo}>Redo</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
