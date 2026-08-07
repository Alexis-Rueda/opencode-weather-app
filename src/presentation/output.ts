import { c } from "../utils/colors.ts";

export const output = {
  line: (text = "") => console.log(text),
  dim: (text: string) => console.log(c.dim(text)),
  green: (text: string) => console.log(c.green(text)),
  red: (text: string) => console.log(c.red(text)),
};
