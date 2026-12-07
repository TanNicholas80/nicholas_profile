import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

interface ContactAutoReplyEmailProps {
  senderName: string;
  subject: string;
  ownerName: string;
}

export function ContactAutoReplyEmail({
  senderName,
  subject,
  ownerName,
}: ContactAutoReplyEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Thank you for reaching out — {ownerName}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Text style={styles.eyebrow}>NICHOLAS.</Text>
          <Heading style={styles.heading}>Message received.</Heading>
          <Text style={styles.paragraph}>Hi {senderName},</Text>
          <Text style={styles.paragraph}>
            Thank you for getting in touch regarding{" "}
            <strong>&ldquo;{subject}&rdquo;</strong>. I have received your message
            and will respond personally within 24 business hours.
          </Text>
          <Hr style={styles.hr} />
          <Text style={styles.footer}>
            Best regards, {ownerName} — Full-Stack Software Engineer
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: {
    backgroundColor: "#080808",
    color: "#F2F2F0",
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    padding: "32px 16px",
  },
  container: {
    maxWidth: "540px",
    margin: "0 auto",
    backgroundColor: "#111114",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "32px",
  },
  eyebrow: {
    fontSize: "12px",
    letterSpacing: "0.22em",
    color: "#C9A96E",
    margin: "0 0 12px",
  },
  heading: {
    fontSize: "22px",
    fontWeight: 500,
    color: "#F2F2F0",
    margin: "0 0 18px",
  },
  paragraph: {
    fontSize: "14px",
    lineHeight: "1.7",
    color: "#D4D4D8",
    margin: "0 0 14px",
  },
  hr: {
    borderColor: "rgba(255,255,255,0.1)",
    margin: "24px 0 16px",
  },
  footer: {
    fontSize: "12px",
    color: "#8E8E93",
    margin: 0,
  },
};

