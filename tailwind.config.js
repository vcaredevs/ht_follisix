/** Brand tokens from the Follisix design. Preflight is off so Tailwind never resets the hand-tuned design in css/styles.css. */
module.exports = {
  content: ["./index.html", "./js/**/*.js"],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: { obsidian: "#080808", charcoal: "#19140D", bronze: "#5A3913", gold: "#D4A437", champagne: "#FFE3A0", ivory: "#F4EEE3" },
      fontFamily: { display: ["Manrope", "Helvetica Neue", "Arial", "sans-serif"], body: ["Inter", "system-ui", "sans-serif"], serif: ["Cormorant Garamond", "Georgia", "serif"] },
      transitionTimingFunction: { luxe: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
};
