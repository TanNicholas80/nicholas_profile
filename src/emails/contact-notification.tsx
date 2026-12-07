import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface ContactNotificationEmailProps {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function ContactNotificationEmail({
  name,
  email,
  subject,
  message,
}: ContactNotificationEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>New portfolio inquiry from {name}: {subject}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Text style={styles.eyebrow}>( NEW INQUIRY — NICHOLAS PORTFOLIO )</Text>
          <Heading style={styles.heading}>{subject}</Heading>
          <Section style={styles.metaBox}>
            <Text style={styles.metaText}>
              <strong>From:</strong> {name} ({email})
            </Text>
          </Section>
          <Section style={styles.messageBox}>
            <Text style={styles.messageText}>{message}</Text>
          </Section>
          <Hr style={styles.hr} />
          <Text style={styles.footer}>
            Saved in your Admin CMS Contact Inbox. Reply directly to {email}.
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
    maxWidth: "560px",
    margin: "0 auto",
    backgroundColor: "#111114",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "32px",
  },
  eyebrow: {
    fontSize: "11px",
    letterSpacing: "0.2em",
    color: "#C9A96E",
    textTransform: "uppercase" as const,
    margin: "0 0 12px",
  },
  heading: {
    fontSize: "22px",
    fontWeight: 500,
    color: "#F2F2F0",
    margin: "0 0 20px",
  },
  metaBox: {
    backgroundColor: "#0C0C0F",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "6px",
    padding: "12px 16px",
    marginBottom: "16px",
  },
  metaText: {
    fontSize: "13px",
    color: "#A1A1AA",
    margin: 0,
  },
  messageBox: {
    backgroundColor: "#0C0C0F",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "6px",
    padding: "16px",
  },
  messageText: {
    fontSize: "14px",
    lineHeight: "1.65",
    color: "#F2F2F0",
    whiteSpace: "pre-wrap" as const,
    margin: 0,
  },
  hr: {
    borderColor: "rgba(255,255,255,0.1)",
    margin: "24px 0 16px",
  },
  footer: {
    fontSize: "12px",
    color: "#6B6B73",
    margin: 0,
  },
};

