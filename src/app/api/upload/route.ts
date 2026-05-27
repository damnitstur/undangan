import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// Initialize S3 client for Cloudflare R2
const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file || file.size === 0) {
      return NextResponse.json(
        { success: false, error: "Tidak ada berkas yang diunggah" },
        { status: 400 }
      );
    }

    // Check credentials
    if (
      !process.env.R2_ACCOUNT_ID ||
      !process.env.R2_ACCESS_KEY_ID ||
      !process.env.R2_SECRET_ACCESS_KEY ||
      !process.env.R2_BUCKET_NAME ||
      !process.env.R2_PUBLIC_URL
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Konfigurasi Cloudflare R2 tidak lengkap di server (.env)",
        },
        { status: 500 }
      );
    }

    // Determine folder structure based on mime type
    const isImage = file.type.startsWith("image/");
    const isAudio = file.type.startsWith("audio/");
    const folder = isImage ? "images" : isAudio ? "audio" : "others";

    // Generate unique name
    const fileExtension = file.name.split(".").pop() || "";
    const uniqueFilename = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)}.${fileExtension}`;
    const key = `${folder}/${uniqueFilename}`;

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Cloudflare R2
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: file.type,
      })
    );

    // Build public access URL
    const baseUrl = process.env.R2_PUBLIC_URL.replace(/\/$/, "");
    const publicUrl = `${baseUrl}/${key}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      name: file.name,
      size: file.size,
    });
  } catch (error: any) {
    console.error("Terjadi kesalahan saat mengunggah file ke R2:", error);
    return NextResponse.json(
      {
        success: false,
        error: `Gagal mengunggah berkas: ${error.message || error}`,
      },
      { status: 550 }
    );
  }
}
