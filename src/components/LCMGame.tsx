import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Trophy, RotateCcw, Zap, Lightbulb, HelpCircle, Star } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type Difficulty = "easy" | "medium" | "hard";

interface GameState {
  num1: number;
  num2: number;
  correctAnswer: number;
  options: number[];
  score: number;
  streak: number;
  questionsAnswered: number;
}

const calculateLCM = (a: number, b: number): number => {
  const gcd = (x: number, y: number): number => (!y ? x : gcd(y, x % y));
  return (a * b) / gcd(a, b);
};

const generateQuestion = (difficulty: Difficulty): Omit<GameState, "score" | "streak" | "questionsAnswered"> => {
  let num1: number, num2: number;
  
  switch (difficulty) {
    case "easy":
      num1 = Math.floor(Math.random() * 5) + 2; // 2-6
      num2 = Math.floor(Math.random() * 5) + 2;
      break;
    case "medium":
      num1 = Math.floor(Math.random() * 8) + 3; // 3-10
      num2 = Math.floor(Math.random() * 8) + 3;
      break;
    case "hard":
      num1 = Math.floor(Math.random() * 13) + 8; // 8-20
      num2 = Math.floor(Math.random() * 13) + 8;
      break;
  }
  
  const correctAnswer = calculateLCM(num1, num2);
  const wrongAnswers = new Set<number>();
  
  while (wrongAnswers.size < 3) {
    const offset = Math.floor(Math.random() * (correctAnswer * 0.5)) + 1;
    const wrong = Math.random() > 0.5 ? correctAnswer + offset : correctAnswer - offset;
    if (wrong !== correctAnswer && wrong > 0) {
      wrongAnswers.add(wrong);
    }
  }
  
  const options = [correctAnswer, ...Array.from(wrongAnswers)]
    .sort(() => Math.random() - 0.5);
  
  return { num1, num2, correctAnswer, options };
};

const getMultiples = (num: number, count: number): number[] => {
  return Array.from({ length: count }, (_, i) => num * (i + 1));
};

