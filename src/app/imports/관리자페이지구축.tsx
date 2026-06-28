import svgPaths from "./svg-3tu8bwucob";

function Heading() {
  return (
    <div className="h-[28px] relative shrink-0 w-full" data-name="Heading 1">
      <p className="absolute font-['Inter:Bold','Noto_Sans_KR:Bold',sans-serif] font-bold leading-[28px] left-0 not-italic text-[#101828] text-[20px] top-0 tracking-[-0.4492px]">제때</p>
    </div>
  );
}

function Paragraph() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px">관리자</p>
    </div>
  );
}

function Container2() {
  return (
    <div className="absolute content-stretch flex flex-col h-[44px] items-start left-[60px] top-[2px] w-[34.602px]" data-name="Container">
      <Heading />
      <Paragraph />
    </div>
  );
}

function Icon() {
  return (
    <div className="absolute left-0 size-[48px] top-0" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 48 48">
        <g clipPath="url(#clip0_1_970)" id="Icon">
          <path d={svgPaths.pb3c6400} fill="var(--fill-0, #335FFF)" id="Vector" />
          <path d={svgPaths.p75a5900} fill="var(--fill-0, white)" id="Vector_2" />
        </g>
        <defs>
          <clipPath id="clip0_1_970">
            <rect fill="white" height="48" width="48" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Container3() {
  return (
    <div className="absolute bg-[#155dfc] left-0 overflow-clip rounded-[14px] size-[48px] top-0" data-name="Container">
      <Icon />
    </div>
  );
}

function Container1() {
  return (
    <div className="h-[48px] relative shrink-0 w-full" data-name="Container">
      <Container2 />
      <Container3 />
    </div>
  );
}

function Container() {
  return (
    <div className="h-[97px] relative shrink-0 w-[255px]" data-name="Container">
      <div aria-hidden="true" className="absolute border-[#e5e7eb] border-b border-solid inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-px pt-[24px] px-[24px] relative size-full">
        <Container1 />
      </div>
    </div>
  );
}

function Icon1() {
  return (
    <div className="relative shrink-0 size-[20px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="Icon">
          <path d={svgPaths.p1fc96a00} id="Vector" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p33089d00} id="Vector_2" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p49cfa80} id="Vector_3" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p1cfbf300} id="Vector_4" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
      </svg>
    </div>
  );
}

function Text() {
  return (
    <div className="h-[24px] relative shrink-0 w-[55.367px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[24px] left-[28px] not-italic text-[#364153] text-[16px] text-center top-[-0.5px] tracking-[-0.3125px]">대시보드</p>
      </div>
    </div>
  );
}

function Button() {
  return (
    <div className="h-[48px] relative rounded-[10px] shrink-0 w-full" data-name="Button">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex gap-[12px] items-center pl-[16px] relative size-full">
          <Icon1 />
          <Text />
        </div>
      </div>
    </div>
  );
}

function Icon2() {
  return (
    <div className="relative shrink-0 size-[20px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="Icon">
          <path d={svgPaths.p31172880} id="Vector" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p3abdf300} id="Vector_2" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p12751280} id="Vector_3" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
      </svg>
    </div>
  );
}

function Text1() {
  return (
    <div className="h-[24px] relative shrink-0 w-[73.266px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[24px] left-[37.5px] not-italic text-[#155dfc] text-[16px] text-center top-[-0.5px] tracking-[-0.3125px]">계약서 검수</p>
      </div>
    </div>
  );
}

function Button1() {
  return (
    <div className="bg-[#eff6ff] h-[48px] relative rounded-[10px] shrink-0 w-full" data-name="Button">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex gap-[12px] items-center pl-[16px] relative size-full">
          <Icon2 />
          <Text1 />
        </div>
      </div>
    </div>
  );
}

function Icon3() {
  return (
    <div className="relative shrink-0 size-[20px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="Icon">
          <path d={svgPaths.p25397b80} id="Vector" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p18e6a68} id="Vector_2" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p2241fff0} id="Vector_3" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p2c4f400} id="Vector_4" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
      </svg>
    </div>
  );
}

function Text2() {
  return (
    <div className="h-[24px] relative shrink-0 w-[59.555px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[24px] left-[30.5px] not-italic text-[#364153] text-[16px] text-center top-[-0.5px] tracking-[-0.3125px]">회원 관리</p>
      </div>
    </div>
  );
}

function Button2() {
  return (
    <div className="h-[48px] relative rounded-[10px] shrink-0 w-full" data-name="Button">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex gap-[12px] items-center pl-[16px] relative size-full">
          <Icon3 />
          <Text2 />
        </div>
      </div>
    </div>
  );
}

function Icon4() {
  return (
    <div className="relative shrink-0 size-[20px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="Icon">
          <path d={svgPaths.p1cf7de80} id="Vector" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.pfa00e00} id="Vector_2" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d="M10 14.5833V5.41667" id="Vector_3" stroke="var(--stroke-0, #364153)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
      </svg>
    </div>
  );
}

function Text3() {
  return (
    <div className="h-[24px] relative shrink-0 w-[59.555px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[24px] left-[30.5px] not-italic text-[#364153] text-[16px] text-center top-[-0.5px] tracking-[-0.3125px]">거래 내역</p>
      </div>
    </div>
  );
}

function Button3() {
  return (
    <div className="h-[48px] relative rounded-[10px] shrink-0 w-full" data-name="Button">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex gap-[12px] items-center pl-[16px] relative size-full">
          <Icon4 />
          <Text3 />
        </div>
      </div>
    </div>
  );
}

function Container4() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] h-[204px] items-start relative shrink-0 w-full" data-name="Container">
      <Button />
      <Button1 />
      <Button2 />
      <Button3 />
    </div>
  );
}

function Navigation() {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative w-[255px]" data-name="Navigation">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start overflow-clip pt-[16px] px-[16px] relative rounded-[inherit] size-full">
        <Container4 />
      </div>
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-[111.58px] not-italic text-[#6a7282] text-[12px] text-center top-px">© 2026 제때</p>
    </div>
  );
}

