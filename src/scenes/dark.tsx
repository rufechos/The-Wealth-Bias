import { Easing, random, useCurrentFrame } from "remotion";
import { Rays, Stars } from "../art/backdrops";
import { Fear, FearArm } from "../art/Fear";
import { Person } from "../art/Person";
import { Impact, Label } from "../art/props";
import { bounce, G, mix, prog, shake, Shot, Stage } from "../motion";
import { C } from "../theme";
import { global, mouth, sceneStart } from "../timing";

const PJ = "#4FB7F0";
const HAIR = "#5B3A22";
const line = { stroke: C.ink, strokeWidth: 12, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const Room: React.FC<{ lit: boolean; closet?: number }> = ({ lit, closet = 0 }) => (
  <>
    <rect x={-300} y={-300} width={1700} height={1400} fill={lit ? "#F6C667" : "#1D1A4A"} />
    <rect x={-300} y={1090} width={1700} height={1300} fill={lit ? "#B9733B" : "#120F33"} />
    <g>
      <rect x={90} y={170} width={300} height={330} rx={16} fill={lit ? "#8ED3F5" : "#2C3A86"} {...line} />
      <circle cx={300} cy={270} r={46} fill={lit ? "#FFF3B0" : C.mint} />
      <path d="M240 170V500M90 335H390" {...line} />
    </g>
    <g>
      <rect x={730} y={210} width={300} height={880} rx={12} fill={lit ? "#9C5A2B" : "#2A2263"} {...line} />
      <rect x={750} y={232} width={260} height={840} fill="#05040F" />
      <g transform={`translate(750 0) scale(${1 - closet * 0.8} 1)`}>
        <rect y={232} width={260} height={840} fill={lit ? "#C67A3E" : "#3A2F80"} {...line} />
        <circle cx={34} cy={660} r={15} fill={C.ball} {...line} strokeWidth={8} />
      </g>
    </g>
  </>
);

const Bed: React.FC<{ lit: boolean; children: React.ReactNode }> = ({ lit, children }) => (
  <g>
    <rect x={-330} y={-190} width={660} height={470} rx={60} fill={lit ? "#8A4B25" : "#3B2A6E"} {...line} />
    <rect x={-190} y={-110} width={380} height={210} rx={70} fill={C.paper} {...line} />
    {children}
    <path d="M-360 150Q-180 96 0 150T360 150V1900H-360Z" fill={lit ? C.accent : C.deep} {...line} />
    <path d="M-360 230Q-180 176 0 230T360 230" fill="none" stroke={C.mint} strokeWidth={20} opacity={0.7} />
  </g>
);

// Primer plano del vídeo: luz encendida y, al decir "dark", se apaga.
const Opening: React.FC<{ off: number; from: number }> = ({ off, from }) => {
  const frame = useCurrentFrame();
  const lit = frame < off;
  return (
    <Stage bg={C.ink} zoom={1.02 + frame * 0.005} panY={shake(frame, off, 16)}>
      <Room lit={lit} />
      <G x={440} y={760} s={1.12}>
        <Bed lit={lit}>
          <G y={30} s={1.1}>
            <Person body={PJ} hair={HAIR} cap mood={lit ? "smile" : "flat"} arm={0.15} talk={mouth(0, frame + from)} />
          </G>
        </Bed>
      </G>
      {lit ? null : (
        <G x={880} y={560} s={0.36 * bounce(frame, off + 4)}>
          <Fear mood="menace" eyesOnly />
        </G>
      )}
    </Stage>
  );
};

const ElectricBill: React.FC<{ slam: number; stamp: number }> = ({ slam, stamp }) => {
  const frame = useCurrentFrame();
  const fall = prog(frame, slam - 6, slam, Easing.in(Easing.quad));
  return (
    <Stage bg={C.ball} back={<Rays color="#E0702A" />} panY={shake(frame, slam, 34) + shake(frame, stamp, 28)} zoom={1 + frame * 0.002}>
      <G x={540} y={690} s={mix(1, 0.55, fall)} o={1 - fall * 0.5}>
        <rect x={-330} y={-250} width={660} height={500} rx={26} fill="#1D1A4A" {...line} />
        <G y={30} s={0.55}>
          <Fear mood="confused" look={Math.sin(frame / 5)} />
        </G>
        <path d="M-400 -240L0 -520L400 -240Z" fill={C.loss} {...line} />
      </G>
      <G x={540} y={mix(-700, 640, fall)} r={mix(-24, -5, fall)}>
        <rect x={-330} y={-420} width={660} height={860} rx={20} fill={C.paper} {...line} />
        <Label y={-320} size={92} fill={C.ink}>
          ELECTRIC
        </Label>
        <Label y={-215} size={120} fill={C.ink}>
          BILL
        </Label>
        <path d="M40 -130L-90 60H0L-40 210L110 0H15Z" fill="#FFD23F" {...line} />
        <Label y={320} size={110} fill={C.ink}>
          $13.13
        </Label>
        <G y={40} r={-16} s={frame < stamp ? 0 : mix(2.6, 1, prog(frame, stamp, stamp + 4))}>
          <rect x={-310} y={-85} width={620} height={170} rx={24} fill="#FFFFFFDD" stroke={C.lossDeep} strokeWidth={20} />
          <Label size={138} fill={C.lossDeep}>
            UNPAID
          </Label>
        </G>
      </G>
    </Stage>
  );
};

const Reveal: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const grow = prog(frame, 6, 46);
  return (
    <Stage bg="#05040F" back={<ellipse cx={540} cy={700} rx={300 + grow * 500} ry={300 + grow * 600} fill="#231A5C" />}>
      <G x={540} y={700} s={mix(0.45, 1.42, grow)} r={Math.sin(frame / 9) * 3}>
        <Fear mood="menace" eyesOnly={frame < 9} talk={mouth(1, frame + from)} />
      </G>
    </Stage>
  );
};

