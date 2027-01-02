import styled from "styled-components";
import { Colours } from "styles/Colours";
import { sourceCodePro } from "styles/Fonts";
import { Breakpoints } from "styles/Breakpoints";
import { useScrollToId } from "hooks/useScrollToId";
import { ProfileLinks } from "components/home/about/ProfileLinks";

/**
 * Top of the page: who I am, with a photo, before anything else.
 */

const Wrapper = styled.section`
  padding: 8px 16px 56px;
`;

const Photo = styled.img`
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  object-position: 46% 30%;
  border-radius: 8px;
  border: 1px solid ${Colours.GunMetalBlue};
  margin-bottom: 32px;

  @media (min-width: ${Breakpoints.small}) {
    aspect-ratio: 16 / 8;
    object-position: center 35%;
  }
`;

const Headline = styled.h1`
  font-size: 28px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.01em;
  margin: 0 0 20px;
  color: #fff;

  @media (min-width: ${Breakpoints.medium}) {
    font-size: 34px;
  }
`;

const Highlight = styled.span`
  color: ${Colours.NeonBlue};
`;

const DescriptionText = styled.p`
  margin: 0 0 16px 0;
  font-size: 15.5px;
  line-height: 1.7;
  color: ${Colours.TextMuted};
  max-width: 64ch;
`;

const Links = styled(ProfileLinks)`
  margin-top: 26px;
`;

// The project grid starts right below the intro, so this is a quiet
// shortcut rather than a competing button.
const SeeWorkLink = styled.button`
  margin-top: 16px;
  padding: 4px 0;
  border: none;
  background: none;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;
  letter-spacing: 0.03em;
  color: ${Colours.TextMuted};
  cursor: pointer;

  &:hover,
  &:focus-visible {
    color: ${Colours.NeonBlue};
  }
`;

export const IntroSection: React.FC = () => {
  const scrollToId = useScrollToId();

  return (
    <Wrapper id="about-title">
      <Photo
        src="/about/griffin-field.jpg"
        alt="Griffin in a life jacket aboard a survey boat, with the ocean and mountains behind him"
        width={1600}
        height={720}
        fetchPriority="high"
      />
      <Headline>
        Hi, I&apos;m Griffin —{" "}
        <Highlight>I build robots that work out in the field.</Highlight>
      </Headline>
      <DescriptionText>
        I&apos;m an MASc candidate in Electrical and Computer Engineering at
        UBC&apos;s Marine Robotics Lab, where I design, build and deploy robotic
        systems — from a bio-inspired surface vehicle to a platform for running
        acoustic ML models on edge.
      </DescriptionText>
      <DescriptionText>
        Before robotics, I spent nearly five years as a professional software
        developer across aerospace, FinTech and PropTech.
      </DescriptionText>
      <DescriptionText>
        I&apos;m a born and raised Vancouverite, and I&apos;m currently seeking
        roles in robotics and systems engineering. I&apos;m open to field work
        and getting my hands dirty!
      </DescriptionText>
      <Links />
      <SeeWorkLink type="button" onClick={() => scrollToId("project-title")}>
        See the work ↓
      </SeeWorkLink>
    </Wrapper>
  );
};

export default IntroSection;
