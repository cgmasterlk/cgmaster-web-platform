import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadResult: any = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          resource_type: "auto",
          folder: "cgmaster",
          // PDF සහ raw files properly handle කරන්න
          access_mode: "public",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      )
      .end(buffer);
  });

  // Resource type අනුව correct URL return කරනවා
  let fileUrl = uploadResult.secure_url;

  // PDF/raw files image URL ට replace වෙනවා - fix කරනවා
  if (uploadResult.resource_type === "raw") {
    fileUrl = fileUrl.replace("/image/upload/", "/raw/upload/");
  }

  return NextResponse.json({
    url: fileUrl,
    resource_type: uploadResult.resource_type,
  });
}