function Container5() {
  return (
    <div className="h-[49px] relative shrink-0 w-[255px]" data-name="Container">
      <div aria-hidden="true" className="absolute border-[#e5e7eb] border-solid border-t inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[17px] px-[16px] relative size-full">
        <Paragraph1 />
      </div>
    </div>
  );
}

function Sidebar() {
  return (
    <div className="bg-white h-[982px] relative shrink-0 w-[256px]" data-name="Sidebar">
      <div aria-hidden="true" className="absolute border-[#e5e7eb] border-r border-solid inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-px relative size-full">
        <Container />
        <Navigation />
        <Container5 />
      </div>
    </div>
  );
}

function Heading1() {
  return (
    <div className="flex-[1_0_0] h-[28px] min-h-px min-w-px relative" data-name="Heading 2">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['Inter:Semi_Bold','Noto_Sans_KR:Bold',sans-serif] font-semibold leading-[28px] left-0 not-italic text-[#101828] text-[18px] top-0 tracking-[-0.4395px]">관리자 페이지</p>
      </div>
    </div>
  );
}

function Container7() {
  return (
    <div className="h-[28px] relative shrink-0 w-[97.711px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
        <Heading1 />
      </div>
    </div>
  );
}

function Icon5() {
  return (
    <div className="absolute left-[8px] size-[20px] top-[8px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="Icon">
          <path d={svgPaths.p31962400} id="Vector" stroke="var(--stroke-0, #4A5565)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p1f3d9f80} id="Vector_2" stroke="var(--stroke-0, #4A5565)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
      </svg>
    </div>
  );
}

function Text4() {
  return <div className="absolute bg-[#fb2c36] left-[24px] rounded-[16777200px] size-[8px] top-[4px]" data-name="Text" />;
}

function Button4() {
  return (
    <div className="absolute left-0 rounded-[10px] size-[36px] top-[6px]" data-name="Button">
      <Icon5 />
      <Text4 />
    </div>
  );
}

function Icon6() {
  return (
    <div className="relative shrink-0 size-[20px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="Icon">
          <path d={svgPaths.p1beb9580} id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.p32ab0300} id="Vector_2" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
      </svg>
    </div>
  );
}

function Container9() {
  return (
    <div className="bg-[#155dfc] relative rounded-[16777200px] shrink-0 size-[32px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
        <Icon6 />
      </div>
    </div>
  );
}

function Text5() {
  return (
    <div className="flex-[1_0_0] h-[20px] min-h-px min-w-px relative" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-[18.5px] not-italic text-[#101828] text-[14px] text-center top-[0.5px] tracking-[-0.1504px]">관리자</p>
      </div>
    </div>
  );
}

function Icon7() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d="M4 6L8 10L12 6" id="Vector" stroke="var(--stroke-0, #4A5565)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
        </g>
      </svg>
    </div>
  );
}

function Button5() {
  return (
    <div className="absolute content-stretch flex gap-[12px] h-[48px] items-center left-[52px] px-[12px] rounded-[10px] top-0 w-[132.336px]" data-name="Button">
      <Container9 />
      <Text5 />
      <Icon7 />
    </div>
  );
}

function Container8() {
  return (
    <div className="h-[48px] relative shrink-0 w-[184.336px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <Button4 />
        <Button5 />
      </div>
    </div>
  );
}

function Header() {
  return (
    <div className="bg-white h-[64px] relative shrink-0 w-[1074px]" data-name="Header">
      <div aria-hidden="true" className="absolute border-[#e5e7eb] border-b border-solid inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-between pb-px px-[24px] relative size-full">
        <Container7 />
        <Container8 />
      </div>
    </div>
  );
}

function Heading2() {
  return (
    <div className="h-[32px] relative shrink-0 w-full" data-name="Heading 1">
      <p className="absolute font-['Inter:Bold','Noto_Sans_KR:Bold',sans-serif] font-bold leading-[32px] left-0 not-italic text-[#101828] text-[24px] top-0 tracking-[0.0703px]">계약서 검수</p>
    </div>
  );
}

function Paragraph2() {
  return (
    <div className="h-[24px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[24px] left-0 not-italic text-[#4a5565] text-[16px] top-[-0.5px] tracking-[-0.3125px]">회원이 제출한 임대차 계약서를 심사하고 승인합니다</p>
    </div>
  );
}

function Container10() {
  return (
    <div className="content-stretch flex flex-col gap-[8px] h-[64px] items-start relative shrink-0 w-full" data-name="Container">
      <Heading2 />
      <Paragraph2 />
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#4a5565] text-[14px] top-[0.5px] tracking-[-0.1504px]">검수 대기</p>
    </div>
  );
}

function Paragraph4() {
  return (
    <div className="h-[32px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Inter:Bold','Noto_Sans_KR:Bold',sans-serif] font-bold leading-[32px] left-0 not-italic text-[#d08700] text-[24px] top-0 tracking-[0.0703px] w-[36px] whitespace-pre-wrap">5건</p>
    </div>
  );
}

function Container14() {
  return (
    <div className="h-[56px] relative shrink-0 w-[52.234px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-start relative size-full">
        <Paragraph3 />
        <Paragraph4 />
      </div>
    </div>
  );
}

function Icon8() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d="M12 6V12L16 14" id="Vector" stroke="var(--stroke-0, #D08700)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d={svgPaths.pace200} id="Vector_2" stroke="var(--stroke-0, #D08700)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Container15() {
  return (
    <div className="bg-[#fef9c2] relative rounded-[16777200px] shrink-0 size-[48px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
        <Icon8 />
      </div>
    </div>
  );
}

function Container13() {
  return (
    <div className="content-stretch flex h-[56px] items-center justify-between relative shrink-0 w-full" data-name="Container">
      <Container14 />
      <Container15 />
    </div>
  );
}

