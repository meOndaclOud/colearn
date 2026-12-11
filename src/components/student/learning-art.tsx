import { Blocks, Code2, Shapes, Sparkles } from "lucide-react";

const icons = [Blocks, Code2, Shapes, Sparkles];

/** Small original CSS block illustration used as decoration on student activity cards. */
export function LearningArt({ index = 0 }: { index?: number }) {
  const Icon = icons[index % icons.length];
  return (
    <div aria-hidden="true" className={`learning-art learning-art-${index % 4}`}>
      <span className="learning-art-block learning-art-block-a" />
      <span className="learning-art-block learning-art-block-b" />
      <span className="learning-art-block learning-art-block-c" />
      <span className="learning-art-icon"><Icon /></span>
      <span className="learning-art-spark"><Sparkles /></span>
    </div>
  );
}
