import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { content } from "@/content";

const { notFound } = content.copy;

export const metadata: Metadata = { title: notFound.title };

export default function NotFound() {
  return (
    <main className="surface-ink blueprint-grid flex min-h-svh items-center">
      <Container className="flex flex-col items-start gap-8 py-16">
        <p className="font-mono text-mono-s text-muted">{notFound.log}</p>
        <h1 className="font-display text-display-l font-semibold text-balance">{notFound.title}</h1>
        <p className="max-w-xl font-body text-body-l text-muted">{notFound.body}</p>
        <ButtonLink href="/">{notFound.home}</ButtonLink>
      </Container>
    </main>
  );
}