function Container12() {
  return (
    <div className="absolute bg-white content-stretch flex flex-col h-[106px] items-start left-0 pb-px pt-[25px] px-[25px] rounded-[14px] top-0 w-[326.328px]" data-name="Container">
      <div aria-hidden="true" className="absolute border border-[#e5e7eb] border-solid inset-0 pointer-events-none rounded-[14px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_0px_rgba(0,0,0,0.1)]" />
      <Container13 />
    </div>
  );
}

function Paragraph5() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#4a5565] text-[14px] top-[0.5px] tracking-[-0.1504px]">승인 완료</p>
    </div>
  );
}

function Paragraph6() {
  return (
    <div className="h-[32px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Inter:Bold','Noto_Sans_KR:Bold',sans-serif] font-bold leading-[32px] left-0 not-italic text-[#00a63e] text-[24px] top-0 tracking-[0.0703px] w-[37px] whitespace-pre-wrap">3건</p>
    </div>
  );
}

function Container18() {
  return (
    <div className="h-[56px] relative shrink-0 w-[52.234px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-start relative size-full">
        <Paragraph5 />
        <Paragraph6 />
      </div>
    </div>
  );
}

function Icon9() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d={svgPaths.p1f023100} id="Vector" stroke="var(--stroke-0, #00A63E)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d="M9 11L12 14L22 4" id="Vector_2" stroke="var(--stroke-0, #00A63E)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Container19() {
  return (
    <div className="bg-[#dcfce7] relative rounded-[16777200px] shrink-0 size-[48px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
        <Icon9 />
      </div>
    </div>
  );
}

function Container17() {
  return (
    <div className="content-stretch flex h-[56px] items-center justify-between relative shrink-0 w-full" data-name="Container">
      <Container18 />
      <Container19 />
    </div>
  );
}

function Container16() {
  return (
    <div className="absolute bg-white content-stretch flex flex-col h-[106px] items-start left-[342.33px] pb-px pt-[25px] px-[25px] rounded-[14px] top-0 w-[326.336px]" data-name="Container">
      <div aria-hidden="true" className="absolute border border-[#e5e7eb] border-solid inset-0 pointer-events-none rounded-[14px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_0px_rgba(0,0,0,0.1)]" />
      <Container17 />
    </div>
  );
}

function Paragraph7() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#4a5565] text-[14px] top-[0.5px] tracking-[-0.1504px]">반려</p>
    </div>
  );
}

function Paragraph8() {
  return (
    <div className="h-[32px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Inter:Bold','Noto_Sans_KR:Bold',sans-serif] font-bold leading-[32px] left-0 not-italic text-[#e7000b] text-[24px] top-0 tracking-[0.0703px] w-[36px] whitespace-pre-wrap">2건</p>
    </div>
  );
}

function Container22() {
  return (
    <div className="h-[56px] relative shrink-0 w-[35.484px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-start relative size-full">
        <Paragraph7 />
        <Paragraph8 />
      </div>
    </div>
  );
}

function Icon10() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d={svgPaths.pace200} id="Vector" stroke="var(--stroke-0, #E7000B)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d="M15 9L9 15" id="Vector_2" stroke="var(--stroke-0, #E7000B)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d="M9 9L15 15" id="Vector_3" stroke="var(--stroke-0, #E7000B)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Container23() {
  return (
    <div className="bg-[#ffe2e2] relative rounded-[16777200px] shrink-0 size-[48px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
        <Icon10 />
      </div>
    </div>
  );
}

function Container21() {
  return (
    <div className="content-stretch flex h-[56px] items-center justify-between relative shrink-0 w-full" data-name="Container">
      <Container22 />
      <Container23 />
    </div>
  );
}

function Container20() {
  return (
    <div className="absolute bg-white content-stretch flex flex-col h-[106px] items-start left-[684.66px] pb-px pt-[25px] px-[25px] rounded-[14px] top-0 w-[326.336px]" data-name="Container">
      <div aria-hidden="true" className="absolute border border-[#e5e7eb] border-solid inset-0 pointer-events-none rounded-[14px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_0px_rgba(0,0,0,0.1)]" />
      <Container21 />
    </div>
  );
}

function Container11() {
  return (
    <div className="h-[106px] relative shrink-0 w-full" data-name="Container">
      <Container12 />
      <Container16 />
      <Container20 />
    </div>
  );
}

function Icon11() {
  return (
    <div className="absolute left-[24px] size-[16px] top-[15px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d="M8 10V2" id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
          <path d={svgPaths.p23ad1400} id="Vector_2" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
          <path d={svgPaths.p19411800} id="Vector_3" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
        </g>
      </svg>
    </div>
  );
}

function Button6() {
  return (
    <div className="absolute bg-[#00a63e] h-[46px] left-[801.77px] rounded-[10px] top-0 w-[159.234px]" data-name="Button">
      <Icon11 />
      <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[24px] left-[92.5px] not-italic text-[16px] text-center text-white top-[10.5px] tracking-[-0.3125px]">엑셀 다운로드</p>
    </div>
  );
}

function TextInput() {
  return (
    <div className="absolute h-[46px] left-0 rounded-[10px] top-0 w-[785.766px]" data-name="Text Input">
      <div className="content-stretch flex items-center overflow-clip pl-[40px] pr-[16px] py-[10px] relative rounded-[inherit] size-full">
        <p className="font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[16px] text-[rgba(10,10,10,0.5)] tracking-[-0.3125px]">회원코드, 이름, 주소로 검색...</p>
      </div>
      <div aria-hidden="true" className="absolute border border-[#d1d5dc] border-solid inset-0 pointer-events-none rounded-[10px]" />
    </div>
  );
}

