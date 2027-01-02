import { useRef } from "react";
import Link from "next/link";
import styled, { css, keyframes } from "styled-components";
import { Colours } from "styles/Colours";
import { sourceCodePro } from "styles/Fonts";
import { Breakpoints } from "styles/Breakpoints";
import { PROJECTS, type Project } from "data/projects";

// The homepage shows a hand-picked subset: one lead project in a wide card,
// then a 2×2 grid. `featured` in data/projects.ts still drives the
// /projects page.
const LEAD_SLUG = "edge-acoustic-monitoring";
const GRID_SLUGS = [
  "bio-inspired-surface-vehicle",
  "water-quality-usv",
  "davinci-pick-and-place",
  "monocopter",
];

const bySlug = (slug: string): Project => {
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) throw new Error(`Unknown project slug: ${slug}`);
  return project;
};

const ProjectsContainer = styled.div`
  padding: 0 16px 16px;
`;

const SectionLabel = styled.div`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 14px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
  margin-bottom: 18px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

  @media (min-width: ${Breakpoints.medium}) {
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
`;

const Card = styled(Link)<{ $lead?: boolean }>`
  display: flex;
  flex-direction: column;
  border: 1px solid ${Colours.GunMetalBlue};
  border-radius: 10px;
  overflow: hidden;
  background-color: ${Colours.BackgroundColorDark};
  text-decoration: none;
  color: inherit;
  transition: border-color 0.2s ease, transform 0.2s ease,
    box-shadow 0.2s ease;

  ${(props) =>
    props.$lead &&
    css`
      @media (min-width: ${Breakpoints.medium}) {
        grid-column: 1 / -1;
      }
    `}

  &:hover,
  &:focus-visible {
    border-color: ${Colours.NeonBlue};
    box-shadow: 0 8px 28px rgba(0, 239, 255, 0.12);
    transform: translateY(-2px);
  }

  &:hover .card-media > img,
  &:hover .card-media > video,
  &:focus-visible .card-media > img,
  &:focus-visible .card-media > video {
    transform: scale(1.04);
  }

  &:hover .card-arrow,
  &:focus-visible .card-arrow {
    color: ${Colours.NeonBlue};
    transform: translateX(3px);
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    & .card-media > img,
    & .card-media > video,
    & .card-arrow {
      transition: none;
      transform: none !important;
    }
  }
`;

const MediaBox = styled.div.attrs({ className: "card-media" })<{
  $lead?: boolean;
}>`
  position: relative;
  aspect-ratio: ${(props) => (props.$lead ? "16 / 9" : "4 / 3")};
  overflow: hidden;
  background-color: ${Colours.BackgroundColorDark};

  & > img,
  & > video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }
`;

const VideoBadge = styled.span`
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 7px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.6);
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 10px;
  letter-spacing: 0.08em;
  color: ${Colours.TextMuted};
  pointer-events: none;
`;

const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(0, 239, 255, 0.7);
  }
  70% {
    box-shadow: 0 0 0 8px rgba(0, 239, 255, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 239, 255, 0);
  }
`;

// Pinned over the photo for ongoing work, so it reads before the title.
const InProgressBadge = styled.span`
  position: absolute;
  top: 12px;
  left: 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 11px;
  border: 1px solid ${Colours.NeonBlue};
  border-radius: 999px;
  background: rgba(10, 14, 16, 0.78);
  backdrop-filter: blur(4px);
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${Colours.NeonBlue};
  box-shadow: 0 0 14px rgba(0, 239, 255, 0.35);
  pointer-events: none;

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: ${Colours.NeonBlue};
    animation: ${pulse} 1.8s ease-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`;

const Body = styled.div<{ $lead?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: ${(props) => (props.$lead ? "20px 22px 22px" : "16px 18px 18px")};
  flex: 1;
`;

const Status = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${Colours.NeonBlue};

  &::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: ${Colours.NeonBlue};
    box-shadow: 0 0 8px ${Colours.NeonBlue};
    flex-shrink: 0;
  }
`;

const TitleRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
`;

const Title = styled.h3<{ $lead?: boolean }>`
  margin: 0;
  font-size: ${(props) => (props.$lead ? "22px" : "18px")};
  font-weight: 600;
  line-height: 1.25;
  color: ${Colours.TextRegular};
`;

