import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old bookmarks: the dashboard only repeated links the list pages have.
  redirects: async () => [{ source: "/admin/dashboard", destination: "/admin/quiz", permanent: false }],
};

export default nextConfig;