import fs from "fs";
import path from "path";

export const deleteUploadedFile = (relativeUrl) => {
  if (!relativeUrl || !relativeUrl.startsWith("/uploads/")) {
    return;
  }

  const filename = relativeUrl.replace("/uploads/", "");
  const targetPath = path.resolve("backend", "uploads", filename);

  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
};
