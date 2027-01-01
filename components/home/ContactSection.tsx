import { useState } from "react";
import styled from "styled-components";
import { sourceCodePro } from "styles/Fonts";
import { Colours } from "styles/Colours";
import { Breakpoints } from "styles/Breakpoints";
import { SectionLabel } from "components/global/SectionLabel";

const FORM_ENDPOINT = "https://formspree.io/f/xqkgloga";
const MESSAGE_MAX = 2000;

type Status = "idle" | "sending" | "sent" | "error";

const ContactsContainer = styled.div`
  padding: 0 16px;
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;

  @media (min-width: ${Breakpoints.medium}) {
    grid-template-columns: 5fr 7fr;
    gap: 36px;
    align-items: start;
  }
`;

const Pitch = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const PitchHeading = styled.h2`
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
  color: ${Colours.TextRegular};
`;

const PitchText = styled.p`
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: ${Colours.TextMuted};
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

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
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${Colours.TextDim};
`;

const fieldStyles = `
  width: 100%;
  box-sizing: border-box;
  border-radius: 4px;
  border: 1px solid ${Colours.GunMetalBlue};
  background-color: ${Colours.BackgroundColorDark};
  color: ${Colours.TextRegular};
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;

  &::placeholder {
    color: ${Colours.TextDim};
  }

  &:focus {
    outline: none;
    border-color: ${Colours.NeonBlue};
  }
`;

const Input = styled.input`
  ${fieldStyles}
  height: 40px;
  padding: 0 12px;
`;

const TextArea = styled.textarea`
  ${fieldStyles}
  min-height: 120px;
  padding: 10px 12px;
  line-height: 1.5;
  resize: vertical;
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
`;

const Submit = styled.button`
  padding: 11px 24px;
  border: none;
  border-radius: 4px;
  background-color: ${Colours.NeonBlue};
  color: #06292d;
  font-family: ${sourceCodePro.style.fontFamily};
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    cursor: progress;
    opacity: 0.7;
  }
`;

const Note = styled.p`
  margin: 0;
  font-size: 13px;
  color: ${Colours.TextMuted};
`;

const Sent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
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

  // Posts to Formspree in place. Without JavaScript the form still submits
  // normally through its action attribute.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`Formspree ${response.status}`);
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <ContactsContainer>
      <SectionLabel id="contact-title">Contact</SectionLabel>
      <Layout>
        <Pitch>
          <PitchHeading>Let&apos;s talk.</PitchHeading>
          <PitchText>
            I&apos;m looking for roles in robotics and systems engineering,
            field work included. Send a note about a role, a project or a
            collaboration.
          </PitchText>
        </Pitch>

        {status === "sent" ? (
          <Sent role="status">
            <PitchText>
              Thanks! Your message was sent. I&apos;ll get back to you by email.
            </PitchText>
            <TextButton type="button" onClick={() => setStatus("idle")}>
              Send another →
            </TextButton>
          </Sent>
        ) : (
          <Form action={FORM_ENDPOINT} method="POST" onSubmit={handleSubmit}>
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
              <FieldLabel>Message</FieldLabel>
              <TextArea
                name="message"
                placeholder="What are you working on?"
                maxLength={MESSAGE_MAX}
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
              </Submit>
              {status === "error" && (
                <Note role="alert">
                  That didn&apos;t go through. Please try again, or reach me on
                  LinkedIn.
                </Note>
              )}
            </Footer>
          </Form>
        )}
      </Layout>
    </ContactsContainer>
  );
};

export default ContactSection;
