"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";

export interface PublicFaqItem {
  id: string;
  question: string;
  safeAnswerHtml: string;
  category: string;
}

export function FaqSection({ faqs }: { faqs: PublicFaqItem[] }) {
  if (faqs.length === 0) return null;

  return (
    <section
      id="faq"
      data-motion="faq"
      className="border-b border-white/[0.09] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="editorial-tag text-champagne">(06) FAQ</span>
            <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.04] tracking-[-0.025em] text-alabaster">
              Common{" "}
              <span className="font-serif italic font-normal text-champagne">
                questions
              </span>
              .
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-muted">
              Straightforward answers on engineering process, availability, and
              how we can collaborate effectively.
            </p>
          </div>

          <div className="lg:col-span-8">
            <Accordion.Root
              type="single"
              collapsible
              defaultValue={faqs[0]?.id}
              className="divide-y divide-white/[0.09] border-y border-white/[0.09]"
            >
              {faqs.map((faq, idx) => (
                <Accordion.Item key={faq.id} value={faq.id} className="group">
                  <Accordion.Header>
                    <Accordion.Trigger className="flex w-full cursor-pointer items-center justify-between gap-4 py-6 text-left transition-colors hover:text-champagne [&[data-state=open]>span:last-child]:rotate-45 [&[data-state=open]>span:last-child]:border-champagne [&[data-state=open]>span:last-child]:text-champagne">
                      <span className="flex items-baseline gap-4">
                        <span className="editorial-tag shrink-0 text-stone-muted">
                          / {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-lg font-medium text-alabaster transition-colors group-hover:text-champagne sm:text-xl">
                          {faq.question}
                        </span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/15 text-stone-muted transition-all duration-300">
                        <Plus className="h-4 w-4" />
                      </span>
                    </Accordion.Trigger>
                  </Accordion.Header>

                  <Accordion.Content className="overflow-hidden pb-6 pl-0 sm:pl-12">
                    <div
                      className="obsidian-prose text-sm leading-relaxed sm:text-base"
                      dangerouslySetInnerHTML={{ __html: faq.safeAnswerHtml }}
                    />
                  </Accordion.Content>
                </Accordion.Item>
              ))}
            </Accordion.Root>
          </div>
        </div>
      </div>
    </section>
  );
}

