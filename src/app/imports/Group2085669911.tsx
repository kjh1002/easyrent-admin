import svgPaths from "./svg-1gdbnbe3zj";

function Group() {
  return (
    <div className="absolute left-0 size-[290px] top-0">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 290 290">
        <g id="Group 2085669902">
          <rect fill="var(--fill-0, #335FFF)" height="290" id="Rectangle 161124465" rx="57" width="290" />
          <g id="Mask group">
            <mask height="290" id="mask0_1_92" maskUnits="userSpaceOnUse" style={{ maskType: "alpha" }} width="290" x="0" y="0">
              <rect fill="var(--fill-0, #335FFF)" height="290" id="Rectangle 161124363" rx="57" width="290" />
            </mask>
            <g mask="url(#mask0_1_92)">
              <path d={svgPaths.p3d646500} fill="var(--fill-0, white)" fillOpacity="0.1" id="z" />
            </g>
          </g>
          <path d={svgPaths.p3ad87180} fill="var(--fill-0, white)" id="Union" />
        </g>
      </svg>
    </div>
  );
}

export default function Group1() {
  return (
    <div className="relative size-full">
      <Group />
      <div className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-['Pretendard:Bold',sans-serif] h-[52px] justify-center leading-[0] left-[202px] not-italic text-[40px] text-center text-white top-[227px] w-[126px]">
        <p className="leading-[normal] whitespace-pre-wrap">Admin</p>
      </div>
    </div>
  );
}