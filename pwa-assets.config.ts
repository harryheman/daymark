import {
  defineConfig,
  minimal2023Preset,
} from "@vite-pwa/assets-generator/config";

export default defineConfig({
  headLinkOptions: {
    preset: "2023",
  },
  preset: {
    ...minimal2023Preset,
    maskable: {
      sizes: [512],
      padding: 0.24,
      resizeOptions: { fit: "contain", background: "#322c27" },
    },
    apple: {
      sizes: [180],
      padding: 0.18,
      resizeOptions: { fit: "contain", background: "#322c27" },
    },
  },
  images: ["public/favicon.svg"],
});
