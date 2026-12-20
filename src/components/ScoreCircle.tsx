
interface Props {
  score: number;
}

export default function ScoreCircle({ score }: Props) {
  const color =
    score >= 75 ? "#16a34a" :
    score >= 50 ? "#d97706" :
    "#dc2626";

  return (
    <div
      className="score-circle"
      style={{
        background: `conic-gradient(${color} ${score * 3.6}deg, #e5e7eb 0deg)`
      }}
    >
      <div className="score-inner">
        <strong style={{ color }}>{score}%</strong>
        <span>Match score</span>
      </div>
    </div>
  );
}