function Icon12() {
  return (
    <div className="absolute left-[12px] size-[20px] top-[13px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="Icon">
          <path d="M17.5 17.5L13.8833 13.8833" id="Vector" stroke="var(--stroke-0, #99A1AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d={svgPaths.pcddfd00} id="Vector_2" stroke="var(--stroke-0, #99A1AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
      </svg>
    </div>
  );
}

function Container27() {
  return (
    <div className="absolute h-[46px] left-0 top-0 w-[785.766px]" data-name="Container">
      <TextInput />
      <Icon12 />
    </div>
  );
}

function Container26() {
  return (
    <div className="h-[46px] relative shrink-0 w-full" data-name="Container">
      <Button6 />
      <Container27 />
    </div>
  );
}

function Button7() {
  return (
    <div className="bg-[#f3f4f6] h-[36px] relative rounded-[10px] shrink-0 w-[86.219px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-[43.5px] not-italic text-[#364153] text-[14px] text-center top-[8.5px] tracking-[-0.1504px] w-[55px] whitespace-pre-wrap">전체 (10)</p>
      </div>
    </div>
  );
}

function Button8() {
  return (
    <div className="bg-[#d08700] h-[36px] relative rounded-[10px] shrink-0 w-[103.672px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-[52px] not-italic text-[14px] text-center text-white top-[8.5px] tracking-[-0.1504px] w-[72px] whitespace-pre-wrap">검수대기 (5)</p>
      </div>
    </div>
  );
}

function Button9() {
  return (
    <div className="bg-[#f3f4f6] h-[36px] relative rounded-[10px] shrink-0 w-[79.555px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-[40px] not-italic text-[#364153] text-[14px] text-center top-[8.5px] tracking-[-0.1504px] w-[48px] whitespace-pre-wrap">승인 (3)</p>
      </div>
    </div>
  );
}

function Button10() {
  return (
    <div className="bg-[#f3f4f6] h-[36px] relative rounded-[10px] shrink-0 w-[79.211px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-[40px] not-italic text-[#364153] text-[14px] text-center top-[8.5px] tracking-[-0.1504px] w-[48px] whitespace-pre-wrap">반려 (2)</p>
      </div>
    </div>
  );
}

function Container28() {
  return (
    <div className="content-stretch flex gap-[8px] h-[36px] items-start relative shrink-0 w-full" data-name="Container">
      <Button7 />
      <Button8 />
      <Button9 />
      <Button10 />
    </div>
  );
}

function Container25() {
  return (
    <div className="h-[147px] relative shrink-0 w-full" data-name="Container">
      <div aria-hidden="true" className="absolute border-[#e5e7eb] border-b border-solid inset-0 pointer-events-none" />
      <div className="content-stretch flex flex-col gap-[16px] items-start pb-px pt-[24px] px-[24px] relative size-full">
        <Container26 />
        <Container28 />
      </div>
    </div>
  );
}

function HeaderCell() {
  return (
    <div className="absolute h-[48.5px] left-0 top-0 w-[176.086px]" data-name="Header Cell">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-[24px] not-italic text-[#6a7282] text-[12px] top-[17px] tracking-[0.6px] uppercase">제출 정보</p>
    </div>
  );
}

function HeaderCell1() {
  return (
    <div className="absolute h-[48.5px] left-[176.09px] top-0 w-[120.203px]" data-name="Header Cell">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-[24px] not-italic text-[#6a7282] text-[12px] top-[17px] tracking-[0.6px] uppercase">회원</p>
    </div>
  );
}

function HeaderCell2() {
  return (
    <div className="absolute h-[48.5px] left-[296.29px] top-0 w-[301.094px]" data-name="Header Cell">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-[24px] not-italic text-[#6a7282] text-[12px] top-[17px] tracking-[0.6px] uppercase">계약 정보</p>
    </div>
  );
}

function HeaderCell3() {
  return (
    <div className="absolute h-[48.5px] left-[597.38px] top-0 w-[169.32px]" data-name="Header Cell">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-[24px] not-italic text-[#6a7282] text-[12px] top-[17px] tracking-[0.6px] uppercase">금액</p>
    </div>
  );
}

function HeaderCell4() {
  return (
    <div className="absolute h-[48.5px] left-[766.7px] top-0 w-[106.086px]" data-name="Header Cell">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-[24px] not-italic text-[#6a7282] text-[12px] top-[17px] tracking-[0.6px] uppercase">상태</p>
    </div>
  );
}

function HeaderCell5() {
  return (
    <div className="absolute h-[48.5px] left-[872.79px] top-0 w-[136.211px]" data-name="Header Cell">
      <p className="-translate-x-1/2 absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-[68.63px] not-italic text-[#6a7282] text-[12px] text-center top-[17px] tracking-[0.6px] uppercase">관리</p>
    </div>
  );
}

function TableRow() {
  return (
    <div className="absolute h-[48.5px] left-0 top-0 w-[1009px]" data-name="Table Row">
      <HeaderCell />
      <HeaderCell1 />
      <HeaderCell2 />
      <HeaderCell3 />
      <HeaderCell4 />
      <HeaderCell5 />
    </div>
  );
}

function TableHeader() {
  return (
    <div className="absolute bg-[#f9fafb] border-[#e5e7eb] border-b border-solid h-[48.5px] left-0 top-0 w-[1009px]" data-name="Table Header">
      <TableRow />
    </div>
  );
}

function Container30() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[79px] whitespace-pre-wrap">2024-03-15 13:00:00</p>
    </div>
  );
}

function Container31() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px">계약연장확인서</p>
    </div>
  );
}

function Container29() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[60px] items-start left-[24px] top-[16.5px] w-[128.086px]" data-name="Container">
      <Container30 />
      <Container31 />
    </div>
  );
}

function TableCell() {
  return (
    <div className="absolute h-[93px] left-0 top-0 w-[176.086px]" data-name="Table Cell">
      <Container29 />
    </div>
  );
}

function Container33() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px]">최서연</p>
    </div>
  );
}

function Container34() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#6a7282] text-[14px] top-[0.5px] tracking-[-0.1504px]">M2024004</p>
    </div>
  );
}

function Container32() {
  return (
    <div className="absolute content-stretch flex flex-col h-[40px] items-start left-[24px] top-[26.5px] w-[72.203px]" data-name="Container">
      <Container33 />
      <Container34 />
    </div>
  );
}

function TableCell1() {
  return (
    <div className="absolute h-[93px] left-[176.09px] top-0 w-[120.203px]" data-name="Table Cell">
      <Container32 />
    </div>
  );
}

