'use client';

import GameHub from "@/components/GameHub";
import Snake from "@/components/Snake";
import TicTacToe from "@/components/TicTacToe";
import WordGuess from "@/components/WordGuess";
import { GameProvider, useGame } from "@/context/GameContext";

function GameSwitcher() {
  const { currentGame } = useGame();

  switch (currentGame) {
    case 'tictactoe':
      return <TicTacToe />;
    case 'snake':
      return <Snake />;
    case 'wordguess':
      return <WordGuess />;
    default:
      return <GameHub />;
  }
}

export default function Home() {
  return (
    <main>
      <GameProvider>
        <GameSwitcher />
      </GameProvider>
    </main>
  );
}
