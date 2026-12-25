import Link from "next/link";
import styled from "styled-components";
import { Colours } from "styles/Colours";
import { sourceCodePro } from "styles/Fonts";
import { PROJECTS } from "data/projects";
import { ProjectThumbnail } from "components/global/ProjectThumbnail";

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

const List = styled.div`
  display: flex;
  flex-direction: column;
`;

const Row = styled(Link)`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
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

const RowText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
`;

const RowTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${Colours.TextRegular};
`;

const RowResult = styled.div`
  font-size: 13px;
  line-height: 1.5;
  color: ${Colours.TextMuted};
`;

const RowArrow = styled.span`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  color: ${Colours.TextDim};
  flex-shrink: 0;
`;

const SeeAllRow = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 28px;
  padding-top: 32px;
`;

const SeeAllLink = styled(Link)`
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;
  color: ${Colours.TextMuted};
  text-decoration: none;

  &:hover {
    color: ${Colours.NeonBlue};
  }
`;

const ProjectsSection: React.FC = () => {
  const featured = PROJECTS.filter((project) => project.featured);

  return (
    <ProjectsContainer>
      <SectionLabel id="project-title">Selected work</SectionLabel>
      <List>
        {featured.map((project) => (
          <Row key={project.slug} href={`/projects/${project.slug}`}>
            <ProjectThumbnail project={project} size={44} />
            <RowText>
              <RowTitle>{project.shortTitle ?? project.title}</RowTitle>
              <RowResult>{project.result ?? project.teaser}</RowResult>
            </RowText>
            <RowArrow>→</RowArrow>
          </Row>
        ))}
      </List>
      <SeeAllRow>
        <SeeAllLink href="/projects">All projects →</SeeAllLink>
        <SeeAllLink href="/projects#archive">
          Archive · {PROJECTS.length - featured.length} more →
        </SeeAllLink>
      </SeeAllRow>
    </ProjectsContainer>
  );
};

export default ProjectsSection;