const Laughing: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#7C4DFF" back={<Rays color="#6A3DE8" cx={300} />} zoom={mix(1.18, 1, prog(frame, 0, 8))}>
      <G x={905} y={1010} s={0.6 - 0.08 * prog(frame, 16, 26)}>
        <Fear mood="confused" look={-1} />
      </G>
      <G x={350} y={800} s={1.6} r={Math.sin(frame * 1.1) * 3}>
        <Person body={PJ} hair={HAIR} cap arm={0.36} talk={mouth(2, frame + from)} />
      </G>
      <G x={810} y={350} s={bounce(frame, 16, 9)} r={8}>
        <Label size={200} outline={30} fill="#FFD23F">
          HA!
        </Label>
      </G>
    </Stage>
  );
};

const Blackout: React.FC<{ hit: number }> = ({ hit }) => {
  const frame = useCurrentFrame();
  const after = frame >= hit;
  const walk = prog(frame, 6, hit, Easing.linear);
  return (
    <Stage bg={after ? "#FFD23F" : "#000000"} back={after ? <Rays color="#F5B92E" cx={760} /> : null} panX={shake(frame, hit, 40)}>
      {after ? null : (
        <G x={230} y={880} s={0.9}>
          <circle cx={-40} r={26} fill={C.paper} />
          <circle cx={40} r={26} fill={C.paper} />
          <circle cx={-30} r={11} fill={C.ink} />
          <circle cx={50} r={11} fill={C.ink} />
        </G>
      )}
      <G x={860} y={740} s={after ? 1 : 0}>
        <rect x={-40} y={-700} width={80} height={1500} fill="#8A4B25" {...line} />
      </G>
      <G x={mix(300, 620, walk)} y={620 + Math.sin(frame / 2.4) * 18} s={0.86} r={after ? -14 : Math.sin(frame / 4) * 6}>
        <Fear mood={after ? "dizzy" : "confused"} eyesOnly={!after} look={after ? 0 : Math.sin(frame / 3)} />
      </G>
      <G x={860} y={560} s={1.5}>
        <Impact t={prog(frame, hit, hit + 13, Easing.linear)} color={C.loss} />
      </G>
      {after ? (
        <G x={560} y={280} s={bounce(frame, hit, 7, 260)} r={-10}>
          <Label size={230} outline={34}>
            BONK!
          </Label>
        </G>
      ) : null}
    </Stage>
  );
};

const Looming: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const rise = prog(frame, 0, 22, Easing.out(Easing.cubic));
  return (
    <Stage bg="#120F33" back={<Stars />} zoom={1 + frame * 0.004}>
      <rect x={-300} y={980} width={1700} height={1300} fill="#090721" />
      <G x={540} y={mix(1250, 520, rise)} s={1.5}>
        <Fear mood="menace" talk={mouth(3, frame + from)}>
          <FearArm d="M-250 60Q-420 60 -330 260" hand={[-320, 280]} />
          <FearArm d="M250 60Q420 60 330 260" hand={[320, 280]} />
        </Fear>
      </G>
      <G x={540} y={1010} s={0.62}>
        <Bed lit={false}>
          <G y={30} s={1.1}>
            <Person body={PJ} hair={HAIR} cap mood="flat" />
          </G>
        </Bed>
      </G>
    </Stage>
  );
};

