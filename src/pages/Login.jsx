import Button from "../components/Button";

const cards = [
  { tag: "Drive Growth", title: "Brand / Agency", href: "/login/brand", tint: "bg-emerald-50 text-emerald-800",
    desc: "Plan and launch influencer campaigns, manage collaborations, and measure real results.",
    points: ["Discover verified creators", "Run high-performing campaigns", "Track performance with AI insights"] },
  { tag: "Create Opportunities", title: "Creator", href: "/login/creator", tint: "bg-orange-50 text-orange-700",
    desc: "Find brand opportunities, collaborate easily, and grow your personal brand with Influnexa.",
    points: ["Get matched with relevant brands", "Manage collaborations in one place", "Grow your reach and earnings"] },
];
export default function Login() {
  return (
    <main className="min-h-screen bg-[#fbf8f3] px-4 pb-16 pt-32 text-center">
      <p className="text-xs font-bold tracking-widest text-emerald-800">WELCOME TO INFLUNEXA</p>
      <h1 className="mt-3 text-4xl font-extrabold text-slate-900 lg:text-5xl">Login to Your Account</h1>
      <p className="mt-2 text-slate-500">Choose your account type to continue</p>
      <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
        {cards.map((c) => (
          <div key={c.title} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-lg">
            <span className={`self-end rounded-full px-3 py-1 text-xs font-bold ${c.tint}`}>{c.tag}</span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Login as<br />{c.title}</h2>
            <p className="mt-2 text-sm text-slate-500">{c.desc}</p>
            <ul className="my-5 grid flex-1 gap-2 text-sm font-semibold text-slate-700">
              {c.points.map((p) => <li key={p}>✓ {p}</li>)}
            </ul>
            <Button className="w-full" href={c.href}>Login as {c.title} →</Button></div> ))}</div>
<p className="mt-10 text-sm text-slate-600"> New to Influnexa? <a className="font-bold text-emerald-800" href="/register/brand">Create an Account →</a></p></main> );}