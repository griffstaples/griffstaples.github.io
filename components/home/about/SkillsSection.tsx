import styled from "styled-components";
import { sourceCodePro } from "styles/Fonts";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import { SectionLabel } from "components/global/SectionLabel";

// A few core skills, each backed by a real project (see data/projects.ts and
// the résumé). Keep this short: strengths, not an inventory.
const SKILLS: Array<{
  title: string;
  proof: string;
  tools: string[];
  // Optional small print under the tools, e.g. supporting certifications.
  note?: string;
}> = [
  {
    title: "Testing & validation",
    proof:
      "Staged testing from the bench to the tank to the ocean: 1,000+ instrumented tank runs, field trials at Jericho Beach and Spanish Banks, and evaluation strict enough to catch data leakage that inflated results.",
    tools: [
      "Test rigs",
      "Data acquisition",
      "Parameter sweeps",
      "Field trials",
    ],
    note: "Field-certified: ROC(M) VHF marine radio · Pleasure craft operator · Wilderness first aid",
  },
  {
    title: "Embedded systems & avionics",
    proof:
      "Flight avionics for a single-bladed helicopter, and the power, sensing and firmware for a tail-driven surface vehicle.",
    tools: ["ESP32", "Arduino", "C/C++", "IMU sensor fusion"],
  },
  {
    title: "Edge ML",
    proof:
      "Compressing acoustic models to classify vessels in real time onboard a surface vehicle, within its power budget.",
    tools: ["PyTorch", "Quantization", "Distillation", "Jetson Orin Nano"],
  },
  {
    title: "Robotics software",
    proof:
      "Nearly five years of production software, including control software for a centrifuge on the ISS.",
    tools: ["Python", "ROS 2", "Linux", "Real-time telemetry"],
  },
];

type LinkIcon = "resume" | "github" | "linkedin";

const RELATED_LINKS: Array<{
  name: string;
  href: string;
  icon: LinkIcon;
  primary?: boolean;
}> = [
  {
    name: "Résumé",
    href: "/GriffinStaples_Resume.pdf",
    icon: "resume",
    primary: true,
  },
  {
    name: "GitHub",
    href: "https://github.com/griffstaples",
    icon: "github",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/griffinstaples",
    icon: "linkedin",
  },
];

const Icon: React.FC<{ icon: LinkIcon }> = ({ icon }) => {
  if (icon === "resume") {
    return (
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </svg>
    );
  }
  if (icon === "github") {
    return (
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
};

const SkillsContainer = styled.div`
  padding: 0 16px;
`;

const SkillGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;

  @media (min-width: ${Breakpoints.medium}) {
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
`;

const SkillCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 18px 16px;
  border: 1px solid ${Colours.GunMetalBlue};
  border-left: 2px solid ${Colours.NeonBlue};
  border-radius: 8px;
  background-color: rgba(0, 0, 0, 0.18);
`;

const SkillTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: ${Colours.TextRegular};
`;

const SkillProof = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: ${Colours.TextMuted};
  flex: 1;
`;

const ToolList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
`;

const Tool = styled.li`
  padding: 3px 8px;
  border-radius: 4px;
  background-color: rgba(84, 100, 112, 0.28);
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  color: ${Colours.TextMuted};
`;

const SkillNote = styled.p`
  margin: 2px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: ${Colours.TextDim};
`;

const MiniLabel = styled.h2`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
  margin: 32px 0 12px;
`;

const LinkGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;

  @media (min-width: ${Breakpoints.small}) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const LinkButton = styled.a<{ $primary?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 8px;
  border: 1px solid
    ${(props) =>
      props.$primary ? Colours.NeonBlue : "rgba(255, 255, 255, 0.4)"};
  background-color: ${(props) =>
    props.$primary ? Colours.NeonBlue : "rgba(255, 255, 255, 0.03)"};
  color: ${(props) => (props.$primary ? "#06292d" : Colours.TextRegular)};
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;

  &:hover,
  &:focus-visible {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 239, 255, 0.18);
    ${(props) =>
      props.$primary
        ? "background-color: #5cf5ff;"
        : `border-color: ${Colours.NeonBlue}; color: ${Colours.NeonBlue};`}
  }

  &:active {
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover,
    &:focus-visible {
      transform: none;
    }
  }
`;

const LinkName = styled.span`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.03em;
`;

const LinkArrow = styled.span`
  margin-left: auto;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;
  opacity: 0.8;
`;

const SkillsSection: React.FC = () => {
  return (
    <SkillsContainer>
      <SectionLabel id="skills-title">Skills</SectionLabel>
      <SkillGrid>
        {SKILLS.map((skill) => (
          <SkillCard key={skill.title}>
            <SkillTitle>{skill.title}</SkillTitle>
            <SkillProof>{skill.proof}</SkillProof>
            <ToolList aria-label={`${skill.title} tools`}>
              {skill.tools.map((tool) => (
                <Tool key={tool}>{tool}</Tool>
              ))}
            </ToolList>
            {skill.note && <SkillNote>{skill.note}</SkillNote>}
          </SkillCard>
        ))}
      </SkillGrid>

      <MiniLabel>Résumé & profiles</MiniLabel>
      <LinkGrid>
        {RELATED_LINKS.map((link) => (
          <LinkButton
            key={link.name}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            $primary={link.primary}
          >
            <Icon icon={link.icon} />
            <LinkName>{link.name}</LinkName>
            <LinkArrow aria-hidden="true">↗</LinkArrow>
          </LinkButton>
        ))}
      </LinkGrid>
    </SkillsContainer>
  );
};

export default SkillsSection;
