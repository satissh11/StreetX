export default function DayScene() {
  return <section className="day-scene" aria-label="StreetX studio, a cinematic cityscape from dawn to night">
    <svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="city" x2="0" y2="1"><stop stopColor="#596166"/><stop offset="1" stopColor="#252c30"/></linearGradient>
        <linearGradient id="street" x2="0" y2="1"><stop stopColor="#586064"/><stop offset="1" stopColor="#252b30"/></linearGradient>
        <radialGradient id="sun-glow"><stop stopColor="#fff6cf" stopOpacity=".95"/><stop offset=".25" stopColor="#ffca79" stopOpacity=".6"/><stop offset="1" stopColor="#ffb85d" stopOpacity="0"/></radialGradient>
        <pattern id="windows" width="17" height="19" patternUnits="userSpaceOnUse"><rect x="4" y="4" width="5" height="8" fill="#e7bc78" opacity=".45"/></pattern>
        <radialGradient id="haze"><stop stopColor="#ffe1b0" stopOpacity=".45"/><stop offset="1" stopColor="#ffe1b0" stopOpacity="0"/></radialGradient>
        <linearGradient id="road-shade" x2="0" y2="1"><stop stopColor="#141b22" stopOpacity=".55"/><stop offset=".25" stopColor="#141b22" stopOpacity="0"/><stop offset="1" stopColor="#141b22" stopOpacity=".2"/></linearGradient>
        <filter id="soft-glint"><feGaussianBlur stdDeviation="3"/></filter>
      </defs>
      <g className="scene-sun"><circle cx="0" cy="0" r="85" fill="url(#sun-glow)"/><circle r="15" fill="#fff0c4"/></g>
      <path d="M0 139V91h48V72h55v39h34V66h67v38h35V82h55v30h43V61h38v-9h12v9h30v42h49V78h64v35h38V88h41v30h38V73h54v-9h9v9h41v43h36V90h58v23h42V68h66v36h32V83h61v30h37V73h57v40h45V88h59v51Z" fill="url(#city)"/>
      <path d="M0 139V91h48V72h55v39h34V66h67v38h35V82h55v30h43V61h38v-9h12v9h30v42h49V78h64v35h38V88h41v30h38V73h54v-9h9v9h41v43h36V90h58v23h42V68h66v36h32V83h61v30h37V73h57v40h45V88h59v51Z" fill="url(#windows)" className="scene-windows"/>
      <path d="M0 139H1200V240H0Z" fill="url(#street)"/>
      <path d="M0 139H1200V240H0Z" fill="url(#road-shade)"/>
      <ellipse cx="780" cy="132" rx="330" ry="24" fill="url(#haze)" className="scene-haze"/>
      <g stroke="#bbc0bb" strokeOpacity=".3" fill="none"><path d="M0 166h1200M0 206h1200M180 240l340-101m500 101L680 139"/></g>
      <g className="scene-reflections" fill="#eab66d" opacity=".28">
        <ellipse cx="790" cy="150" rx="68" ry="2"/><ellipse cx="810" cy="162" rx="48" ry="2.5"/>
        <ellipse cx="775" cy="178" rx="85" ry="3"/><ellipse cx="820" cy="201" rx="105" ry="4"/>
      </g>
      <g className="scene-reflections" fill="#ffdc9c" filter="url(#soft-glint)" opacity=".2">
        <ellipse cx="810" cy="163" rx="55" ry="4"/><ellipse cx="790" cy="195" rx="100" ry="5"/>
      </g>
      <g className="scene-dust" fill="#ffe1a4" opacity=".45">
        {Array.from({length:28},(_,i)=><circle key={i} cx={(i*137+43)%1200} cy={35+(i*29)%108} r={i%3===0?1.3:.7}/>)}
      </g>
    </svg>
  </section>;
}
