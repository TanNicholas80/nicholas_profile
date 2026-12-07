"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import type { SocialLink } from "@prisma/client";
import { submitContactAction } from "@/server/actions/contact";
import {
  contactFormSchema,
  type ContactFormInput,
} from "@/server/validators/content";
import { sendAnalyticsEvent } from "@/lib/analytics-client";
import { SocialIcon } from "@/components/public/social-icon";

interface ContactSectionProps {
  email: string;
  location: string;
  socials: SocialLink[];
}

export function ContactSection({
  email,
  location,
  socials,
}: ContactSectionProps) {
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      toast.success("Email copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Unable to copy email.");
    }
  };

  const onSubmit = (values: ContactFormInput) => {
    startTransition(async () => {
      const result = await submitContactAction(values);
      if (!result.ok) {
        if (result.fieldErrors) {
          for (const [field, msgs] of Object.entries(result.fieldErrors)) {
            if (msgs?.[0]) {
              setError(field as keyof ContactFormInput, { message: msgs[0] });
            }
          }
        }
        toast.error(result.error);
        return;
      }

      setSubmitted(true);
      reset();
      toast.success(result.message ?? "Message sent successfully.");
    });
  };

  return (
    <section
      id="contact"
      data-motion="contact"
      className="py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
          <div>
            <span className="editorial-tag text-champagne">(07) CONTACT</span>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.025em] text-alabaster">
              Initiate a{" "}
              <span className="font-serif italic font-normal text-champagne">
                conversation
              </span>
              .
            </h2>
          </div>
          <span className="editorial-tag text-stone-muted">
            RESPONSE WITHIN 24H
          </span>
        </div>

        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left: Direct Email & Tracked Social Channels */}
          <div className="space-y-8 lg:col-span-5">
            <p className="text-base leading-relaxed text-stone-muted">
              Whether you are hiring a senior full-stack engineer, planning a
              flagship product build, or exploring a technical partnership, send
              a note directly below.
            </p>

            <div className="border border-white/10 bg-[#0D0D10] p-6">
              <p className="editorial-tag text-stone-muted">DIRECT EMAIL</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${email}`}
                  className="font-display text-lg font-medium text-alabaster transition-colors hover:text-champagne"
                >
                  {email}
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-muted transition-colors hover:border-champagne/60 hover:text-champagne"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <p className="mt-3 text-xs text-stone-muted">Based in {location}</p>
            </div>

            {socials.length > 0 && (
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target={social.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel={
                      social.url.startsWith("mailto:")
                        ? undefined
                        : "noopener noreferrer"
                    }
                    onClick={() =>
                      sendAnalyticsEvent({
                        eventType: "SOCIAL_CLICK",
                        path: "/#contact",
                        targetLabel: social.platform,
                      })
                    }
                    className="group flex items-center justify-between py-4 transition-colors hover:text-champagne"
                  >
                    <span className="flex items-center gap-3">
                      <SocialIcon
                        iconKey={social.iconKey}
                        className="h-4 w-4 text-champagne"
                      />
                      <span className="font-medium text-alabaster transition-colors group-hover:text-champagne">
                        {social.platform}
                      </span>
                      <span className="text-xs text-stone-muted">
                        {social.label}
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-stone-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-champagne" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right: Validated Contact Form */}
          <div className="lg:col-span-7">
            <div className="border border-white/10 bg-[#0D0D10] p-6 sm:p-8">
              {submitted ? (
                <div className="space-y-4 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-champagne/40 bg-champagne/10 text-champagne">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-2xl font-medium text-alabaster">
                    Inquiry received.
                  </h3>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-stone-muted">
                    Thank you for writing in. Your message is now in my inbox and
                    I will respond personally within 24 business hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 inline-flex cursor-pointer border border-white/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-alabaster transition-colors hover:border-champagne hover:text-champagne"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-5"
                  noValidate
                >
                  {/* Anti-bot honeypot field (hidden from assistive tech & humans) */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      {...register("website")}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-name"
                        className="editorial-tag block text-stone-muted"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Alex Mercer"
                        disabled={isPending}
                        {...register("name")}
                        className="h-11 w-full border border-white/12 bg-[#080808] px-3.5 text-sm text-alabaster placeholder:text-white/45 focus:border-champagne focus:outline-none"
                      />
                      {errors.name && (
                        <p className="text-xs text-red-400">{errors.name.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="editorial-tag block text-stone-muted"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        placeholder="alex@company.com"
                        disabled={isPending}
                        {...register("email")}
                        className="h-11 w-full border border-white/12 bg-[#080808] px-3.5 text-sm text-alabaster placeholder:text-white/45 focus:border-champagne focus:outline-none"
                      />
                      {errors.email && (
                        <p className="text-xs text-red-400">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-subject"
                      className="editorial-tag block text-stone-muted"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      placeholder="Senior Full-Stack Role / New Product Build"
                      disabled={isPending}
                      {...register("subject")}
                      className="h-11 w-full border border-white/12 bg-[#080808] px-3.5 text-sm text-alabaster placeholder:text-white/45 focus:border-champagne focus:outline-none"
                    />
                    {errors.subject && (
                      <p className="text-xs text-red-400">{errors.subject.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-message"
                      className="editorial-tag block text-stone-muted"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      placeholder="Share your timeline, scope, or role details..."
                      disabled={isPending}
                      {...register("message")}
                      className="w-full border border-white/12 bg-[#080808] p-3.5 text-sm text-alabaster placeholder:text-white/45 focus:border-champagne focus:outline-none"
                    />
                    {errors.message && (
                      <p className="text-xs text-red-400">{errors.message.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="group inline-flex w-full cursor-pointer items-center justify-center gap-2.5 bg-alabaster px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-obsidian transition-colors hover:bg-champagne disabled:opacity-50 sm:w-auto"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending Inquiry...
                      </>
                    ) : (
                      <>
                        Send Inquiry
                        <Send className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

