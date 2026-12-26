import { MenuIcon } from "components/global/MenuIcon";
import { useScrollToId } from "hooks/useScrollToId";
import { useRouter } from "next/router";
import { useState, useCallback, useEffect } from "react";
import styled from "styled-components";
import { Colours } from "styles/Colours";
import { sourceCodePro, monospaceFontStack } from "styles/Fonts";
import { MenuOption } from "types/MenuTypes";

const MenuOptionContainer = styled.div`
  position: relative;
`;

const IconContainer = styled.div``;

const DropDownContainer = styled.ul<{ $isOpen: boolean }>`
  margin: 0px;
  padding: 6px 0;
  display: flex;
  position: absolute;
  z-index: 20;
  top: calc(100% + 10px);
  right: 0;
  min-width: 150px;
  color: white;
  font-family: ${monospaceFontStack(sourceCodePro.style.fontFamily)};
  flex-direction: column;
  font-size: 14px;
  align-items: stretch;
  background: rgba(10, 16, 18, 0.97);
  border: 1px solid rgba(0, 239, 255, 0.25);
  border-radius: 8px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  opacity: ${(props) => (props.$isOpen ? 1 : 0)};
  visibility: ${(props) => (props.$isOpen ? "visible" : "hidden")};
  transform: translateY(${(props) => (props.$isOpen ? "0" : "-6px")});
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
`;

const DropDownOption = styled.li`
  list-style-type: none;
  text-align: right;
  color: ${Colours.TextRegular};
  padding: 11px 18px;
  cursor: pointer;
  &:hover,
  &:active {
    color: ${Colours.NeonBlue};
    background: rgba(0, 239, 255, 0.08);
  }
`;

interface Props {
  position?: string;
  options: Array<MenuOption>;
}

const menuId = "header-menu";

const MenuOptions: React.FC<Props> = ({ options, position }) => {
  const [isOpen, setIsOpen] = useState(false);
  const scrollToId = useScrollToId();
  const router = useRouter();

  // close on outside click
  const handleOutsideClick = useCallback(
    (event: Event) => {
      const ele = document?.getElementById(menuId);
      if (event?.target && !ele?.contains(event?.target as Node)) {
        setIsOpen(false);
      }
    },
    [setIsOpen]
  );

  useEffect(() => {
    document?.addEventListener("click", handleOutsideClick);

    return () => {
      document?.removeEventListener("click", handleOutsideClick);
    };
  }, [handleOutsideClick]);

  const toggleDropDown = useCallback(() => {
    setIsOpen(!isOpen);
  }, [setIsOpen, isOpen]);

  const closeDropDown = useCallback(() => {
    setIsOpen(false);
  }, [setIsOpen]);

  return (
    <MenuOptionContainer role="button" id={menuId}>
      <IconContainer onClick={toggleDropDown}>
        <MenuIcon size={24} stroke={Colours.NeonBlue} />
      </IconContainer>
      <DropDownContainer $isOpen={isOpen}>
        {options.map((option, i) => {
          return (
            <DropDownOption
              key={`option-${i}`}
              onClick={() => {
                closeDropDown();
                if (option.href) router.push(option.href);
                else scrollToId(option.link);
              }}
            >
              {option.name}
            </DropDownOption>
          );
        })}
      </DropDownContainer>
    </MenuOptionContainer>
  );
};

export default MenuOptions;