const Great: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={C.accent} back={<Rays color={C.deep} speed={1.5} />} zoom={mix(0.8, 1, bounce(frame, 0, 9))}>
      <G x={500} y={890} s={2.3} r={Math.sin(frame / 4) * 3}>
        <Person body={PJ} hair={HAIR} cap arm={0.95 * bounce(frame, 3)} talk={mouth(4, frame + from)} />
      </G>
    </Stage>
  );
};

const Corridor: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const travel = frame * 15;
  const hop = Math.abs(Math.sin(frame / 3.2)) * 34;
  return (
    <Stage bg="#2B6CB0" zoom={1.03}>
      {new Array(12).fill(0).map((_, i) => (
        <rect key={i} x={((i * 150 - travel) % 1800) + (i * 150 - travel < -300 ? 1800 : 0) - 200} y={-200} width={75} height={1300} fill="#2F78C4" />
      ))}
      <rect x={-300} y={1080} width={1700} height={1200} fill="#173B66" />
      {[0, 1, 2].map((i) => (
        <G key={i} x={420 + i * 620 - travel} y={0}>
          <rect x={-150} y={330} width={300} height={750} rx={10} fill={i === 1 ? C.paper : "#C67A3E"} {...line} />
          <circle cx={105} cy={730} r={18} fill={C.ball} {...line} strokeWidth={8} />
          {i === 1 ? (
            <G y={225}>
              <rect x={-130} y={-75} width={260} height={150} rx={20} fill="#FFD23F" {...line} />
              <Label size={120} fill={C.ink}>
                WC
              </Label>
            </G>
          ) : null}
        </G>
      ))}
      <G x={300} y={830 - hop} s={1.15}>
        <Person body={PJ} hair={HAIR} cap arm={0.42} talk={mouth(4, frame + from)} />
      </G>
      <G x={790} y={780 - Math.abs(Math.cos(frame / 3.2)) * 34} s={0.78}>
        <Fear mood="confused" look={-1}>
          <FearArm d="M-240 110Q-330 160 -370 150" hand={[-380, 145]} />
          <FearArm d="M240 90Q350 60 340 -60" hand={[340, -70]} />
          <G x={340} y={-110} r={10}>
            <rect x={-26} y={-70} width={52} height={130} rx={14} fill={C.loss} {...line} />
            <path d="M-44 -70H44L60 -120H-60Z" fill="#FFD23F" {...line} />
          </G>
        </Fear>
      </G>
    </Stage>
  );
};

const Closet: React.FC<{ open: number }> = ({ open }) => {
  const frame = useCurrentFrame();
  const t = prog(frame, open - 3, open + 7, Easing.out(Easing.back(1.4)));
  return (
    <Stage bg="#E0568B" back={<Rays color="#C9457A" />} zoom={mix(1, 1.1, prog(frame, 0, 40))}>
      <rect x={170} y={180} width={740} height={910} rx={20} fill="#8A4B25" {...line} />
      <rect x={200} y={210} width={680} height={850} fill="#2A1A4F" />
      <rect x={200} y={290} width={680} height={22} fill="#8A4B25" />
      {[260, 330, 760, 830].map((x, i) => (
        <path key={x} d={`M${x - 34} 330L${x} 300L${x + 34} 330V${520 + i * 12}H${x - 34}Z`} fill={[PJ, C.accent, C.ball, C.paper][i]} {...line} strokeWidth={8} />
      ))}
      <ellipse cx={540} cy={1010} rx={250} ry={70} fill={C.loss} {...line} />
      <G x={540} y={760} s={0.76}>
        <Fear mood={frame > open + 5 ? "confused" : "calm"}>
          <G y={-330}>
            <path d="M-90 40Q0 -110 90 40Z" fill={C.accent} {...line} />
          </G>
          <G x={210} y={190}>
            <path d="M-52 -50H52L40 74H-40Z" fill={C.paper} {...line} />
            <path d="M52 -24Q104 -10 46 34" fill="none" {...line} />
          </G>
        </Fear>
      </G>
      <rect x={200 - t * 330} y={210} width={mix(340, 330, t)} height={850} fill="#C67A3E" {...line} />
      <rect x={mix(540, 880, t)} y={210} width={340} height={850} fill="#C67A3E" {...line} />
    </Stage>
  );
};

