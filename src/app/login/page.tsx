import { redirect } from "next/navigation";
import { ArrowUpRight, BookOpen, Code2, Sparkles } from "lucide-react";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./form";
import { LearningWorldArt } from "@/components/student/learning-world-art";
import { CoLearnLogo } from "@/components/shared/colearn-logo";
import styles from "./login.module.css";

export const metadata = { title: { absolute: "Sign in · Co-Learn" } };

export default async function LoginPage() {
  const { profile } = await getSession();
  if (profile) redirect("/");
  return (
    <main className={styles.scene}>
      <div className={styles.worldCanvas}><LearningWorldArt variant="login" /></div>
      <header className={styles.topbar}>
        <CoLearnLogo className={styles.brand} tagline="EXPLORE · CREATE · DISCOVER" tone="dark" variant="colearn" />
        <span className={styles.journeyStep}><Sparkles />A place to make ideas real</span>
      </header>

      <div className={styles.layout}>
        <section className={styles.welcome}>
          <p className={styles.eyebrow}><span className={styles.liveMark} />YOUR NEXT IDEA STARTS HERE</p>
          <h1>Explore.<br /><span>Create.</span><br />Discover.</h1>
          <p className={styles.intro}>A world of lessons, creative missions and new things to make is waiting for you.</p>
          <div className={styles.journey} aria-label="Explore, learn, create">
            <span className={styles.journeyStep}><BookOpen />Learn something new</span>
            <span className={styles.journeyStep}><Code2 />Build an idea</span>
            <span className={styles.journeyStep}><ArrowUpRight />See where it leads</span>
          </div>
        </section>

        <section className={styles.authPanel} aria-label="Sign in to Co-Learn">
          <div className={styles.formIntro}><span className={styles.formKicker}>YOUR LEARNING SPACE</span><h2>Welcome back</h2><p>Sign in and continue where your ideas left off.</p></div>
          <LoginForm />
        </section>
      </div>
      <footer className={styles.footer}><span>Co-Learn</span><span>Your classroom, ready when you are</span></footer>
    </main>
  );
}
