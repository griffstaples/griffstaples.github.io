import styled from "styled-components";
import { Colours } from "styles/Colours";
import { sourceCodePro } from "styles/Fonts";
import { Breakpoints } from "styles/Breakpoints";
import ProofStrip from "components/home/about/ProofStrip";

// The quick-facts datasheet that used to sit in the hero, plus the stats.
const SPEC_ROWS: Array<{ label: string; value: string }> = [
  { label: "Role", value: "Robotics engineer" },
  { label: "Focus", value: "Marine & field systems, edge ML" },
  { label: "Based", value: "Vancouver, BC" },
  { label: "Lab", value: "UBC Marine Robotics" },
  { label: "Certified", value: "Marine radio, boat operator, first aid" },
  { label: "Prior", value: "5 yrs software, incl. MDA / ISS" },
];

const Wrapper = styled.section`
  padding: 40px 16px 0;
`;

const Spec = styled.dl`
  margin: 0;
  display: grid;
  grid-template-columns: 1fr;
  column-gap: 32px;

  @media (min-width: ${Breakpoints.medium}) {
    grid-template-columns: 1fr 1fr;
  }
`;

const SpecRow = styled.div`
  display: grid;
  grid-template-columns: 64px 1fr;
  column-gap: 10px;
  padding: 10px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
`;

const SpecLabel = styled.dt`
  color: ${Colours.TextDim};
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const SpecValue = styled.dd`
  margin: 0;
  color: rgba(255, 255, 255, 0.88);
`;

export const AtAGlance: React.FC = () => (
  <Wrapper aria-label="At a glance">
    <Spec>
      {SPEC_ROWS.map((row) => (
        <SpecRow key={row.label}>
          <SpecLabel>{row.label}</SpecLabel>
          <SpecValue>{row.value}</SpecValue>
        </SpecRow>
      ))}
    </Spec>
    <ProofStrip />
  </Wrapper>
);

export default AtAGlance;
