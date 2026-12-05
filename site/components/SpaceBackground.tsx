// Deterministic star field (same on server and client, so no hydration mismatch).
function stars(count: number, seed: number) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(
      `${(rnd() * 100).toFixed(2)}vw ${(rnd() * 100).toFixed(2)}vh 0 0 rgba(255,255,255,${(0.35 + rnd() * 0.6).toFixed(2)})`
    );
  }
  return out.join(",");
}
const LAYER_A = stars(90, 7);
const LAYER_B = stars(60, 13);

export default function SpaceBackground() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(1100px 700px at 82% 8%, rgba(16,19,33,0.95), transparent 70%), radial-gradient(900px 600px at 8% 92%, rgba(44,20,52,0.5), transparent 70%)",
        }}
      />
      <div className="star-layer" style={{ boxShadow: LAYER_A }} />
      <div className="star-layer slow" style={{ boxShadow: LAYER_B }} />
      <div className="sphere-left" />
      <div className="sphere-right" />
    </div>
  );
}
