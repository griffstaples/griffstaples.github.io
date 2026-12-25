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

const RowRight = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
`;

const CATEGORY_ORDER: ProjectCategory[] = ["field", "research", "work", "software"];

const Row = styled(Link)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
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
`;

const RowMain = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  flex: 1;
`;

const RowLeft = styled.div`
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
  white-space: nowrap;
`;

const Archive = styled.details`
  margin-bottom: 48px;
  scroll-margin-top: 24px;

  &[open] > summary .chevron {
    transform: rotate(90deg);
  }
`;

const ArchiveSummary = styled.summary`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
  cursor: pointer;
  list-style: none;
  padding: 16px 0;
  border-top: 1px solid ${Colours.GunMetalBlue};
  border-bottom: 1px solid ${Colours.GunMetalBlue};
  margin-bottom: 32px;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;
  letter-spacing: 0.04em;
  color: ${Colours.TextMuted};

  &::-webkit-details-marker {
    display: none;
  }

  &:hover {
    color: ${Colours.NeonBlue};
  }
`;

const Chevron = styled.span.attrs({ className: "chevron" })`
  display: inline-block;
  transition: transform 0.15s ease;
`;

const ArchiveNote = styled.span`
  color: ${Colours.TextDim};
  font-size: 12px;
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
                <RowMain>
                  <ProjectThumbnail project={project} />
                  <RowLeft>
                    <RowTitle>{project.title}</RowTitle>
                    <RowTeaser>{project.teaser}</RowTeaser>
                  </RowLeft>
                </RowMain>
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
                <span>Archive · {archived.length} more projects</span>
                <ArchiveNote>older work, side projects and software roles</ArchiveNote>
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