function Container36() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px]">서울특별시 마포구 월드컵북로 400, 1505호</p>
    </div>
  );
}

function Container37() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[149px] whitespace-pre-wrap">임대인: 김태수 / 임차인: 최서연</p>
    </div>
  );
}

function Container38() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[153px] whitespace-pre-wrap">2024-04-01 ~ 2026-03-31</p>
    </div>
  );
}

function Container35() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[56px] items-start left-[24px] top-[18.5px] w-[253.094px]" data-name="Container">
      <Container36 />
      <Container37 />
      <Container38 />
    </div>
  );
}

function TableCell2() {
  return (
    <div className="absolute h-[93px] left-[296.29px] top-0 w-[301.094px]" data-name="Table Cell">
      <Container35 />
    </div>
  );
}

function Container40() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[117px] whitespace-pre-wrap">보증금: 12,000,000원</p>
    </div>
  );
}

function Container41() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[99px] whitespace-pre-wrap">월세: 550,000원</p>
    </div>
  );
}

function Container39() {
  return (
    <div className="absolute content-stretch flex flex-col h-[60px] items-start left-[24px] top-[16.5px] w-[121.32px]" data-name="Container">
      <Container40 />
      <Container41 />
    </div>
  );
}

function TableCell3() {
  return (
    <div className="absolute h-[93px] left-[597.38px] top-0 w-[169.32px]" data-name="Table Cell">
      <Container39 />
    </div>
  );
}

function Text6() {
  return (
    <div className="absolute bg-[#fef9c2] h-[46px] left-[24px] rounded-[16777200px] top-[25px] w-[43.141px]" data-name="Text">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-0 not-italic text-[#894b00] text-[12px] top-[4px] w-[44px] whitespace-pre-wrap">검수대기</p>
    </div>
  );
}

function TableCell4() {
  return (
    <div className="absolute h-[93px] left-[766.7px] top-0 w-[106.086px]" data-name="Table Cell">
      <Text6 />
    </div>
  );
}

function Icon13() {
  return (
    <div className="absolute h-[16px] left-[12px] top-[18px] w-[14.453px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.4531 16">
        <g id="Icon">
          <path d={svgPaths.p130f000} id="Vector" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
          <path d={svgPaths.p34f7ba20} id="Vector_2" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
        </g>
      </svg>
    </div>
  );
}

function Button11() {
  return (
    <div className="absolute h-[52px] left-[24px] rounded-[10px] top-[20.5px] w-[88.211px]" data-name="Button">
      <Icon13 />
      <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-[54.66px] not-italic text-[#155dfc] text-[14px] text-center top-[6.5px] tracking-[-0.1504px] w-[37px] whitespace-pre-wrap">상세보기</p>
    </div>
  );
}

function TableCell5() {
  return (
    <div className="absolute h-[93px] left-[872.79px] top-0 w-[136.211px]" data-name="Table Cell">
      <Button11 />
    </div>
  );
}

function TableRow1() {
  return (
    <div className="absolute border-[#e5e7eb] border-b border-solid h-[93px] left-0 top-0 w-[1009px]" data-name="Table Row">
      <TableCell />
      <TableCell1 />
      <TableCell2 />
      <TableCell3 />
      <TableCell4 />
      <TableCell5 />
    </div>
  );
}

function Container43() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[82px] whitespace-pre-wrap">2024-03-05 09:15:00</p>
    </div>
  );
}

function Container44() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px">계약연장확인서</p>
    </div>
  );
}

function Container42() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[60px] items-start left-[24px] top-[16.5px] w-[128.086px]" data-name="Container">
      <Container43 />
      <Container44 />
    </div>
  );
}

function TableCell6() {
  return (
    <div className="absolute h-[93px] left-0 top-0 w-[176.086px]" data-name="Table Cell">
      <Container42 />
    </div>
  );
}

function Container46() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px]">한예슬</p>
    </div>
  );
}

function Container47() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#6a7282] text-[14px] top-[0.5px] tracking-[-0.1504px]">M2024008</p>
    </div>
  );
}

function Container45() {
  return (
    <div className="absolute content-stretch flex flex-col h-[40px] items-start left-[24px] top-[26.5px] w-[72.203px]" data-name="Container">
      <Container46 />
      <Container47 />
    </div>
  );
}

function TableCell7() {
  return (
    <div className="absolute h-[93px] left-[176.09px] top-0 w-[120.203px]" data-name="Table Cell">
      <Container45 />
    </div>
  );
}

function Container49() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px]">서울특별시 성동구 성수동1가 13-10, 202호</p>
    </div>
  );
}

function Container50() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[149px] whitespace-pre-wrap">임대인: 정수진 / 임차인: 한예슬</p>
    </div>
  );
}

function Container51() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[155px] whitespace-pre-wrap">2024-03-20 ~ 2025-03-19</p>
    </div>
  );
}

function Container48() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[56px] items-start left-[24px] top-[18.5px] w-[253.094px]" data-name="Container">
      <Container49 />
      <Container50 />
      <Container51 />
    </div>
  );
}

function TableCell8() {
  return (
    <div className="absolute h-[93px] left-[296.29px] top-0 w-[301.094px]" data-name="Table Cell">
      <Container48 />
    </div>
  );
}

function Container53() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[111px] whitespace-pre-wrap">보증금: 8,000,000원</p>
    </div>
  );
}

function Container54() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[100px] whitespace-pre-wrap">월세: 450,000원</p>
    </div>
  );
}

function Container52() {
  return (
    <div className="absolute content-stretch flex flex-col h-[60px] items-start left-[24px] top-[16.5px] w-[121.32px]" data-name="Container">
      <Container53 />
      <Container54 />
    </div>
  );
}

function TableCell9() {
  return (
    <div className="absolute h-[93px] left-[597.38px] top-0 w-[169.32px]" data-name="Table Cell">
      <Container52 />
    </div>
  );
}