const Years: React.FC<{ stop: number }> = ({ stop }) => {
  const frame = useCurrentFrame();
  const years = Math.max(1, Math.round(12 * prog(frame, 2, stop, Easing.linear)));
  return (
    <Stage bg={C.paper} back={<Rays color="#E9EEF5" speed={-2} />} panY={shake(frame, stop, 26)}>
      {new Array(16).fill(0).map((_, i) => {
        const t = ((frame * 1.7 + i * 11) % 44) / 44;
        const a = random(`cal${i}`) * Math.PI * 2;
        return (
          <G key={i} x={540 + Math.cos(a) * t * 900} y={600 + Math.sin(a) * t * 900} r={t * 500 * (i % 2 ? 1 : -1)} s={0.4 + t} o={1 - t * 0.6}>
            <rect x={-80} y={-90} width={160} height={180} rx={12} fill={C.paper} {...line} strokeWidth={8} />
            <rect x={-80} y={-90} width={160} height={50} rx={12} fill={C.loss} {...line} strokeWidth={8} />
          </G>
        );
      })}
      <G x={540} y={520} s={1 + 0.2 * bounce(frame, stop, 7, 260)}>
        <Label size={480} outline={44} fill="#FFD23F">
          {years}
        </Label>
      </G>
      <G x={540} y={850} s={bounce(frame, stop, 8, 240)} r={-5}>
        <Label size={230} outline={36} fill={C.loss}>
          YEARS
        </Label>
      </G>
    </Stage>
  );
};

const RentDue: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={C.ball} back={<Rays color="#E0702A" cy={800} />} zoom={mix(1.25, 1, bounce(frame, 0, 11))}>
      <G x={330} y={850} s={1.6}>
        <Person body={PJ} hair={HAIR} cap mood="flat" arm={0.62} talk={mouth(5, frame + from)} />
      </G>
      <G x={760} y={540} r={7 + Math.sin(frame / 3) * 3} s={bounce(frame, 0)}>
        <rect x={-230} y={-290} width={460} height={580} rx={20} fill={C.paper} {...line} />
        <Label y={-190} size={130} fill={C.lossDeep}>
          RENT
        </Label>
        <Label y={-60} size={130} fill={C.lossDeep}>
          DUE
        </Label>
        <path d="M-160 50H160M-160 110H100" stroke={C.ink} strokeWidth={14} strokeLinecap="round" opacity={0.3} />
        <Label y={210} size={82} fill={C.ink}>
          12 YEARS
        </Label>
      </G>
    </Stage>
  );
};

const Confused: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#2E2560" zoom={1 + frame * 0.012}>
      <G x={540} y={680} s={1.55}>
        <Fear mood="confused" look={Math.sin(frame / 4)} talk={mouth(6, frame + from)} />
      </G>
      <G x={900} y={mix(360, 560, prog(frame, 4, 26))}>
        <path d="M0 -80Q56 10 0 40Q-56 10 0 -80Z" fill="#8ED3F5" {...line} />
      </G>
    </Stage>
  );
};

const Foot: React.FC<{ squeeze?: number }> = ({ squeeze = 0 }) => (
  <g>
    <path d="M-60 -520V-60Q-70 60 40 62H210Q280 52 262 -10Q240 -64 110 -84L70 -120V-520Z" fill="#F2C9A1" {...line} transform={`scale(${1 - squeeze * 0.08} 1)`} />
    <path d="M-78 -540H88V-330H-78Z" fill={PJ} {...line} />
    <path d="M214 44V16M178 46V22M144 48V28" {...line} strokeWidth={8} />
  </g>
);

const Grab: React.FC<{ hit: number }> = ({ hit }) => {
  const frame = useCurrentFrame();
  const reach = prog(frame, hit - 9, hit, Easing.in(Easing.cubic));
  return (
    <Stage bg={frame >= hit ? C.loss : "#1D1A4A"} back={frame >= hit ? <Rays color={C.lossDeep} cx={500} cy={760} /> : null} panX={shake(frame, hit, 44)} zoom={mix(1, 1.25, reach)}>
      <rect x={-300} y={930} width={1700} height={1300} fill="#090721" />
      <rect x={620} y={640} width={900} height={130} fill={C.deep} {...line} />
      <G x={470} y={880}>
        <Foot />
      </G>
      <G x={mix(700, 0, reach)}>
        <path d="M1200 1010Q800 1060 560 800" stroke="#7C66E0" strokeWidth={130} fill="none" strokeLinecap="round" />
        <path d="M1200 1010Q800 1060 560 800" stroke="#120E26" strokeWidth={98} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={380} y={690 + i * 44} width={210} height={48} rx={24} fill="#120E26" stroke="#7C66E0" strokeWidth={12} />
        ))}
      </G>
    </Stage>
  );
};

