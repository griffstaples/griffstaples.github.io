import styled from "styled-components";
import { Colours } from "styles/Colours";
import type { Project } from "data/projects";

const ThumbBox = styled.div<{ $size: number }>`
  width: ${(props) => props.$size}px;
  height: ${(props) => props.$size}px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  border: 1px dashed ${Colours.GunMetalBlue};
  background-color: ${Colours.BackgroundColorDark};
`;

const ThumbImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

interface Props {
  project: Project;
  size?: number;
  className?: string;
}

export const ProjectThumbnail: React.FC<Props> = ({
  project,
  size = 56,
  className,
}) => {
  const media = project.cardMedia ?? project.media;
  const src =
    media.type === "image"
      ? media.src
      : media.type === "video"
      ? media.poster
      : undefined;
  return (
    <ThumbBox $size={size} className={className}>
      {src && <ThumbImage src={src} alt="" loading="lazy" />}
    </ThumbBox>
  );
};

export default ProjectThumbnail;