function Text7() {
  return (
    <div className="absolute bg-[#fef9c2] h-[46px] left-[24px] rounded-[16777200px] top-[25px] w-[43.141px]" data-name="Text">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-0 not-italic text-[#894b00] text-[12px] top-[4px] w-[44px] whitespace-pre-wrap">검수대기</p>
    </div>
  );
}

function TableCell10() {
  return (
    <div className="absolute h-[93px] left-[766.7px] top-0 w-[106.086px]" data-name="Table Cell">
      <Text7 />
    </div>
  );
}

function Icon14() {
  return (
    <div className="absolute h-[16px] left-[12px] top-[18px] w-[14.453px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.4531 16">
        <g id="Icon">
          <path d={svgPaths.p130f000} id="Vector" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
          <path d={svgPaths.p34f7ba20} id="Vector_2" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
        </g>
      </svg>
    </div>
  );
}

function Button12() {
  return (
    <div className="absolute h-[52px] left-[24px] rounded-[10px] top-[20.5px] w-[88.211px]" data-name="Button">
      <Icon14 />
      <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-[54.66px] not-italic text-[#155dfc] text-[14px] text-center top-[6.5px] tracking-[-0.1504px] w-[37px] whitespace-pre-wrap">상세보기</p>
    </div>
  );
}

function TableCell11() {
  return (
    <div className="absolute h-[93px] left-[872.79px] top-0 w-[136.211px]" data-name="Table Cell">
      <Button12 />
    </div>
  );
}

function TableRow2() {
  return (
    <div className="absolute border-[#e5e7eb] border-b border-solid h-[93px] left-0 top-[93px] w-[1009px]" data-name="Table Row">
      <TableCell6 />
      <TableCell7 />
      <TableCell8 />
      <TableCell9 />
      <TableCell10 />
      <TableCell11 />
    </div>
  );
}

function Container56() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[81px] whitespace-pre-wrap">2024-02-28 16:00:00</p>
    </div>
  );
}

function Container57() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px">계약연장확인서</p>
    </div>
  );
}

function Container55() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[60px] items-start left-[24px] top-[16.5px] w-[128.086px]" data-name="Container">
      <Container56 />
      <Container57 />
    </div>
  );
}

function TableCell12() {
  return (
    <div className="absolute h-[93px] left-0 top-0 w-[176.086px]" data-name="Table Cell">
      <Container55 />
    </div>
  );
}

function Container59() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px]">-</p>
    </div>
  );
}

function Container60() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#6a7282] text-[14px] top-[0.5px] tracking-[-0.1504px]">M2024009</p>
    </div>
  );
}

function Container58() {
  return (
    <div className="absolute content-stretch flex flex-col h-[40px] items-start left-[24px] top-[26.5px] w-[72.203px]" data-name="Container">
      <Container59 />
      <Container60 />
    </div>
  );
}

function TableCell13() {
  return (
    <div className="absolute h-[93px] left-[176.09px] top-0 w-[120.203px]" data-name="Table Cell">
      <Container58 />
    </div>
  );
}

function Container62() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px]">서울특별시 동작구 사당로 200, 상가 2층</p>
    </div>
  );
}

function Container63() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[149px] whitespace-pre-wrap">임대인: 배수지 / 임차인: 송지호</p>
    </div>
  );
}

function Container64() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[155px] whitespace-pre-wrap">2024-03-01 ~ 2026-02-28</p>
    </div>
  );
}

function Container61() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[56px] items-start left-[24px] top-[18.5px] w-[253.094px]" data-name="Container">
      <Container62 />
      <Container63 />
      <Container64 />
    </div>
  );
}

function TableCell14() {
  return (
    <div className="absolute h-[93px] left-[296.29px] top-0 w-[301.094px]" data-name="Table Cell">
      <Container61 />
    </div>
  );
}

function Container66() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[119px] whitespace-pre-wrap">보증금: 22,000,000원</p>
    </div>
  );
}

function Container67() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[98px] whitespace-pre-wrap">월세: 750,000원</p>
    </div>
  );
}

function Container65() {
  return (
    <div className="absolute content-stretch flex flex-col h-[60px] items-start left-[24px] top-[16.5px] w-[121.32px]" data-name="Container">
      <Container66 />
      <Container67 />
    </div>
  );
}

function TableCell15() {
  return (
    <div className="absolute h-[93px] left-[597.38px] top-0 w-[169.32px]" data-name="Table Cell">
      <Container65 />
    </div>
  );
}

function Text8() {
  return (
    <div className="absolute bg-[#fef9c2] h-[46px] left-[24px] rounded-[16777200px] top-[25px] w-[43.141px]" data-name="Text">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-0 not-italic text-[#894b00] text-[12px] top-[4px] w-[44px] whitespace-pre-wrap">검수대기</p>
    </div>
  );
}

function TableCell16() {
  return (
    <div className="absolute h-[93px] left-[766.7px] top-0 w-[106.086px]" data-name="Table Cell">
      <Text8 />
    </div>
  );
}

function Icon15() {
  return (
    <div className="absolute h-[16px] left-[12px] top-[18px] w-[14.453px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.4531 16">
        <g id="Icon">
          <path d={svgPaths.p130f000} id="Vector" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
          <path d={svgPaths.p34f7ba20} id="Vector_2" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
        </g>
      </svg>
    </div>
  );
}

function Button13() {
  return (
    <div className="absolute h-[52px] left-[24px] rounded-[10px] top-[20.5px] w-[88.211px]" data-name="Button">
      <Icon15 />
      <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-[54.66px] not-italic text-[#155dfc] text-[14px] text-center top-[6.5px] tracking-[-0.1504px] w-[37px] whitespace-pre-wrap">상세보기</p>
    </div>
  );
}

function TableCell17() {
  return (
    <div className="absolute h-[93px] left-[872.79px] top-0 w-[136.211px]" data-name="Table Cell">
      <Button13 />
    </div>
  );
}

function TableRow3() {
  return (
    <div className="absolute border-[#e5e7eb] border-b border-solid h-[93px] left-0 top-[186px] w-[1009px]" data-name="Table Row">
      <TableCell12 />
      <TableCell13 />
      <TableCell14 />
      <TableCell15 />
      <TableCell16 />
      <TableCell17 />
    </div>
  );
}

function Container69() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[81px] whitespace-pre-wrap">2024-02-25 10:30:00</p>
    </div>
  );
}

