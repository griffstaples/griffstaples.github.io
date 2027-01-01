import Link from "next/link";
import styled from "styled-components";
import { sourceCodePro } from "styles/Fonts";
import { Colours } from "styles/Colours";
import { SectionLabel } from "components/global/SectionLabel";
import { TagList } from "components/global/TagList";

const TAG_NAMES = [
  "Marine vehicle design",
  "Field deployment",
  "Embedded C/C++",
  "ESP32 & Arduino",
  "Jetson & Raspberry Pi",
  "Sensors & IMUs",
  "Power distribution",
  "Test rigs & telemetry",
  "Onshape CAD",
  "Edge ML (PyTorch)",
  "Python",
  "Linux",
  "TypeScript & React",
];

const RELATED_LINKS = [
  { name: "Résumé", href: "GriffinStaples_Resume.pdf", external: false },
  { name: "Github", href: "https://github.com/griffstaples", external: true },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/griffinstaples",
    external: true,
  },
];

// Skills and links — the photo and bio now open the page (IntroSection).
const SkillsContainer = styled.div`
  padding: 0 16px;
`;

const MiniLabel = styled.h2`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
  margin: 28px 0 12px;
`;

const MutedTagList = styled(TagList)`
  li {
    border-color: ${Colours.GunMetalBlue};
    color: ${Colours.TextMuted};
  }
`;

const LinksColumn = styled.div`
  display: flex;
  flex-direction: column;
  margin-top: 4px;
`;

const LinkRow = styled(Link)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid ${Colours.GunMetalBlue};
  text-decoration: none;
  color: inherit;
  transition: opacity 0.15s ease;

  &:first-child {
    border-top: 1px solid ${Colours.GunMetalBlue};
  }

  &:hover {
    opacity: 0.72;
  }

  &:hover .arrow {
    color: ${Colours.NeonBlue};
  }
`;

const LinkName = styled.span`
  font-size: 14px;
  color: ${Colours.TextRegular};
`;

const LinkArrow = styled.span.attrs({ className: "arrow" })`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  color: ${Colours.TextDim};
`;

const SkillsSection: React.FC = () => {
  return (
    <SkillsContainer>
      <SectionLabel id="skills-title">Skills</SectionLabel>
      <MutedTagList tags={TAG_NAMES} />

      <MiniLabel>Elsewhere</MiniLabel>
      <LinksColumn>
        {RELATED_LINKS.map((link) => (
          <LinkRow
            key={link.name}
            href={link.href}
            target={link.external ? "_blank" : "_self"}
          >
            <LinkName>{link.name}</LinkName>
            <LinkArrow>↗</LinkArrow>
          </LinkRow>
        ))}
      </LinksColumn>
    </SkillsContainer>
  );
};

export default SkillsSection;
