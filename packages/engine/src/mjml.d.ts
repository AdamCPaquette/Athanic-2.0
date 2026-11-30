declare module "mjml" {
  interface MjmlError {
    line: number;
    message: string;
  }
  export default function mjml2html(
    input: string,
    options?: { validationLevel?: "strict" | "soft" | "skip"; filePath?: string },
  ): Promise<{ html: string; errors?: MjmlError[] }> | { html: string; errors?: MjmlError[] };
}
