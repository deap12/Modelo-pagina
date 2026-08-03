export default function AmoebaBackground() {
  return (
    <>
      <style>{`
        .amoeba-wrap{ position:fixed; z-index:0; pointer-events:none; }
        .amoeba-glow, .amoeba-core{ position:absolute; inset:0; }
        .amoeba-glow{ filter:blur(28px); opacity:0.7; } .amoeba-core{ background:var(--void); }
        .aw1{ width:30vw; height:30vw; top:-8vh; left:-6vw; } .aw1 .amoeba-glow{ background:var(--magenta); animation:pmorph1 15s ease-in-out infinite; } .aw1 .amoeba-core{ animation:pmorph1 15s ease-in-out infinite; transform:scale(0.86); }
        .aw2{ width:26vw; height:26vw; bottom:-10vh; right:-4vw; } .aw2 .amoeba-glow{ background:var(--lime); animation:pmorph2 18s ease-in-out infinite; } .aw2 .amoeba-core{ animation:pmorph2 18s ease-in-out infinite; transform:scale(0.85); }
        .aw3{ width:22vw; height:22vw; top:38vh; right:8vw; } .aw3 .amoeba-glow{ background:var(--cobalt); opacity:0.55; animation:pmorph3 13s ease-in-out infinite; } .aw3 .amoeba-core{ animation:pmorph3 13s ease-in-out infinite; transform:scale(0.84); }
        @keyframes pmorph1{ 0%,100%{border-radius:42% 58% 65% 35%/45% 40% 60% 55%; transform:translate(0,0) rotate(0deg) scale(1);} 50%{border-radius:60% 40% 30% 70%/55% 65% 35% 45%; transform:translate(3vw,2vw) rotate(18deg) scale(1.08);} }
        @keyframes pmorph2{ 0%,100%{border-radius:38% 62% 55% 45%/40% 45% 55% 60%; transform:translate(0,0) rotate(0deg) scale(1);} 50%{border-radius:65% 35% 40% 60%/60% 55% 45% 40%; transform:translate(-3vw,-3vw) rotate(-16deg) scale(1.06);} }
        @keyframes pmorph3{ 0%,100%{border-radius:48% 52% 40% 60%/55% 45% 55% 45%; transform:translate(0,0) rotate(0deg) scale(1);} 50%{border-radius:58% 42% 55% 45%/45% 55% 42% 58%; transform:translate(-2vw,2vw) rotate(-14deg) scale(1.07);} }
        @media (prefers-reduced-motion:reduce){ .amoeba-glow,.amoeba-core{ animation:none !important; } }
      `}</style>
      <div className="amoeba-wrap aw1"><div className="amoeba-glow"></div><div className="amoeba-core"></div></div>
      <div className="amoeba-wrap aw2"><div className="amoeba-glow"></div><div className="amoeba-core"></div></div>
      <div className="amoeba-wrap aw3"><div className="amoeba-glow"></div><div className="amoeba-core"></div></div>
    </>
  );
}
