"use client";

import { CONFIG } from "@/config";
import { TOK } from "@/lib/tokens";
import { useGameSession } from "@/contexts/GameSessionContext";
import { gameNumberOf, GAME_LABELS, TOTAL_GAMES } from "@/lib/gameCatalog";
import type { ScreenSpec } from "@/lib/screens";

import { GameShell } from "@/components/GameShell";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { TransitionScreen } from "@/components/TransitionScreen";
import { Summary } from "@/components/Summary";
import { Reveal } from "@/components/Reveal";
import { GameRenderer } from "@/components/GameRenderer";

export default function Page() {
  const {
    currentScreenIndex,
    screen,
    completedGamesCount,
    stats,
    advance,
    resetSession,
    startGame,
    completeGame,
  } = useGameSession();

  if (!screen) return null;

  function renderScreen(screen: ScreenSpec) {
    switch (screen.kind) {
      case "welcome":
        return (
          <WelcomeScreen
            config={CONFIG}
            hasProgress={completedGamesCount > 0}
            onStart={advance}
            onReset={resetSession}
          />
        );

      case "transition": {
        const gameNumber = gameNumberOf(screen.gameId);
        const transition =
          CONFIG.transitions.intros[gameNumber - 1] ??
          CONFIG.transitions.intros[0];

        return (
          <TransitionScreen
            transition={transition}
            gameNumber={gameNumber}
            totalGames={TOTAL_GAMES}
            onContinue={() => {
              startGame(screen.gameId);
              advance();
            }}
          />
        );
      }

      case "game":
        return (
          <GameRenderer gameId={screen.gameId} onComplete={completeGame} />
        );

      case "summary":
        return <Summary stats={stats} onContinue={advance} />;

      case "reveal":
        return (
          <Reveal photoSrc={CONFIG.photos.reveal} regalo={CONFIG.regalo} />
        );
    }
  }

  return (
    <div className="h-[100dvh] w-full flex items-stretch justify-center">
      <div className="w-full max-w-[480px] relative overflow-hidden">
        <GameShell
          totalGames={TOTAL_GAMES}
          currentScreenIndex={currentScreenIndex}
          completedGamesCount={completedGamesCount}
          showProgress={screen.kind !== "welcome"}
          gameName={
            screen.kind === "game" ? GAME_LABELS[screen.gameId] : undefined
          }
        >
          {renderScreen(screen)}
        </GameShell>
      </div>
    </div>
  );
}
