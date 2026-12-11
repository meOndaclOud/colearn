/** Locally bundled CoLearn environments. The login keeps its established artwork. */
export function LearningWorldArt({ variant = "student" }: { variant?: "student" | "login" | "home" | "missions" | "studio" }) {
  const labels = {
    login: "A bright floating island learning world",
    student: "A floating island learning world",
    home: "A sunny learning world with island classrooms and gardens",
    missions: "A technology maker arena with robotics and mission stations",
    studio: "A creative workshop with art, craft and building materials",
  };
  return (
    <div
      className={`learning-world learning-world-${variant}`}
      role="img"
      aria-label={labels[variant]}
    />
  );
}
