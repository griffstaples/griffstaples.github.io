import styled, { css, keyframes } from "styled-components";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import { monospaceFontStack, sourceCodePro } from "styles/Fonts";

export const mono = monospaceFontStack(sourceCodePro.style.fontFamily);

export const POWER_COLOUR = "#FF6B4A";
export const OK_COLOUR = "#7DFFB0";

export const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const Panel = styled.div`
  background: rgba(10, 16, 18, 0.82);
  border: 1px solid rgba(0, 239, 255, 0.18);
  border-radius: 10px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
`;

export const Kicker = styled.div`
  font-family: ${mono};
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${Colours.NeonBlue};
`;

export const Dim = styled.span`
  color: ${Colours.TextDim};
`;

const buttonBase = css`
  font-family: ${mono};
  font-size: 13px;
  letter-spacing: 0.03em;
  padding: 12px 20px;
  border-radius: 3px;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease, color 0.15s ease, opacity 0.15s;

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${Colours.NeonBlue};
    outline-offset: 3px;
  }
`;

export const PrimaryButton = styled.button`
  ${buttonBase}
  border: none;
  background: ${Colours.NeonBlue};
  color: #06292d;
  font-weight: 700;

  &:not(:disabled):hover {
    transform: translateY(-1px);
    box-shadow: 0 0 24px rgba(0, 239, 255, 0.35);
  }
`;

export const GhostButton = styled.button`
  ${buttonBase}
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;

  &:not(:disabled):hover {
    border-color: ${Colours.NeonBlue};
    color: ${Colours.NeonBlue};
  }
`;

export const GhostLink = styled.a`
  ${buttonBase}
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;

  &:hover {
    border-color: ${Colours.NeonBlue};
    color: ${Colours.NeonBlue};
  }
`;

export const SmallButton = styled.button<{ $active?: boolean }>`
  ${buttonBase}
  padding: 7px 11px;
  font-size: 11px;
  background: ${(p) => (p.$active ? "rgba(0, 239, 255, 0.16)" : "rgba(255,255,255,0.03)")};
  border: 1px solid ${(p) => (p.$active ? Colours.NeonBlue : "rgba(255, 255, 255, 0.2)")};
  color: ${(p) => (p.$active ? Colours.NeonBlue : Colours.TextMuted)};

  &:not(:disabled):hover {
    border-color: ${Colours.NeonBlue};
    color: ${Colours.NeonBlue};
  }
`;

export const SmallLink = styled.a`
  ${buttonBase}
  padding: 7px 11px;
  font-size: 11px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: ${Colours.TextMuted};

  &:hover {
    border-color: ${Colours.NeonBlue};
    color: ${Colours.NeonBlue};
  }
`;

export const isNarrow = () =>
  typeof window !== "undefined" &&
  window.matchMedia(`(max-width: ${Breakpoints.medium})`).matches;