const Spa: React.FC<{ from: number; left: number; crack: number }> = ({ from, left, crack }) => {
  const frame = useCurrentFrame();
  const rub = Math.sin(frame / 2.2);
  const side = prog(frame, left, left + 8);
  return (
    <Stage bg="#BFF0DA" back={<Rays color="#A8E6CB" speed={0.4} />} zoom={mix(0.92, 1.08, prog(frame, 0, 108, Easing.linear))} panX={shake(frame, crack, 20)}>
      {[120, 960].map((x, i) => (
        <G key={x} x={x} y={930}>
          <rect x={-36} y={-110} width={72} height={150} rx={10} fill={C.paper} {...line} />
          <path d={`M0 -190Q${40 + Math.sin(frame / 3 + i) * 10} -130 0 -112Q-40 -130 0 -190Z`} fill={C.ball} {...line} strokeWidth={8} />
        </G>
      ))}
      <rect x={-300} y={970} width={1700} height={1300} fill="#5CBF97" />
      <G x={330} y={560} s={1.15} r={-7}>
        <rect x={-210} y={-250} width={420} height={760} rx={90} fill="#E0568B" {...line} />
        <Person body={C.paper} hair={HAIR} cap arm={0.1} talk={mouth(7, frame + from)} />
        <g fill="#7BD34E" {...line} strokeWidth={8}>
          <circle cx={-33} cy={-142} r={30} />
          <circle cx={33} cy={-142} r={30} />
        </g>
      </G>
      {[0, 1].map((i) => (
        <G key={i} x={600 + i * 60} y={830 + i * 110} s={0.62} r={-62}>
          <Foot squeeze={rub} />
        </G>
      ))}
      <G x={840} y={mix(620, 700, side)} s={0.62}>
        <Fear mood="confused" look={-1}>
          <FearArm d="M-230 120Q-300 200 -330 230" hand={[-330 + rub * 26, 230 + side * 60]} />
          <FearArm d="M150 240Q-60 380 -200 330" hand={[-210 - rub * 26, 330 + side * 60]} />
        </Fear>
      </G>
      <G x={620} y={330} s={bounce(frame, crack, 8, 240) * (1 - prog(frame, crack + 20, crack + 26))} r={-9}>
        <Label size={170} outline={28} fill="#FFD23F">
          CRACK!
        </Label>
      </G>
    </Stage>
  );
};

const Panic: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const reach = prog(frame, 6, 34);
  return (
    <Stage bg="#B3203A" back={<Rays color="#951730" speed={3} />} zoom={1 + frame * 0.004}>
      <G x={870} y={420} s={1.1} r={Math.sin(frame * 1.7) * 2}>
        <rect x={-100} y={-150} width={200} height={300} rx={24} fill={C.paper} {...line} />
        <rect x={-38} y={-70} width={76} height={140} rx={16} fill="#D9DEE8" {...line} />
        <rect x={-28} y={4} width={56} height={56} rx={10} fill={C.accent} />
      </G>
      <G x={430} y={740} s={1.12}>
        <Fear mood="scared" look={1} talk={mouth(8, frame + from)}>
          <FearArm d={`M230 40Q300 -60 ${mix(260, 310, reach)} ${mix(60, -190, reach)}`} hand={[mix(260, 312, reach) + Math.sin(frame * 1.9) * 12, mix(60, -205, reach)]} />
        </Fear>
      </G>
    </Stage>
  );
};

const Scared: React.FC<{ from: number; punch: number }> = ({ from, punch }) => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#0C0A20" zoom={mix(1, 1.35, bounce(frame, punch, 10, 240)) + frame * 0.003} back={<ellipse cx={540} cy={1250} rx={760} ry={560} fill="#FF9A3D" opacity={0.85} />}>
      <G x={540} y={1060} s={3}>
        <Person body={PJ} hair={HAIR} cap talk={mouth(9, frame + from)} />
      </G>
    </Stage>
  );
};

