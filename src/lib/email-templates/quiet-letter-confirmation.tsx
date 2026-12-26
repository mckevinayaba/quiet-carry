import React from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Hr,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { TemplateEntry } from "./registry";
import emailLogo from "@/assets/email-logo.asset.json";

interface Props {
  siteUrl?: string;
}

const QuietLetterConfirmation = ({ siteUrl = "https://thenoteyouneeded.today" }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your request is received. A quiet place for words, without the noise.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={brandHeader}>
          <Img
            src={`https://thenoteyouneeded.today${emailLogo.url}`}
            alt="The Note You Needed Today — stitched linen logo"
            width="132"
            height="132"
            style={logo}
          />
          <Text style={brandName}>The Note You Needed Today</Text>
          <Text style={brandLine}>Words for what you carry quietly.</Text>
        </Section>
        <Section style={letter}>
          <Text style={eyebrow}>A LETTER FROM THE STUDIO</Text>
          <Heading style={heading}>You are on the quiet list.</Heading>
          <Hr style={rule} />
          <Text style={salutation}>Dear You,</Text>
          <Text style={paragraph}>
            Thank you for asking for a quiet letter. Your subscription request has been received.
          </Text>
          <Text style={paragraph}>
            A few thoughtful words. A little space to breathe. Something to meet you where you are,
            without asking you to be anything else.
          </Text>
          <Text style={paragraph}>
            There is no confirmed daily delivery schedule yet. This is simply a note to let you know
            your request reached us.
          </Text>
          <Hr style={rule} />
          <Text style={signature}>With love,</Text>
          <Text style={signatureMark}>MAD ♡</Text>
        </Section>
        <Section style={footer}>
          <Text style={muted}>
            You received this confirmation because you asked for a quiet letter.
          </Text>
          <Text style={muted}>
            A question? Write to{" "}
            <Link href="mailto:hello@thenoteyouneeded.today" style={link}>
              hello@thenoteyouneeded.today
            </Link>
            .
          </Text>
          <Text style={siteLine}>
            <Link href={siteUrl} style={link}>
              thenoteyouneeded.today
            </Link>
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export const template = {
  component: QuietLetterConfirmation,
  subject: "You are on the quiet list.",
  displayName: "Quiet letter — confirmation",
  previewData: { siteUrl: "https://thenoteyouneeded.today" },
} satisfies TemplateEntry;

const main = {
  backgroundColor: "#ffffff",
  fontFamily: "Georgia, 'Times New Roman', serif",
  color: "#172331",
  margin: "0",
  padding: "24px 12px",
};

const container = {
  maxWidth: "580px",
  width: "100%",
  margin: "0 auto",
};

const brandHeader = {
  backgroundColor: "#0C1827",
  padding: "28px 24px 24px",
  textAlign: "center" as const,
};
const logo = { margin: "0 auto 18px", display: "block" };
const brandName = { color: "#F7F0E3", fontSize: "20px", lineHeight: "28px", margin: "0 0 6px" };
const brandLine = {
  color: "#DBC4A4",
  fontFamily: "Arial, Helvetica, sans-serif",
  fontSize: "12px",
  lineHeight: "20px",
  margin: "0",
};
const letter = {
  backgroundColor: "#F7F0E3",
  padding: "32px 24px 30px",
  borderBottom: "3px solid #772D38",
};
const eyebrow = {
  color: "#772D38",
  fontFamily: "Arial, Helvetica, sans-serif",
  fontSize: "10px",
  lineHeight: "18px",
  letterSpacing: "2px",
  margin: "0 0 16px",
};
const rule = { border: "0", borderTop: "1px solid #B88D5F", margin: "24px 0" };
const salutation = {
  color: "#172331",
  fontSize: "19px",
  lineHeight: "28px",
  fontStyle: "italic",
  margin: "0 0 16px",
};

const heading = {
  fontSize: "32px",
  lineHeight: "38px",
  fontWeight: 400 as const,
  margin: "0",
  color: "#172331",
};

const paragraph = {
  fontSize: "17px",
  lineHeight: "28px",
  margin: "0 0 18px",
  color: "#172331",
};

const signature = {
  fontSize: "17px",
  lineHeight: "26px",
  margin: "0",
  color: "#172331",
};

const signatureMark = {
  fontSize: "24px",
  lineHeight: "32px",
  fontStyle: "italic",
  color: "#772D38",
  margin: "4px 0 0",
};
const footer = { padding: "24px 20px 8px", textAlign: "center" as const };
const muted = {
  fontFamily: "Arial, Helvetica, sans-serif",
  fontSize: "13px",
  lineHeight: "20px",
  margin: "0 0 10px",
  color: "#536070",
};

const siteLine = { ...muted, margin: "18px 0 0" };
const link = {
  color: "#772D38",
  textDecoration: "underline",
};
