import { useState } from "react";
import styled, { keyframes } from "styled-components";
import { sourceCodePro } from "styles/Fonts";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import { SectionLabel } from "components/global/SectionLabel";

const FORM_ENDPOINT = "https://formspree.io/f/xqkgloga";
const MESSAGE_MAX = 2000;
const TOPICS = ["A role", "A collaboration", "Just saying hi"];

type Status = "idle" | "sending" | "sent" | "error";

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(0, 239, 255, 0.6); }
  70% { box-shadow: 0 0 0 8px rgba(0, 239, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(0, 239, 255, 0); }
`;

const ContactsContainer = styled.div`
  padding: 0 16px;
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;

  @media (min-width: ${Breakpoints.medium}) {
    grid-template-columns: 5fr 7fr;
    gap: 36px;
    align-items: start;
  }
`;

const Pitch = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Availability = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  align-self: flex-start;
  padding: 5px 11px;
  border: 1px solid rgba(0, 239, 255, 0.45);
  border-radius: 999px;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${Colours.NeonBlue};

  &::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background-color: ${Colours.NeonBlue};
    animation: ${pulse} 2s ease-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`;

const PitchHeading = styled.h2`
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
  color: ${Colours.TextRegular};
`;

const Accent = styled.span`
  color: ${Colours.NeonBlue};
`;

const PitchText = styled.p`
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: ${Colours.TextMuted};
`;

const PitchMeta = styled.p`
  margin: 4px 0 0;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  color: ${Colours.TextDim};
`;

const Panel = styled.div`
  border: 1px solid ${Colours.GunMetalBlue};
  border-radius: 10px;
  background-color: rgba(0, 0, 0, 0.22);
  overflow: hidden;
`;

const PanelBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid ${Colours.GunMetalBlue};
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
`;

const Dots = styled.span`
  display: inline-flex;
  gap: 6px;

  & > span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: ${Colours.GunMetalBlue};
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 20px 18px 22px;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;

  @media (min-width: ${Breakpoints.small}) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FieldLabel = styled.span`
  display: flex;
  justify-content: space-between;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
`;

const fieldStyles = `
  width: 100%;
  box-sizing: border-box;
  border-radius: 6px;
  border: 1px solid ${Colours.GunMetalBlue};
  background-color: ${Colours.BackgroundColorDark};
  color: ${Colours.TextRegular};
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &::placeholder {
    color: ${Colours.TextDim};
  }

  &:focus {
    outline: none;
    border-color: ${Colours.NeonBlue};
    box-shadow: 0 0 0 3px rgba(0, 239, 255, 0.15);
  }
`;

const Input = styled.input`
  ${fieldStyles}
  height: 42px;
  padding: 0 12px;
`;

const TextArea = styled.textarea`
  ${fieldStyles}
  min-height: 130px;
  padding: 11px 12px;
  line-height: 1.5;
  resize: vertical;
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Chip = styled.button<{ $active: boolean }>`
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid
    ${(props) =>
      props.$active ? Colours.NeonBlue : "rgba(255, 255, 255, 0.25)"};
  background-color: ${(props) =>
    props.$active ? "rgba(0, 239, 255, 0.12)" : "transparent"};
  color: ${(props) => (props.$active ? Colours.NeonBlue : Colours.TextMuted)};
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;

  &:hover {
    border-color: ${Colours.NeonBlue};
    color: ${Colours.NeonBlue};
  }
`;

// Formspree drops submissions that fill this in; people never see it.
const Honeypot = styled.input`
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 2px;
`;

const Submit = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 22px;
  border: none;
  border-radius: 6px;
  background-color: ${Colours.NeonBlue};
  color: #06292d;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    background-color 0.15s ease;

  &:hover:not(:disabled),
  &:focus-visible {
    transform: translateY(-2px);
    background-color: #5cf5ff;
    box-shadow: 0 6px 20px rgba(0, 239, 255, 0.25);
  }

  &:disabled {
    cursor: progress;
    opacity: 0.7;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover:not(:disabled),
    &:focus-visible {
      transform: none;
    }
  }
`;

const ErrorText = styled.p`
  margin: 0;
  font-size: 13px;
  color: ${Colours.TextMuted};
`;

const Sent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 32px 22px 34px;
`;

const SentIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid ${Colours.NeonBlue};
  color: ${Colours.NeonBlue};
  font-size: 18px;
  box-shadow: 0 0 18px rgba(0, 239, 255, 0.3);
`;

const SentTitle = styled.h3`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: ${Colours.TextRegular};
`;

const TextButton = styled.button`
  padding: 0;
  border: none;
  background: none;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 12px;
  color: ${Colours.TextDim};
  cursor: pointer;

  &:hover {
    color: ${Colours.NeonBlue};
  }
`;

const ContactSection: React.FC = () => {
  const [status, setStatus] = useState<Status>("idle");
  const [topic, setTopic] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [sentName, setSentName] = useState("");

  // Posts to Formspree in place. Without JavaScript the form still submits
  // normally through its action attribute.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`Formspree ${response.status}`);
      setSentName(String(data.get("fullname") ?? "").split(" ")[0]);
      setStatus("sent");
      form.reset();
      setMessage("");
      setTopic(null);
    } catch {
      setStatus("error");
    }
  };

  return (
    <ContactsContainer>
      <SectionLabel id="contact-title">Contact</SectionLabel>
      <Layout>
        <Pitch>
          <Availability>Open to roles</Availability>
          <PitchHeading>
            Building robots for the real world?{" "}
            <Accent>Let&apos;s talk.</Accent>
          </PitchHeading>
          <PitchText>
            I&apos;m looking for roles in robotics and systems engineering,
            field work included. Send a note about a role, a project or a
            collaboration.
          </PitchText>
          <PitchMeta>Vancouver, BC · Pacific Time</PitchMeta>
        </Pitch>

        <Panel>
          <PanelBar>
            <span>New message</span>
            <Dots aria-hidden="true">
              <span />
              <span />
              <span />
            </Dots>
          </PanelBar>

          {status === "sent" ? (
            <Sent role="status">
              <SentIcon aria-hidden="true">✓</SentIcon>
              <SentTitle>
                Message sent{sentName ? `. Thanks, ${sentName}!` : "!"}
              </SentTitle>
              <PitchText>I&apos;ll get back to you by email.</PitchText>
              <TextButton type="button" onClick={() => setStatus("idle")}>
                Send another →
              </TextButton>
            </Sent>
          ) : (
            <Form action={FORM_ENDPOINT} method="POST" onSubmit={handleSubmit}>
              <Field as="div">
                <FieldLabel>What&apos;s it about?</FieldLabel>
                <Chips role="group" aria-label="Topic">
                  {TOPICS.map((option) => (
                    <Chip
                      key={option}
                      type="button"
                      $active={topic === option}
                      aria-pressed={topic === option}
                      onClick={() =>
                        setTopic((current) =>
                          current === option ? null : option,
                        )
                      }
                    >
                      {option}
                    </Chip>
                  ))}
                </Chips>
                <input type="hidden" name="topic" value={topic ?? ""} />
              </Field>

              <Row>
                <Field>
                  <FieldLabel>Name</FieldLabel>
                  <Input
                    type="text"
                    name="fullname"
                    placeholder="Full name"
                    autoComplete="name"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel>Email</FieldLabel>
                  <Input
                    type="email"
                    name="email"
                    placeholder="you@company.com"
                    autoComplete="email"
                    required
                  />
                </Field>
              </Row>

              <Field>
                <FieldLabel>
                  <span>Message</span>
                  <span aria-hidden="true">
                    {message.length}/{MESSAGE_MAX}
                  </span>
                </FieldLabel>
                <TextArea
                  name="message"
                  placeholder="What are you working on?"
                  maxLength={MESSAGE_MAX}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  required
                />
              </Field>

              <Honeypot
                type="text"
                name="_gotcha"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <Footer>
                <Submit type="submit" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Send message"}
                  <span aria-hidden="true">→</span>
                </Submit>
                {status === "error" && (
                  <ErrorText role="alert">
                    That didn&apos;t go through. Please try again, or reach me
                    on LinkedIn.
                  </ErrorText>
                )}
              </Footer>
            </Form>
          )}
        </Panel>
      </Layout>
    </ContactsContainer>
  );
};

export default ContactSection;