function Container70() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px">사업자등록증</p>
    </div>
  );
}

function Container68() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[60px] items-start left-[24px] top-[24.5px] w-[128.086px]" data-name="Container">
      <Container69 />
      <Container70 />
    </div>
  );
}

function TableCell18() {
  return (
    <div className="absolute h-[109px] left-0 top-0 w-[176.086px]" data-name="Table Cell">
      <Container68 />
    </div>
  );
}

function Container72() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px]">강소희</p>
    </div>
  );
}

function Container73() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#6a7282] text-[14px] top-[0.5px] tracking-[-0.1504px]">M2024006</p>
    </div>
  );
}

function Container71() {
  return (
    <div className="absolute content-stretch flex flex-col h-[40px] items-start left-[24px] top-[34.5px] w-[72.203px]" data-name="Container">
      <Container72 />
      <Container73 />
    </div>
  );
}

function TableCell19() {
  return (
    <div className="absolute h-[109px] left-[176.09px] top-0 w-[120.203px]" data-name="Table Cell">
      <Container71 />
    </div>
  );
}

function Container75() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[245px] whitespace-pre-wrap">서울특별시 영등포구 여의도동 23-5, 오피스텔 803호</p>
    </div>
  );
}

function Container76() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[149px] whitespace-pre-wrap">임대인: 홍길동 / 임차인: 강소희</p>
    </div>
  );
}

function Container77() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[155px] whitespace-pre-wrap">2024-03-10 ~ 2026-03-09</p>
    </div>
  );
}

function Container74() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[76px] items-start left-[24px] top-[16.5px] w-[253.094px]" data-name="Container">
      <Container75 />
      <Container76 />
      <Container77 />
    </div>
  );
}

function TableCell20() {
  return (
    <div className="absolute h-[109px] left-[296.29px] top-0 w-[301.094px]" data-name="Table Cell">
      <Container74 />
    </div>
  );
}

function Container79() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[118px] whitespace-pre-wrap">보증금: 18,000,000원</p>
    </div>
  );
}

function Container80() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[99px] whitespace-pre-wrap">월세: 650,000원</p>
    </div>
  );
}

function Container78() {
  return (
    <div className="absolute content-stretch flex flex-col h-[60px] items-start left-[24px] top-[24.5px] w-[121.32px]" data-name="Container">
      <Container79 />
      <Container80 />
    </div>
  );
}

function TableCell21() {
  return (
    <div className="absolute h-[109px] left-[597.38px] top-0 w-[169.32px]" data-name="Table Cell">
      <Container78 />
    </div>
  );
}

function Text9() {
  return (
    <div className="absolute bg-[#fef9c2] h-[46px] left-[24px] rounded-[16777200px] top-[33px] w-[43.141px]" data-name="Text">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-0 not-italic text-[#894b00] text-[12px] top-[4px] w-[44px] whitespace-pre-wrap">검수대기</p>
    </div>
  );
}

function TableCell22() {
  return (
    <div className="absolute h-[109px] left-[766.7px] top-0 w-[106.086px]" data-name="Table Cell">
      <Text9 />
    </div>
  );
}

function Icon16() {
  return (
    <div className="absolute h-[16px] left-[12px] top-[18px] w-[14.453px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.4531 16">
        <g id="Icon">
          <path d={svgPaths.p130f000} id="Vector" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
          <path d={svgPaths.p34f7ba20} id="Vector_2" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
        </g>
      </svg>
    </div>
  );
}

function Button14() {
  return (
    <div className="absolute h-[52px] left-[24px] rounded-[10px] top-[28.5px] w-[88.211px]" data-name="Button">
      <Icon16 />
      <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-[54.66px] not-italic text-[#155dfc] text-[14px] text-center top-[6.5px] tracking-[-0.1504px] w-[37px] whitespace-pre-wrap">상세보기</p>
    </div>
  );
}

function TableCell23() {
  return (
    <div className="absolute h-[109px] left-[872.79px] top-0 w-[136.211px]" data-name="Table Cell">
      <Button14 />
    </div>
  );
}

function TableRow4() {
  return (
    <div className="absolute border-[#e5e7eb] border-b border-solid h-[109px] left-0 top-[279px] w-[1009px]" data-name="Table Row">
      <TableCell18 />
      <TableCell19 />
      <TableCell20 />
      <TableCell21 />
      <TableCell22 />
      <TableCell23 />
    </div>
  );
}

function Container82() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[81px] whitespace-pre-wrap">2024-02-05 16:45:00</p>
    </div>
  );
}

function Container83() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px">임대차계약서</p>
    </div>
  );
}

function Container81() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[60px] items-start left-[24px] top-[24.5px] w-[128.086px]" data-name="Container">
      <Container82 />
      <Container83 />
    </div>
  );
}

function TableCell24() {
  return (
    <div className="absolute h-[108.5px] left-0 top-0 w-[176.086px]" data-name="Table Cell">
      <Container81 />
    </div>
  );
}

function Container85() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px]">이지은</p>
    </div>
  );
}

function Container86() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#6a7282] text-[14px] top-[0.5px] tracking-[-0.1504px]">M2024002</p>
    </div>
  );
}

function Container84() {
  return (
    <div className="absolute content-stretch flex flex-col h-[40px] items-start left-[24px] top-[34.5px] w-[72.203px]" data-name="Container">
      <Container85 />
      <Container86 />
    </div>
  );
}

function TableCell25() {
  return (
    <div className="absolute h-[108.5px] left-[176.09px] top-0 w-[120.203px]" data-name="Table Cell">
      <Container84 />
    </div>
  );
}

function Container88() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[247px] whitespace-pre-wrap">서울특별시 서초구 서초대로 78길 15, 102동 302호</p>
    </div>
  );
}

