import styled from "styled-components";
import { Colours } from "styles/Colours";
import { sourceCodePro } from "styles/Fonts";
import { Breakpoints } from "styles/Breakpoints";
import { useScrollToId } from "hooks/useScrollToId";

/**
 * Top of the page: who I am, with a photo, before anything else.
 */

const Wrapper = styled.section`
  padding: 8px 16px 0;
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

const CtaRow = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 26px;
`;

const CtaButtonBase = `
  font-size: 13px;
  letter-spacing: 0.03em;
  padding: 12px 20px;
  border-radius: 2px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
`;

const PrimaryCta = styled.button`
  ${CtaButtonBase}
  font-family: ${sourceCodePro.style.fontFamily};
  background: ${Colours.NeonBlue};
  color: #06292d;
  font-weight: 700;
  cursor: pointer;
`;

const GhostCta = styled.a`
  ${CtaButtonBase}
  font-family: ${sourceCodePro.style.fontFamily};
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #fff;

  &:hover {
    border-color: ${Colours.NeonBlue};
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
        UBC&apos;s Marine Robotics Lab. My thesis puts real-time machine
        learning on marine robots: a self-contained acoustic payload that
        identifies passing vessels from onboard a surface vehicle, tested in
        the ocean at Jericho Beach. I also design, build and field-deploy
        robots, from an underwater ROV fielded with the Sc&apos;ianew First
        Nation to a bio-inspired surface vehicle.
      </DescriptionText>
      <DescriptionText>
        Before robotics, I spent nearly five years as a professional
        software developer across aerospace, FinTech and PropTech, including
        flight control software for a centrifuge on the ISS.
      </DescriptionText>
      <DescriptionText>
        I&apos;m a born and raised Vancouverite, and I&apos;m currently
        seeking hands-on robotics roles — open to field work.
      </DescriptionText>
      <CtaRow>
        <PrimaryCta type="button" onClick={() => scrollToId("project-title")}>
          See the work →
        </PrimaryCta>
        <GhostCta href="/GriffinStaples_Resume.pdf" target="_blank">
          Résumé
        </GhostCta>
        <GhostCta
          href="https://github.com/griffstaples"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </GhostCta>
      </CtaRow>
    </Wrapper>
  );
};

export default IntroSection;
