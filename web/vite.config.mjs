import { copyFileSync, mkdirSync } from "node:fs";
export default {
  plugins: [
    {
      name: "local-ocr",
      closeBundle() {
        mkdirSync("dist/ocr", { recursive: true });
        for (const path of [
          "tesseract.js/dist/worker.min.js",
          "tesseract.js-core/tesseract-core-lstm.wasm.js",
          "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
          "@tesseract.js-data/tam/4.0.0_best_int/tam.traineddata.gz",
        ])
          copyFileSync(
            "node_modules/" + path,
            "dist/ocr/" + path.split("/").pop(),
          );
      },
    },
  ],
};