function Container89() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[149px] whitespace-pre-wrap">임대인: 이정민 / 임차인: 이지은</p>
    </div>
  );
}

function Container90() {
  return (
    <div className="h-[16px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[16px] left-0 not-italic text-[#6a7282] text-[12px] top-px w-[155px] whitespace-pre-wrap">2024-03-01 ~ 2026-02-28</p>
    </div>
  );
}

function Container87() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[4px] h-[76px] items-start left-[24px] top-[16.5px] w-[253.094px]" data-name="Container">
      <Container88 />
      <Container89 />
      <Container90 />
    </div>
  );
}

function TableCell26() {
  return (
    <div className="absolute h-[108.5px] left-[296.29px] top-0 w-[301.094px]" data-name="Table Cell">
      <Container87 />
    </div>
  );
}

function Container92() {
  return (
    <div className="h-[40px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[117px] whitespace-pre-wrap">보증금: 15,000,000원</p>
    </div>
  );
}

function Container93() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Container">
      <p className="absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#101828] text-[14px] top-[0.5px] tracking-[-0.1504px] w-[100px] whitespace-pre-wrap">월세: 600,000원</p>
    </div>
  );
}

function Container91() {
  return (
    <div className="absolute content-stretch flex flex-col h-[60px] items-start left-[24px] top-[24.5px] w-[121.32px]" data-name="Container">
      <Container92 />
      <Container93 />
    </div>
  );
}

function TableCell27() {
  return (
    <div className="absolute h-[108.5px] left-[597.38px] top-0 w-[169.32px]" data-name="Table Cell">
      <Container91 />
    </div>
  );
}

function Text10() {
  return (
    <div className="absolute bg-[#fef9c2] h-[46px] left-[24px] rounded-[16777200px] top-[33px] w-[43.141px]" data-name="Text">
      <p className="absolute font-['Inter:Medium','Noto_Sans_KR:Medium',sans-serif] font-medium leading-[16px] left-0 not-italic text-[#894b00] text-[12px] top-[4px] w-[44px] whitespace-pre-wrap">검수대기</p>
    </div>
  );
}

function TableCell28() {
  return (
    <div className="absolute h-[108.5px] left-[766.7px] top-0 w-[106.086px]" data-name="Table Cell">
      <Text10 />
    </div>
  );
}

function Icon17() {
  return (
    <div className="absolute h-[16px] left-[12px] top-[18px] w-[14.453px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.4531 16">
        <g id="Icon">
          <path d={svgPaths.p130f000} id="Vector" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
          <path d={svgPaths.p34f7ba20} id="Vector_2" stroke="var(--stroke-0, #155DFC)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.20443" />
        </g>
      </svg>
    </div>
  );
}

function Button15() {
  return (
    <div className="absolute h-[52px] left-[24px] rounded-[10px] top-[28.5px] w-[88.211px]" data-name="Button">
      <Icon17 />
      <p className="-translate-x-1/2 absolute font-['Inter:Regular','Noto_Sans_KR:Regular',sans-serif] font-normal leading-[20px] left-[54.66px] not-italic text-[#155dfc] text-[14px] text-center top-[6.5px] tracking-[-0.1504px] w-[37px] whitespace-pre-wrap">상세보기</p>
    </div>
  );
}

function TableCell29() {
  return (
    <div className="absolute h-[108.5px] left-[872.79px] top-0 w-[136.211px]" data-name="Table Cell">
      <Button15 />
    </div>
  );
}

function TableRow5() {
  return (
    <div className="absolute h-[108.5px] left-0 top-[388px] w-[1009px]" data-name="Table Row">
      <TableCell24 />
      <TableCell25 />
      <TableCell26 />
      <TableCell27 />
      <TableCell28 />
      <TableCell29 />
    </div>
  );
}

function TableBody() {
  return (
    <div className="absolute bg-white h-[496.5px] left-0 top-[48.5px] w-[1009px]" data-name="Table Body">
      <TableRow1 />
      <TableRow2 />
      <TableRow3 />
      <TableRow4 />
      <TableRow5 />
    </div>
  );
}

function Table() {
  return (
    <div className="h-[545px] overflow-clip relative shrink-0 w-full" data-name="Table">
      <TableHeader />
      <TableBody />
    </div>
  );
}

function Container24() {
  return (
    <div className="bg-white h-[694px] relative rounded-[14px] shrink-0 w-full" data-name="Container">
      <div aria-hidden="true" className="absolute border border-[#e5e7eb] border-solid inset-0 pointer-events-none rounded-[14px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_0px_rgba(0,0,0,0.1)]" />
      <div className="content-stretch flex flex-col items-start p-px relative size-full">
        <Container25 />
        <Table />
      </div>
    </div>
  );
}

function ContractReviewPage() {
  return (
    <div className="h-[960px] relative shrink-0 w-full" data-name="ContractReviewPage">
      <div className="content-stretch flex flex-col gap-[24px] items-start pt-[24px] px-[24px] relative size-full">
        <Container10 />
        <Container11 />
        <Container24 />
      </div>
    </div>
  );
}

function MainContent() {
  return (
    <div className="flex-[1_0_0] min-h-px min-w-px relative w-[1074px]" data-name="Main Content">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start overflow-clip pr-[15px] relative rounded-[inherit] size-full">
        <ContractReviewPage />
      </div>
    </div>
  );
}

function Container6() {
  return (
    <div className="flex-[1_0_0] h-[982px] min-h-px min-w-px relative" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Header />
        <MainContent />
      </div>
    </div>
  );
}

function AdminLayout() {
  return (
    <div className="bg-[#f9fafb] content-stretch flex h-[982px] items-start overflow-clip relative shrink-0 w-full" data-name="AdminLayout">
      <Sidebar />
      <Container6 />
    </div>
  );
}

export default function Component() {
  return (
    <div className="bg-white content-stretch flex flex-col items-start relative size-full" data-name="관리자 페이지 구축">
      <AdminLayout />
    </div>
  );
}