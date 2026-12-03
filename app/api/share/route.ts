import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file || !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "이미지가 없습니다." }, { status: 400 });
    }

    // 파일 크기 제한 (2MB)
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: "이미지가 너무 큽니다." }, { status: 400 });
    }

    const timestamp = Date.now();
    const ext = file.type.includes("png") ? "png" : "jpg";
    const filename = `share/${timestamp}.${ext}`;

    const blob = await put(filename, file, {
      access: "public",
      contentType: file.type,
    });

    return NextResponse.json({ url: blob.url });
  } catch (err) {
    console.error("share upload error:", err);
    return NextResponse.json(
      { error: "공유 이미지 업로드 실패" },
      { status: 500 },
    );
  }
}
