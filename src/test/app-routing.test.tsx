import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    "/register",
    "/request-staff",
    "/login",
    "/forgot-password",
    "/reset-password",
    "/contact",
    "/privacy",
    "/terms",
    "/seeker",
    "/seeker/profile",
    "/employer",
    "/employer/requests",
    "/employer/candidates",
    "/admin",
    "/admin/seekers",
  ])("has a page for %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const last = router.matchRoutes(path).at(-1);

    expect(last?.routeId).not.toBe(rootRouteId);
    expect(last?.pathname.replace(/\/$/, "")).toBe(path);
  });
});
