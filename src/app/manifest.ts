import type { MetadataRoute } from "next";

/** Lets the browser install the site as an app with its own window. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "English AI Hub",
    short_name: "English AI Hub",
    start_url: "/",
    display: "standalone",
    background_color: "#F0F3FC",
    theme_color: "#F0F3FC",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