const Twist: React.FC<{ from: number; eyes: number }> = ({ from, eyes }) => {
  const frame = useCurrentFrame();
  const seen = frame >= eyes;
  return (
    <Stage bg="#120F33" zoom={mix(1.16, 0.98, prog(frame, eyes - 6, eyes + 8))} panX={shake(frame, eyes, 14)}>
      <Room lit={false} closet={0} />
      <G x={850} y={600} s={bounce(frame, eyes, 9) * 1.5}>
        <circle r={150} cy={-10} fill="#05040F" />
        <Person body="#05040F" skin="#05040F" hair="#05040F" cap />
        <circle cx={-32} cy={-142} r={24} fill={C.paper} />
        <circle cx={32} cy={-142} r={24} fill={C.paper} />
        <path d="M-50 -96Q0 -40 50 -96Z" fill={C.paper} />
      </G>
      <G x={410} y={800} s={1.1}>
        <Bed lit={false}>
          <G y={-20} s={0.6}>
            <Fear mood="scared" look={seen ? 1 : Math.sin(frame / 4)} talk={mouth(10, frame + from)} />
          </G>
        </Bed>
        <G x={-50} y={170} s={0.8} r={-10 + Math.sin(frame * 2.3) * 2}>
          <circle cx={-50} cy={-86} r={30} fill="#B9733B" {...line} />
          <circle cx={50} cy={-86} r={30} fill="#B9733B" {...line} />
          <circle cy={-40} r={78} fill="#C98B4E" {...line} />
          <circle cx={-26} cy={-50} r={9} fill={C.ink} />
          <circle cx={26} cy={-50} r={9} fill={C.ink} />
          <ellipse cy={-22} rx={14} ry={10} fill={C.ink} />
        </G>
      </G>
    </Stage>
  );
};

const END = 2000;

export const DarkScenes: React.FC = () => {
  const bill = global(0, "it's");
  const laugh = sceneStart(2);
  const black = global(2, "it's");
  const great = sceneStart(4);
  const hall = global(4, "then", 0) + 12;
  const rentScene = sceneStart(5);
  const years = global(5, "for") - 1;
  const due = global(5, "where's") - 2;
  const grab = sceneStart(7);
  const spa = global(7, "perfect") - 2;
  const shots: [string, number, React.ComponentProps<typeof Shot>["enter"], (from: number) => React.ReactNode][] = [
    ["Dormitorio", 0, "cut", (f) => <Opening off={global(0, "dark")} from={f} />],
    ["Factura", bill, "up", (f) => <ElectricBill slam={global(0, "didn't") - f} stamp={global(0, "bill") - f} />],
    ["Aparece la Oscuridad", sceneStart(1), "cut", (f) => <Reveal from={f} />],
    ["Risa", laugh, "zoom", (f) => <Laughing from={f} />],
    ["A ciegas", black, "cut", (f) => <Blackout hit={global(2, "either") - f} />],
    ["Amenaza", sceneStart(3), "down", (f) => <Looming from={f} />],
    ["¡Genial!", great, "zoom", (f) => <Great from={f} />],
    ["Pasillo", hall, "right", (f) => <Corridor from={f} />],
    ["Armario", rentScene, "right", (f) => <Closet open={global(5, "closet") - f} />],
    ["Doce años", years, "zoom", (f) => <Years stop={global(5, "years") - f} />],
    ["Alquiler", due, "right", (f) => <RentDue from={f} />],
    ["¿Alquiler?", sceneStart(6), "cut", (f) => <Confused from={f} />],
    ["Tobillo", grab, "up", (f) => <Grab hit={global(7, "ankle") - f} />],
    ["Spa", spa, "iris", (f) => <Spa from={f} left={global(7, "left") - f} crack={global(7, "killing") - f} />],
    ["Pánico", sceneStart(8), "cut", (f) => <Panic from={f} />],
    ["¿Tienes miedo?", sceneStart(9), "zoom", (f) => <Scared from={f} punch={global(9, "scared") - f} />],
    ["Giro final", sceneStart(10), "iris", (f) => <Twist from={f} eyes={global(10, "with") - f} />],
  ];
  return (
    <>
      {shots.map(([name, from, enter, render], i) => (
        <Shot key={name} name={name} from={from} to={shots[i + 1]?.[1] ?? END} enter={enter}>
          {render(from)}
        </Shot>
      ))}
    </>
  );
};
