import { Link } from "react-router-dom";
import { Flame, LineChart, Salad, Sparkles } from "lucide-react";
import Logo from "../components/Logo";

const FEATURES = [
  {
    title: "Habit tracking",
    text: "Keep your daily habits in one place, stay consistent, and see your streaks grow over time.",
    image: "/images/habits.jpg",
    fipped: false,
    icon: Flame,
  },
  {
    title: "Body progress",
    text: "Track weight, measurements, and trends in a simple visual format that is easy to read.",
    image: "/images/body.jpg",
    flipped: true,
    icon: LineChart,
  },
  {
    title: "Calorie tracker",
    text: "Log calories and keep an eye on your intake without extra noise or complicated menus.",
    image: "/images/calories.jpg",
    flipped: false,
    icon: Salad,
  },
];

function getStartPath() {
  const token = localStorage.getItem("token");
  return token ? "/habits" : "/auth";
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#111111]">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between rounded-[28px] bg-white px-5 py-4 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
          <Logo />
          <div className="flex items-center gap-3">
            <Link
              to={getStartPath()}
              className="rounded-full bg-[#F9F7F7] px-4 py-2 text-sm font-semibold text-[#6A3C47]"
            >
              Login
            </Link>
            <Link
              to={getStartPath()}
              className="rounded-full bg-[#E75A84] px-4 py-2 text-sm font-semibold text-white"
            >
              Register
            </Link>
          </div>
        </header>

        <main className="mt-5 space-y-5">
          <section className="overflow-hidden rounded-[32px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
            <div className="grid min-h-[420px] lg:grid-cols-[1.05fr_0.95fr]">
              <div className="flex flex-col justify-center p-8 sm:p-10 lg:p-12">
                <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F9F7F7] px-4 py-2 text-sm font-semibold text-[#6A3C47]">
                  <Sparkles size={16} className="text-[#E75A84]" />
                  Welcome to Glower
                </div>

                <h1 className="mt-5 max-w-xl text-4xl font-extrabold leading-tight sm:text-5xl">
                  Your digital bullet list
                </h1>

                <p className="mt-4 max-w-xl text-base leading-7 text-[#8E7F84]">
                  A calm place for habits, calories, and progress – all in one place.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to={getStartPath()}
                    className="rounded-full bg-[#E75A84] px-5 py-3 text-sm font-semibold text-white"
                  >
                    Get started
                  </Link>
                </div>
              </div>

              <FeatureImage image="/images/hero.jpg" alt="Glower preview" />
            </div>
          </section>

          {FEATURES.map((item, index) => {
            const Icon = item.icon;

            return (
              <section
                key={item.title}
                className="overflow-hidden rounded-[32px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)]"
              >
                <div className="grid min-h-[360px] lg:grid-cols-2">
                  <div className="flex flex-col justify-center p-8 sm:p-10 lg:p-12">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F9F7F7] text-[#E75A84]">
                      <Icon size={22} />
                    </div>

                    <h2 className="mt-5 text-3xl font-extrabold">{item.title}</h2>
                    <p className="mt-4 max-w-xl text-base leading-7 text-[#8E7F84]">
                      {item.text}
                    </p>
                  </div>

                  <FeatureImage image={item.image} alt={item.title} flipped={item.flipped} />
                </div>
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}

function FeatureImage({ image, alt, flipped }) {
  return (
    <div className="relative min-h-[320px]">
      <img
        src={image}
        alt={alt}
        className={`absolute inset-0 h-full w-full object-cover ${
          flipped ? "-scale-x-100" : ""
        }`}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
    </div>
  );
}