const Arrow = styled.span.attrs({ className: "card-arrow" })`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 14px;
  color: ${Colours.TextDim};
  flex-shrink: 0;
  transition: color 0.2s ease, transform 0.2s ease;
`;

const Result = styled.p<{ $lead?: boolean }>`
  margin: 0;
  font-size: ${(props) => (props.$lead ? "15px" : "14px")};
  line-height: 1.5;
  color: ${Colours.TextMuted};
`;

const SeeAllRow = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px 16px;
  padding-top: 40px;
`;

// Same look as the intro's call-to-action buttons: "All projects" is the
// main action (neon outline), the archive is the secondary one (ghost).
const SeeAllLink = styled(Link)<{ $primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 2px;
  border: 1px solid
    ${(props) => (props.$primary ? Colours.NeonBlue : "rgba(255, 255, 255, 0.4)")};
  background-color: ${(props) =>
    props.$primary ? "rgba(0, 239, 255, 0.08)" : "transparent"};
  color: ${(props) => (props.$primary ? Colours.NeonBlue : Colours.TextRegular)};
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;
  font-weight: ${(props) => (props.$primary ? 700 : 400)};
  letter-spacing: 0.03em;
  text-decoration: none;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;

  &:hover,
  &:focus-visible {
    border-color: ${Colours.NeonBlue};
    color: ${(props) => (props.$primary ? "#06292d" : Colours.NeonBlue)};
    background-color: ${(props) =>
      props.$primary ? Colours.NeonBlue : "transparent"};
  }
`;

const ProjectCard: React.FC<{ project: Project; lead?: boolean }> = ({
  project,
  lead,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const media = project.cardMedia ?? project.media;
  const isVideo = media.type === "video" && !!media.src;

  // "MASc thesis · In progress" → badge on the photo + "MASc thesis" below.
  const statusParts = project.status.split(" · ");
  const inProgress = statusParts.some((part) => /in progress/i.test(part));
  const statusText = statusParts
    .filter((part) => !/in progress/i.test(part))
    .join(" · ");

  // Videos show their poster until hovered or focused, then play muted.
  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.play().catch(() => undefined);
  };
  const stop = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };

  return (
    <Card
      href={`/projects/${project.slug}`}
      $lead={lead}
      onMouseEnter={isVideo ? play : undefined}
      onMouseLeave={isVideo ? stop : undefined}
      onFocus={isVideo ? play : undefined}
      onBlur={isVideo ? stop : undefined}
    >
      <MediaBox $lead={lead}>
        {isVideo ? (
          <>
            <video
              ref={videoRef}
              src={media.src}
              poster={media.poster}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
            />
            <VideoBadge aria-hidden="true">▶ VIDEO</VideoBadge>
          </>
        ) : media.src ? (
          <img
            src={media.src}
            alt={media.alt ?? ""}
            loading={lead ? "eager" : "lazy"}
          />
        ) : null}
        {inProgress && <InProgressBadge>In progress</InProgressBadge>}
      </MediaBox>
      <Body $lead={lead}>
        {statusText && <Status>{statusText}</Status>}
        <TitleRow>
          <Title $lead={lead}>{project.shortTitle ?? project.title}</Title>
          <Arrow aria-hidden="true">→</Arrow>
        </TitleRow>
        <Result $lead={lead}>{project.result ?? project.teaser}</Result>
      </Body>
    </Card>
  );
};

const ProjectsSection: React.FC = () => {
  const lead = bySlug(LEAD_SLUG);
  const grid = GRID_SLUGS.map(bySlug);
  const archivedCount = PROJECTS.filter((p) => !p.featured).length;

  return (
    <ProjectsContainer>
      <SectionLabel id="project-title">Selected work</SectionLabel>
      <Grid>
        <ProjectCard project={lead} lead />
        {grid.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </Grid>
      <SeeAllRow>
        <SeeAllLink href="/projects" $primary>
          View all projects →
        </SeeAllLink>
        <SeeAllLink href="/projects#archive">
          Archive · {archivedCount} more →
        </SeeAllLink>
      </SeeAllRow>
    </ProjectsContainer>
  );
};

export default ProjectsSection;
