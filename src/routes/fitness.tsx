import { createFileRoute, redirect } from "@tanstack/react-router";

// /fitness is not a router page: the mini-site lives in public/fitness/ and is
// served as static files. Send the visitor to the real static index.html with a
// full-page redirect so it also works when the URL is first requested on the server.
export const Route = createFileRoute("/fitness")({
  head: () => ({
    meta: [
      { title: "Live Workout · לוח דופק חי" },
      {
        name: "description",
        content:
          "לוח דופק חי לאימון - דף סטטי נפרד ממערכת ה-CRM של איילון טאסק.",
      },
    ],
  }),
  loader: () => {
    throw redirect({ href: "/fitness/index.html" });
  },
  component: FitnessRedirect,
});

function FitnessRedirect() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <a
        href="/fitness/index.html"
        className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        פותח את לוח הדופק…
      </a>
    </main>
  );
}
