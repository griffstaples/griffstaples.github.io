import { useEffect, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import styled from "styled-components";
import { Colours } from "styles/Colours";
import { sourceCodePro } from "styles/Fonts";
import { Breakpoints } from "styles/Breakpoints";
import { PROJECTS, CATEGORY_LABELS } from "data/projects";
import type { Project, ProjectCategory } from "data/projects";
import Footer from "components/home/Footer";
import { MenuIcon, GithubIcon, LinkedInIcon } from "components/global/Attributions";
import { ProjectThumbnail } from "components/global/ProjectThumbnail";

const Page = styled.div`
  background-image: linear-gradient(
    to bottom,
    ${Colours.BackgroundColorDark},
    ${Colours.BackgroundColor}
  );
  color: ${Colours.TextRegular};
  min-height: 100vh;
  display: flex;
  justify-content: center;
`;

const Frame = styled.div`
  width: 100%;
  max-width: 760px;
  padding: 0 24px;
  box-sizing: border-box;
`;

const BackLink = styled(Link)`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  letter-spacing: 0.04em;
  color: ${Colours.TextMuted};
  text-decoration: none;

  &:hover {
    color: ${Colours.NeonBlue};
  }
`;

const Title = styled.h1`
  font-size: 30px;
  margin: 24px 0 40px;

  @media (min-width: ${Breakpoints.small}) {
    font-size: 36px;
  }
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 48px;
`;

const GroupLabel = styled.h2`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
  margin: 0 0 12px;
`;

// Phones: date and status sit under the teaser. Wider screens: they move
// to a right-hand column.
const RowRight = styled.div`
  grid-area: meta;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;

  @media (min-width: ${Breakpoints.medium}) {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: flex-end;
    gap: 4px;
  }
`;

const CATEGORY_ORDER: ProjectCategory[] = ["field", "research", "work", "software"];

const Row = styled(Link)`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  grid-template-areas:
    "thumb main"
    "thumb meta";
  align-items: start;
  gap: 8px 14px;
  padding: 20px 0;
  border-top: 1px solid ${Colours.GunMetalBlue};
  text-decoration: none;
  color: inherit;
  transition: opacity 0.15s ease;

  &:last-child {
    border-bottom: 1px solid ${Colours.GunMetalBlue};
  }

  &:hover {
    opacity: 0.72;
  }

  @media (min-width: ${Breakpoints.medium}) {
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas: "thumb main meta";
    align-items: center;
    column-gap: 16px;
  }
`;

const RowThumb = styled(ProjectThumbnail)`
  grid-area: thumb;
`;

const RowLeft = styled.div`
  grid-area: main;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

const RowTitle = styled.h3`
  font-size: 17px;
  margin: 0;
  color: ${Colours.TextRegular};
`;

const RowTeaser = styled.div`
  font-size: 13px;
  color: ${Colours.TextMuted};
  max-width: 50ch;
`;

const RowStatus = styled.div`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  color: ${Colours.TextDim};

  @media (min-width: ${Breakpoints.medium}) {
    white-space: nowrap;
  }
`;

const Archive = styled.details`
  margin-bottom: 48px;
  scroll-margin-top: 24px;

  &[open] > summary .chevron {
    transform: rotate(90deg);
  }

  &[open] > summary .archive-action::after {
    content: "Hide";
  }
`;

// A full-width ghost button, so the archive reads as something to open
// rather than as a divider.
const ArchiveSummary = styled.summary`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: baseline;
  column-gap: 12px;
  cursor: pointer;
  list-style: none;
  padding: 16px 20px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 2px;
  margin-bottom: 32px;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 14px;
  letter-spacing: 0.03em;
  color: ${Colours.TextRegular};
  transition: border-color 0.15s ease, color 0.15s ease;

  &::-webkit-details-marker {
    display: none;
  }

  &:hover,
  &:focus-visible {
    border-color: ${Colours.NeonBlue};
    color: ${Colours.NeonBlue};
  }
`;

const Chevron = styled.span.attrs({ className: "chevron" })`
  display: inline-block;
  color: ${Colours.NeonBlue};
  font-weight: 700;
  transition: transform 0.15s ease;
`;

const ArchiveText = styled.span`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
`;

const ArchiveTitle = styled.span`
  font-weight: 700;
`;

const ArchiveNote = styled.span`
  color: ${Colours.TextMuted};
  font-size: 12px;
`;

const ArchiveAction = styled.span.attrs({ className: "archive-action" })`
  font-size: 12px;
  color: ${Colours.NeonBlue};

  &::after {
    content: "Show";
  }
`;

const ProjectGroups: React.FC<{ projects: Project[] }> = ({ projects }) => (
  <>
    {CATEGORY_ORDER.map((category) => {
      const group = projects.filter((p) => p.category === category);
      if (group.length === 0) return null;
      return (
        <section key={category}>
          <GroupLabel>{CATEGORY_LABELS[category]}</GroupLabel>
          <List>
            {group.map((project) => (
              <Row key={project.slug} href={`/projects/${project.slug}`}>
                <RowThumb project={project} />
                <RowLeft>
                  <RowTitle>{project.title}</RowTitle>
                  <RowTeaser>{project.teaser}</RowTeaser>
                </RowLeft>
                <RowRight>
                  {project.period && <RowStatus>{project.period}</RowStatus>}
                  <RowStatus>{project.status}</RowStatus>
                </RowRight>
              </Row>
            ))}
          </List>
        </section>
      );
    })}
  </>
);

export default function ProjectsIndex() {
  const archiveRef = useRef<HTMLDetailsElement>(null);
  const highlighted = PROJECTS.filter((p) => p.featured);
  const archived = PROJECTS.filter((p) => !p.featured);

  // Links to /projects#archive should land on the archive already open.
  useEffect(() => {
    if (window.location.hash === "#archive" && archiveRef.current) {
      archiveRef.current.open = true;
      archiveRef.current.scrollIntoView();
    }
  }, []);

  return (
    <>
      <Head>
        <title>Projects — Griffin Staples</title>
        <meta
          name="description"
          content="Marine robotics, embedded systems, edge ML and software projects by Griffin Staples."
        />
        <link rel="icon" href="/website_favicon.svg" />
      </Head>
      <Page>
        <Frame>
          <BackLink href="/home">← Home</BackLink>
          <Title>Projects</Title>
          <ProjectGroups projects={highlighted} />
          {archived.length > 0 && (
            <Archive id="archive" ref={archiveRef}>
              <ArchiveSummary>
                <Chevron>›</Chevron>
                <ArchiveText>
                  <ArchiveTitle>Archive · {archived.length} more projects</ArchiveTitle>
                  <ArchiveNote>older work, side projects and software roles</ArchiveNote>
                </ArchiveText>
                <ArchiveAction aria-hidden="true" />
              </ArchiveSummary>
              <ProjectGroups projects={archived} />
            </Archive>
          )}
          <Footer>
            <>
              <MenuIcon />
              <GithubIcon />
              <LinkedInIcon />
            </>
          </Footer>
        </Frame>
      </Page>
    </>
  );
}
