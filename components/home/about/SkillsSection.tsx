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
      "Nearly five years of production software, in industry and in research.",
    tools: ["Python", "ROS 2", "Linux", "Real-time telemetry"],
  },
];

const SkillsContainer = styled.div`
  padding: 0 16px;
`;

// A datasheet-style list rather than cards, so it doesn't echo the project
// grid above: one row per skill, separated by hairlines.
const SkillList = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
`;

const SkillRow = styled.li`
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  padding: 18px 0;
  border-top: 1px solid rgba(84, 100, 112, 0.55);

  @media (min-width: ${Breakpoints.medium}) {
    grid-template-columns: 240px 1fr;
    gap: 28px;
    padding: 22px 0;
  }
`;

const SkillHead = styled.div`
  display: flex;
  align-items: baseline;
  gap: 12px;
`;

const SkillIndex = styled.span`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  color: ${Colours.NeonBlue};
`;

const SkillTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  color: ${Colours.TextRegular};
`;

const SkillBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SkillProof = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: ${Colours.TextMuted};
`;

const ToolList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  line-height: 1.6;
  color: ${Colours.TextDim};
`;

const Tool = styled.li`
  & + &::before {
    content: "·";
    margin: 0 8px;
    color: ${Colours.GunMetalBlue};
  }
`;

const SkillNote = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: ${Colours.TextDim};
`;

const SkillsSection: React.FC = () => {
  return (
    <SkillsContainer>
      <SectionLabel id="skills-title">Skills</SectionLabel>
      <SkillList>
        {SKILLS.map((skill, i) => (
          <SkillRow key={skill.title}>
            <SkillHead>
              <SkillIndex aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </SkillIndex>
              <SkillTitle>{skill.title}</SkillTitle>
            </SkillHead>
            <SkillBody>
              <SkillProof>{skill.proof}</SkillProof>
              <ToolList aria-label={`${skill.title} tools`}>
                {skill.tools.map((tool) => (
                  <Tool key={tool}>{tool}</Tool>
                ))}
              </ToolList>
              {skill.note && <SkillNote>{skill.note}</SkillNote>}
            </SkillBody>
          </SkillRow>
        ))}
      </SkillList>
    </SkillsContainer>
  );
};

export default SkillsSection;
