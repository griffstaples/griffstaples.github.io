import Link from "next/link";
import styled from "styled-components";
import { Breakpoints } from "styles/Breakpoints";
import { Colours } from "styles/Colours";
import { sourceCodePro, monospaceFontStack } from "styles/Fonts";
import { useScrollToId } from "hooks/useScrollToId";
import MenuOptions from "components/home/MenuOptions";

// Link now refers to where we scroll to on this page
// Link will refer to where we redirect to later
const MENU_OPTIONS = [
  { id: "about", name: "about", link: "about-title" },
  { id: "projects", name: "projects", link: "project-title" },
  { id: "contact", name: "contact", link: "contact-title" },
  { id: "play", name: "play ▶", link: "", href: "/" },
];

const HeaderWrapper = styled.div`
  display: flex;
  padding: 16px;
  justify-content: space-between;
`;

const MainTextContainer = styled.div``;
const MainText = styled.div`
  font-family: ${monospaceFontStack(sourceCodePro.style.fontFamily)};
  font-size: 13px;
  letter-spacing: 0.08em;
`;

const MenuOptionsContainer = styled.div`
  display: block;

  @media (min-width: ${Breakpoints.small}) {
    display: none;
  }
`;

const NavOptionList = styled.ul`
  display: none;
  margin: 0px;

  @media (min-width: ${Breakpoints.small}) {
    display: block;
  }
`;

const NavOption = styled.li.attrs({ className: "hoverMouse" })`
  list-style-type: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  padding: 0 8px;
`;

const OptionText = styled.div`
  align-items: center;
  font-family: ${monospaceFontStack(sourceCodePro.style.fontFamily)};
  font-size: 12px;
  letter-spacing: 0.04em;
  &:hover {
    color: ${Colours.NeonBlue};
  }
`;

const PlayLink = styled(Link)`
  color: inherit;
  text-decoration: none;
`;

const Header: React.FC = () => {
  const scrollToId = useScrollToId();

  return (
    <HeaderWrapper>
      <MainTextContainer>
        <MainText>Griffin Staples</MainText>
      </MainTextContainer>
      <NavOptionList>
        <NavOption onClick={() => scrollToId("about-title")}>
          <OptionText>about</OptionText>
        </NavOption>
        <NavOption onClick={() => scrollToId("project-title")}>
          <OptionText>projects</OptionText>
        </NavOption>
        <NavOption onClick={() => scrollToId("contact-title")}>
          <OptionText>contact</OptionText>
        </NavOption>
        <NavOption>
          <PlayLink href="/">
            <OptionText>play ▶</OptionText>
          </PlayLink>
        </NavOption>
      </NavOptionList>
      <MenuOptionsContainer>
        <MenuOptions options={MENU_OPTIONS} />
      </MenuOptionsContainer>
    </HeaderWrapper>
  );
};

export default Header;