export const LCMGame = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [gameState, setGameState] = useState<GameState>(() => ({
    ...generateQuestion("easy"),
    score: 0,
    streak: 0,
    questionsAnswered: 0,
  }));
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);

  const encouragingMessages = [
    "You're doing great! 🌟",
    "Keep it up, superstar! ⭐",
    "Wow, you're learning so fast! 🚀",
    "Amazing work! 🎨",
    "You're a math champion! 🏆",
  ];

  const handleAnswer = (answer: number) => {
    setSelectedAnswer(answer);
    const correct = answer === gameState.correctAnswer;
    setIsCorrect(correct);
    setShowExplanation(true);

    if (correct) {
      const points = difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 30;
      const newStreak = gameState.streak + 1;
      setGameState(prev => ({
        ...prev,
        score: prev.score + points + (newStreak * 5),
        streak: newStreak,
        questionsAnswered: prev.questionsAnswered + 1,
      }));
      const message = encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
      toast.success(message, {
        description: `You earned ${points + (newStreak * 5)} points! ${newStreak > 2 ? `${newStreak} correct in a row! 🔥` : ''}`,
      });
    } else {
      setGameState(prev => ({ ...prev, streak: 0, questionsAnswered: prev.questionsAnswered + 1 }));
      toast("Don't worry! 😊", {
        description: "Learning takes practice. Let's look at why together!",
      });
    }
  };

  const nextQuestion = () => {
    setGameState(prev => ({
      ...generateQuestion(difficulty),
      score: prev.score,
      streak: prev.streak,
      questionsAnswered: prev.questionsAnswered,
    }));
    setSelectedAnswer(null);
    setShowExplanation(false);
    setIsCorrect(null);
    setShowHint(false);
  };

  const resetGame = () => {
    setGameState({
      ...generateQuestion(difficulty),
      score: 0,
      streak: 0,
      questionsAnswered: 0,
    });
    setSelectedAnswer(null);
    setShowExplanation(false);
    setIsCorrect(null);
    setShowHint(false);
  };

  const multiples1 = getMultiples(gameState.num1, 10);
  const multiples2 = getMultiples(gameState.num2, 10);
  const commonMultiples = multiples1.filter(m => multiples2.includes(m));

  return (
    <div className="min-h-screen bg-gradient-game p-6">
      <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <h1 className="text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              LCM Race Game! 🏁
            </h1>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full">
                  <HelpCircle className="w-5 h-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-primary" />
                    What is LCM? Let's Learn Together! 📚
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 text-left">
                  <div className="p-4 bg-muted rounded-lg">
                    <h3 className="font-bold text-lg mb-2">🎯 What does LCM mean?</h3>
                    <p className="text-muted-foreground">
                      LCM stands for <span className="font-bold text-primary">Least Common Multiple</span>. 
                      It's the smallest number that two (or more) numbers can both divide into evenly!
                    </p>
                  </div>

                  <div className="p-4 bg-muted rounded-lg">
                    <h3 className="font-bold text-lg mb-2">🏃 The Race Story</h3>
                    <p className="text-muted-foreground mb-2">
                      Imagine two friends running on a track. One friend runs every <span className="font-bold text-game-player1">4 meters</span>, 
                      and the other runs every <span className="font-bold text-game-player2">6 meters</span>.
                    </p>
                    <p className="text-muted-foreground mb-2">
                      Friend 1's stops: <span className="font-mono font-bold">4, 8, 12, 16, 20, 24...</span>
                    </p>
                    <p className="text-muted-foreground mb-2">
                      Friend 2's stops: <span className="font-mono font-bold">6, 12, 18, 24, 30...</span>
                    </p>
                    <p className="text-muted-foreground">
                      They meet at <span className="font-bold text-success text-lg">12</span> meters first! 
                      That's the LCM! 🎉
                    </p>
                  </div>

                  <div className="p-4 bg-muted rounded-lg">
                    <h3 className="font-bold text-lg mb-2">💡 How to Find LCM</h3>
                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                      <li>List the multiples of each number (multiply by 1, 2, 3...)</li>
                      <li>Look for numbers that appear in BOTH lists (common multiples)</li>
                      <li>Pick the SMALLEST one - that's your LCM!</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-success/10 rounded-lg border border-success">
                    <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                      <Star className="w-5 h-5 text-success" />
                      Why is LCM Useful?
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Planning events that repeat on different days</li>
                      <li>Cutting items into equal pieces</li>
                      <li>Solving word problems about timing and patterns</li>
                    </ul>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <p className="text-lg text-muted-foreground">
            Help the racers meet at the finish line by finding the Least Common Multiple!
          </p>
        </div>

        {/* Stats Bar */}
        <Card className="p-4 shadow-lg">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-secondary" />
              <span className="font-bold text-xl">{gameState.score}</span>
              <span className="text-sm text-muted-foreground">points</span>
            </div>
            
            {gameState.streak > 0 && (
              <div className="flex items-center gap-2 animate-bounce-in">
                <Zap className="w-5 h-5 text-secondary" />
                <span className="font-bold text-lg">{gameState.streak}</span>
                <span className="text-sm text-muted-foreground">streak! 🔥</span>
              </div>
            )}

            <div className="flex gap-2">
              <Badge variant="outline" className="text-sm">
                {gameState.questionsAnswered} questions
              </Badge>
              <select
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value as Difficulty);
                  resetGame();
                }}
                className="px-3 py-1 rounded-lg border bg-background text-sm font-medium"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <Button variant="outline" size="sm" onClick={resetGame}>
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Visual Representation */}
          <Card className="p-6 space-y-4 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-bold">Racing Tracks</h3>
            </div>

            {/* Player 1 Track */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-game-player1 flex items-center justify-center text-white font-bold shadow-md">
                  {gameState.num1}
                </div>
                <span className="font-semibold">Racer A's multiples:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {multiples1.slice(0, 8).map((multiple) => (
                  <div
                    key={multiple}
                    className={`px-3 py-2 rounded-lg font-mono font-semibold transition-all ${
                      commonMultiples.includes(multiple)
                        ? "bg-success text-success-foreground shadow-md animate-pulse-glow"
                        : "bg-game-track text-foreground"
                    }`}
                  >
                    {multiple}
                  </div>
                ))}
              </div>
            </div>

            {/* Player 2 Track */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-game-player2 flex items-center justify-center text-white font-bold shadow-md">
                  {gameState.num2}
                </div>
                <span className="font-semibold">Racer B's multiples:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {multiples2.slice(0, 8).map((multiple) => (
                  <div
                    key={multiple}
                    className={`px-3 py-2 rounded-lg font-mono font-semibold transition-all ${
                      commonMultiples.includes(multiple)
                        ? "bg-success text-success-foreground shadow-md animate-pulse-glow"
                        : "bg-game-track text-foreground"
                    }`}
                  >
                    {multiple}
                  </div>
                ))}
              </div>
            </div>

            {showExplanation && (
              <div className="mt-4 p-4 bg-muted rounded-lg space-y-3 animate-scale-in">
                <p className="font-bold text-lg text-foreground flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  {isCorrect ? "Perfect! You got it! ✨" : "Let's learn together! 🤗"} 
                </p>
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">
                    <span className="font-bold text-foreground">Step 1:</span> Find the common multiples (numbers in both lists)
                  </p>
                  <p className="text-muted-foreground">
                    Common multiples we found: <span className="font-bold text-success">{commonMultiples.slice(0, 3).join(", ")}</span>
                    {commonMultiples.length > 3 && "..."}
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-bold text-foreground">Step 2:</span> Pick the smallest one!
                  </p>
                  <div className="p-3 bg-success/10 rounded-lg border border-success mt-2">
                    <p className="font-bold text-success text-center text-xl">
                      LCM of {gameState.num1} and {gameState.num2} = {gameState.correctAnswer} 🎉
                    </p>
                  </div>
                  {!isCorrect && (
                    <p className="text-xs text-muted-foreground italic mt-2">
                      💪 Keep practicing! You're learning something new!
                    </p>
                  )}
                </div>
              </div>
            )}
          </Card>

          {/* Answer Section */}
          <Card className="p-6 space-y-6 shadow-lg">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-2xl font-bold">Find the LCM!</h3>
                {!showExplanation && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowHint(!showHint)}
                    className="gap-2"
                  >
                    <Lightbulb className={`w-4 h-4 ${showHint ? 'text-secondary' : ''}`} />
                    Hint
                  </Button>
                )}
              </div>
              <p className="text-muted-foreground mb-4">
                What's the smallest number that both <span className="font-bold text-game-player1">{gameState.num1}</span> and{" "}
                <span className="font-bold text-game-player2">{gameState.num2}</span> can divide into?
              </p>

              <div className="grid grid-cols-2 gap-3">
                {gameState.options.map((option) => {
                  const isSelected = selectedAnswer === option;
                  const showResult = showExplanation && isSelected;
                  
                  return (
                    <Button
                      key={option}
                      onClick={() => !showExplanation && handleAnswer(option)}
                      disabled={showExplanation}
                      variant={showResult ? (isCorrect ? "default" : "destructive") : "outline"}
                      className={`h-20 text-2xl font-bold transition-all hover:scale-105 ${
                        showResult && isCorrect ? "bg-gradient-success animate-bounce-in" : ""
                      }`}
                    >
                      {option}
                    </Button>
                  );
                })}
              </div>
            </div>

            {showHint && !showExplanation && (
              <div className="p-4 bg-secondary/10 rounded-lg border border-secondary animate-scale-in">
                <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-secondary" />
                  Helpful Hint:
                </p>
                <p className="text-sm text-muted-foreground">
                  Look at the racing tracks above! The <span className="font-bold text-success">green numbers</span> appear 
                  in BOTH lists. The smallest green number is the LCM! ✨
                </p>
              </div>
            )}

            {showExplanation && (
              <Button
                onClick={nextQuestion}
                size="lg"
                className="w-full bg-gradient-primary hover:shadow-glow transition-all animate-scale-in"
              >
                {isCorrect ? "Next Challenge! →" : "Try Another One! →"}
              </Button>
            )}

            {!showExplanation && !showHint && (
              <div className="p-4 bg-accent/10 rounded-lg border border-accent">
                <p className="text-sm text-muted-foreground text-center">
                  🌟 <span className="font-semibold">Tip:</span> Click the <Lightbulb className="w-3 h-3 inline" /> button above if you need help!
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Achievement Milestones */}
        {gameState.questionsAnswered === 5 && (
          <Card className="p-5 bg-gradient-secondary text-secondary-foreground text-center animate-bounce-in shadow-glow">
            <p className="font-bold text-xl mb-1">
              🎯 Wow! You've completed 5 questions!
            </p>
            <p className="text-sm opacity-90">
              You're becoming an LCM expert! Keep up the great work! 🌟
            </p>
          </Card>
        )}
        {gameState.questionsAnswered === 10 && (
          <Card className="p-5 bg-gradient-success text-success-foreground text-center animate-bounce-in shadow-glow">
            <p className="font-bold text-xl mb-1">
              🏆 Incredible! 10 questions mastered!
            </p>
            <p className="text-sm opacity-90">
              You're a true math champion! Your brain is growing stronger! 💪
            </p>
          </Card>
        )}
        {gameState.score >= 100 && gameState.questionsAnswered > 0 && (
          <Card className="p-5 bg-gradient-primary text-primary-foreground text-center animate-bounce-in shadow-glow">
            <p className="font-bold text-xl mb-1">
              ⭐ 100+ points! You're unstoppable!
            </p>
            <p className="text-sm opacity-90">
              Your hard work is paying off! Keep learning and having fun! 🚀
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};
