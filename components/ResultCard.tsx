"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import type { GenerateResult, SajuAnalysis, SelfSajuAnalysis } from "@/lib/types";
import SelfSajuSection from "./SelfSajuSection";
import { isPaidForSaju, savePaidRecord, makeProductHash, PRICE_INDIVIDUAL, PRICE_BUNDLE, PRICE_STYLE, isStylePaid, saveStylePaidRecord, makeSajuHash } from "@/lib/paymentStorage";
import { requestTossPayment } from "@/lib/tossPayments";

// ── 인스타그램 스토리 이미지 생성 (9:16 Canvas) ────────────

async function getImageDataUrl(src: string): Promise<string> {
  // data URL이면 그대로 반환
  if (src.startsWith("data:")) return src;
  // 외부 URL이면 proxy 경유해서 base64 변환
  const res = await fetch(`/api/proxy-image?url=${encodeURIComponent(src)}`);
  if (!res.ok) throw new Error("이미지 로드 실패");
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function createStoryBlob(imageUrl: string, analysis: SajuAnalysis): Promise<Blob> {
  const W = 1080, H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // 배경 그라디언트
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#fffbf5");
  bg.addColorStop(0.5, "#fef3c7");
  bg.addColorStop(1, "#fed7aa");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 배경 원형 장식
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.arc(W * 0.85, H * 0.12, 320, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W * 0.1, H * 0.72, 280, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // 상단 앱 이름
  ctx.fillStyle = "#92400e";
  ctx.font = "bold 52px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("내님은누구", W / 2, 110);

  ctx.fillStyle = "#b45309";
  ctx.font = "36px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  ctx.fillText("☯️ 운명의 상대를 찾았습니다", W / 2, 170);

  // 몽타주 이미지 (정사각형, 라운드)
  const IMG_SIZE = 860;
  const IMG_X = (W - IMG_SIZE) / 2;
  const IMG_Y = 220;
  const RADIUS = 60;

  try {
    const dataUrl = await getImageDataUrl(imageUrl);
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = dataUrl;
    });
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(IMG_X + RADIUS, IMG_Y);
    ctx.lineTo(IMG_X + IMG_SIZE - RADIUS, IMG_Y);
    ctx.quadraticCurveTo(IMG_X + IMG_SIZE, IMG_Y, IMG_X + IMG_SIZE, IMG_Y + RADIUS);
    ctx.lineTo(IMG_X + IMG_SIZE, IMG_Y + IMG_SIZE - RADIUS);
    ctx.quadraticCurveTo(IMG_X + IMG_SIZE, IMG_Y + IMG_SIZE, IMG_X + IMG_SIZE - RADIUS, IMG_Y + IMG_SIZE);
    ctx.lineTo(IMG_X + RADIUS, IMG_Y + IMG_SIZE);
    ctx.quadraticCurveTo(IMG_X, IMG_Y + IMG_SIZE, IMG_X, IMG_Y + IMG_SIZE - RADIUS);
    ctx.lineTo(IMG_X, IMG_Y + RADIUS);
    ctx.quadraticCurveTo(IMG_X, IMG_Y, IMG_X + RADIUS, IMG_Y);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, IMG_X, IMG_Y, IMG_SIZE, IMG_SIZE);
    ctx.restore();

    // 이미지 하단 그라디언트 오버레이
    const overlay = ctx.createLinearGradient(0, IMG_Y + IMG_SIZE - 200, 0, IMG_Y + IMG_SIZE);
    overlay.addColorStop(0, "rgba(0,0,0,0)");
    overlay.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.save();
    ctx.beginPath();
    ctx.rect(IMG_X, IMG_Y + IMG_SIZE - 200, IMG_SIZE, 200);
    ctx.clip();
    ctx.fillStyle = overlay;
    ctx.fillRect(IMG_X, IMG_Y + IMG_SIZE - 200, IMG_SIZE, 200);
    ctx.restore();
  } catch { /* 이미지 로드 실패 시 placeholder */ }

  // 이미지 테두리
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 6;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(IMG_X + RADIUS, IMG_Y);
  ctx.lineTo(IMG_X + IMG_SIZE - RADIUS, IMG_Y);
  ctx.quadraticCurveTo(IMG_X + IMG_SIZE, IMG_Y, IMG_X + IMG_SIZE, IMG_Y + RADIUS);
  ctx.lineTo(IMG_X + IMG_SIZE, IMG_Y + IMG_SIZE - RADIUS);
  ctx.quadraticCurveTo(IMG_X + IMG_SIZE, IMG_Y + IMG_SIZE, IMG_X + IMG_SIZE - RADIUS, IMG_Y + IMG_SIZE);
  ctx.lineTo(IMG_X + RADIUS, IMG_Y + IMG_SIZE);
  ctx.quadraticCurveTo(IMG_X, IMG_Y + IMG_SIZE, IMG_X, IMG_Y + IMG_SIZE - RADIUS);
  ctx.lineTo(IMG_X, IMG_Y + RADIUS);
  ctx.quadraticCurveTo(IMG_X, IMG_Y, IMG_X + RADIUS, IMG_Y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  let y = IMG_Y + IMG_SIZE + 60;

  // 궁합 한마디
  if (analysis.compatibility) {
    ctx.fillStyle = "#92400e";
    ctx.font = "bold 44px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`💫 ${analysis.compatibility}`, W / 2, y);
    y += 70;
  }

  // MBTI + 직업 칩
  const chips = [
    analysis.mbti ? `🧠 ${analysis.mbti}` : null,
    analysis.job ? `💼 ${analysis.job}` : null,
  ].filter(Boolean) as string[];

  if (chips.length > 0) {
    const chipFont = "bold 36px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    ctx.font = chipFont;
    const chipH = 70;
    const chipPad = 36;
    const chipGap = 24;
    const widths = chips.map(c => ctx.measureText(c).width + chipPad * 2);
    const totalW = widths.reduce((a, b) => a + b, 0) + chipGap * (chips.length - 1);
    let chipX = (W - totalW) / 2;
    chips.forEach((chip, i) => {
      const cw = widths[i];
      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      const r = chipH / 2;
      ctx.beginPath();
      ctx.moveTo(chipX + r, y); ctx.lineTo(chipX + cw - r, y);
      ctx.quadraticCurveTo(chipX + cw, y, chipX + cw, y + r);
      ctx.lineTo(chipX + cw, y + chipH - r);
      ctx.quadraticCurveTo(chipX + cw, y + chipH, chipX + cw - r, y + chipH);
      ctx.lineTo(chipX + r, y + chipH); ctx.quadraticCurveTo(chipX, y + chipH, chipX, y + chipH - r);
      ctx.lineTo(chipX, y + r); ctx.quadraticCurveTo(chipX, y, chipX + r, y);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#92400e";
      ctx.font = chipFont;
      ctx.textAlign = "left";
      ctx.fillText(chip, chipX + chipPad, y + chipH * 0.67);
      chipX += cw + chipGap;
    });
    y += chipH + 44;
  }

  // 특징 키워드
  if (analysis.characteristics?.length > 0) {
    ctx.fillStyle = "#b45309";
    ctx.font = "36px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(analysis.characteristics.join("  ·  "), W / 2, y);
    y += 60;
  }

  // 외모 설명 (2줄까지)
  if (analysis.description) {
    ctx.fillStyle = "#78350f";
    ctx.font = "34px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    ctx.textAlign = "center";
    const lines = wrapText(ctx, analysis.description, W - 120);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, W / 2, y + i * 50);
    });
    y += Math.min(lines.length, 2) * 50 + 30;
  }

  // 하단 워터마크
  ctx.fillStyle = "#d97706";
  ctx.font = "32px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  ctx.textAlign = "center";
  ctx.globalAlpha = 0.6;
  ctx.fillText("내님은누구 · naenim.com", W / 2, H - 60);
  ctx.globalAlpha = 1;

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("blob 변환 실패")), "image/jpeg", 0.92);
  });
}

// ── 카카오톡/SNS 공유 카드 이미지 (1200×630 OG 사이즈) ────────────
async function createShareCardBlob(imageUrl: string, analysis: SajuAnalysis, name: string, styleLabel?: string): Promise<Blob> {
  const W = 1200, H = 630;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // 배경 그라디언트
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0f0a1e");
  bg.addColorStop(0.5, "#1a1030");
  bg.addColorStop(1, "#0f0a1e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 배경 글로우
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = "#7c3aed";
  ctx.beginPath(); ctx.arc(300, 200, 300, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath(); ctx.arc(900, 450, 250, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  // ── 왼쪽: 몽타주 이미지 (블러 처리) ──
  const IMG_PAD = 40;
  const IMG_SIZE = H - IMG_PAD * 2;  // 550px 정사각형
  const IMG_X = IMG_PAD;
  const IMG_Y = IMG_PAD;
  const RADIUS = 24;

  try {
    const dataUrl = await getImageDataUrl(imageUrl);
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = dataUrl;
    });

    // 블러 처리된 몽타주 그리기
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(IMG_X + RADIUS, IMG_Y);
    ctx.lineTo(IMG_X + IMG_SIZE - RADIUS, IMG_Y);
    ctx.quadraticCurveTo(IMG_X + IMG_SIZE, IMG_Y, IMG_X + IMG_SIZE, IMG_Y + RADIUS);
    ctx.lineTo(IMG_X + IMG_SIZE, IMG_Y + IMG_SIZE - RADIUS);
    ctx.quadraticCurveTo(IMG_X + IMG_SIZE, IMG_Y + IMG_SIZE, IMG_X + IMG_SIZE - RADIUS, IMG_Y + IMG_SIZE);
    ctx.lineTo(IMG_X + RADIUS, IMG_Y + IMG_SIZE);
    ctx.quadraticCurveTo(IMG_X, IMG_Y + IMG_SIZE, IMG_X, IMG_Y + IMG_SIZE - RADIUS);
    ctx.lineTo(IMG_X, IMG_Y + RADIUS);
    ctx.quadraticCurveTo(IMG_X, IMG_Y, IMG_X + RADIUS, IMG_Y);
    ctx.closePath();
    ctx.clip();

    // 상단 50%는 선명하게, 하단 50%는 블러 → 두 번 그린다
    // 1) 전체 이미지 그리기 (선명)
    ctx.drawImage(img, IMG_X, IMG_Y, IMG_SIZE, IMG_SIZE);

    // 2) 하단 절반에 블러 오버레이
    ctx.filter = "blur(18px)";
    ctx.drawImage(
      img,
      0, img.height * 0.4, img.width, img.height * 0.6,
      IMG_X, IMG_Y + IMG_SIZE * 0.4, IMG_SIZE, IMG_SIZE * 0.6,
    );
    ctx.filter = "none";

    // 블러 경계 부드럽게
    const blendGrad = ctx.createLinearGradient(0, IMG_Y + IMG_SIZE * 0.35, 0, IMG_Y + IMG_SIZE * 0.5);
    blendGrad.addColorStop(0, "rgba(15,10,30,0)");
    blendGrad.addColorStop(1, "rgba(15,10,30,0.3)");
    ctx.fillStyle = blendGrad;
    ctx.fillRect(IMG_X, IMG_Y + IMG_SIZE * 0.35, IMG_SIZE, IMG_SIZE * 0.15);

    ctx.restore();

    // 이미지 테두리
    ctx.strokeStyle = "rgba(245,158,11,0.4)";
    ctx.lineWidth = 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(IMG_X + RADIUS, IMG_Y);
    ctx.lineTo(IMG_X + IMG_SIZE - RADIUS, IMG_Y);
    ctx.quadraticCurveTo(IMG_X + IMG_SIZE, IMG_Y, IMG_X + IMG_SIZE, IMG_Y + RADIUS);
    ctx.lineTo(IMG_X + IMG_SIZE, IMG_Y + IMG_SIZE - RADIUS);
    ctx.quadraticCurveTo(IMG_X + IMG_SIZE, IMG_Y + IMG_SIZE, IMG_X + IMG_SIZE - RADIUS, IMG_Y + IMG_SIZE);
    ctx.lineTo(IMG_X + RADIUS, IMG_Y + IMG_SIZE);
    ctx.quadraticCurveTo(IMG_X, IMG_Y + IMG_SIZE, IMG_X, IMG_Y + IMG_SIZE - RADIUS);
    ctx.lineTo(IMG_X, IMG_Y + RADIUS);
    ctx.quadraticCurveTo(IMG_X, IMG_Y, IMG_X + RADIUS, IMG_Y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  } catch { /* 이미지 로드 실패 시 placeholder */ }

  // ── 오른쪽: 텍스트 영역 ──
  const TX = IMG_X + IMG_SIZE + 50; // 텍스트 시작 X
  const TW = W - TX - 40;           // 텍스트 영역 너비
  let ty = 70;

  // 브랜드 뱃지
  ctx.fillStyle = "rgba(245,158,11,0.15)";
  const badgeW = 160, badgeH = 32, badgeR = 16;
  ctx.beginPath();
  ctx.moveTo(TX + badgeR, ty); ctx.lineTo(TX + badgeW - badgeR, ty);
  ctx.quadraticCurveTo(TX + badgeW, ty, TX + badgeW, ty + badgeR);
  ctx.lineTo(TX + badgeW, ty + badgeH - badgeR);
  ctx.quadraticCurveTo(TX + badgeW, ty + badgeH, TX + badgeW - badgeR, ty + badgeH);
  ctx.lineTo(TX + badgeR, ty + badgeH); ctx.quadraticCurveTo(TX, ty + badgeH, TX, ty + badgeH - badgeR);
  ctx.lineTo(TX, ty + badgeR); ctx.quadraticCurveTo(TX, ty, TX + badgeR, ty);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 18px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("🔮 내님은누구", TX + 14, ty + 22);
  ty += 60;

  // 타이틀: "OO님의 운명의 상대"
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  ctx.textAlign = "left";
  const titleText = styleLabel ? `${name}님의 운명의 상대 — ${styleLabel}` : `${name}님의 운명의 상대`;
  ctx.fillText(titleText, TX, ty);
  ty += 55;

  // 동물상
  if (analysis.animalFace) {
    ctx.font = "44px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    ctx.fillText(analysis.animalFace.emoji, TX, ty);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 28px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    ctx.fillText(analysis.animalFace.type, TX + 54, ty);
    ty += 50;
  }

  // 궁합 한마디
  if (analysis.compatibility) {
    ctx.fillStyle = "#d4d4d8";
    ctx.font = "22px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    const compLines = wrapText(ctx, `"${analysis.compatibility}"`, TW);
    compLines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, TX, ty + i * 32);
    });
    ty += Math.min(compLines.length, 2) * 32 + 25;
  }

  // 특성 태그 (최대 3개)
  const tags = (analysis.characteristics || []).slice(0, 3);
  if (tags.length > 0) {
    const tagFont = "bold 18px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
    ctx.font = tagFont;
    let tagX = TX;
    tags.forEach((tag) => {
      const tw = ctx.measureText(tag).width + 24;
      const tagH = 34, tagR = 17;
      // 태그 배경
      ctx.fillStyle = "rgba(251,191,36,0.15)";
      ctx.beginPath();
      ctx.moveTo(tagX + tagR, ty); ctx.lineTo(tagX + tw - tagR, ty);
      ctx.quadraticCurveTo(tagX + tw, ty, tagX + tw, ty + tagR);
      ctx.lineTo(tagX + tw, ty + tagH - tagR);
      ctx.quadraticCurveTo(tagX + tw, ty + tagH, tagX + tw - tagR, ty + tagH);
      ctx.lineTo(tagX + tagR, ty + tagH); ctx.quadraticCurveTo(tagX, ty + tagH, tagX, ty + tagH - tagR);
      ctx.lineTo(tagX, ty + tagR); ctx.quadraticCurveTo(tagX, ty, tagX + tagR, ty);
      ctx.closePath(); ctx.fill();
      // 태그 텍스트
      ctx.fillStyle = "#fbbf24";
      ctx.font = tagFont;
      ctx.fillText(tag, tagX + 12, ty + 23);
      tagX += tw + 10;
    });
    ty += 55;
  }

  // 하단: CTA
  ctx.fillStyle = "rgba(245,158,11,0.9)";
  ctx.font = "bold 22px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  ctx.fillText("👉 나도 해보기  naenim.com", TX, H - 50);

  // 하단 그라디언트 라인
  const lineGrad = ctx.createLinearGradient(TX, H - 20, TX + TW, H - 20);
  lineGrad.addColorStop(0, "rgba(245,158,11,0.6)");
  lineGrad.addColorStop(1, "rgba(244,63,94,0.6)");
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(TX, H - 20); ctx.lineTo(TX + TW, H - 20); ctx.stroke();

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("blob 변환 실패")), "image/jpeg", 0.92);
  });
}

// ── 공유 카드 업로드 (Vercel Blob) ────────────
async function uploadShareCard(blob: Blob): Promise<string> {
  const formData = new FormData();
  formData.append("image", blob, "share-card.jpg");
  const res = await fetch("/api/share", { method: "POST", body: formData });
  if (!res.ok) throw new Error("업로드 실패");
  const data = await res.json();
  return data.url;
}

interface Props {
  result: GenerateResult;
  onReset: () => void;
  onPaid?: () => void;
}

// ── 오행 색상 매핑 ──────────────────────────────────────────
const STEM_ELEMENT: Record<string, string> = {
  갑: "wood", 을: "wood",
  병: "fire", 정: "fire",
  무: "earth", 기: "earth",
  경: "metal", 신: "metal",
  임: "water", 계: "water",
};
const BRANCH_ELEMENT: Record<string, string> = {
  자: "water", 해: "water",
  축: "earth", 진: "earth", 미: "earth", 술: "earth",
  인: "wood", 묘: "wood",
  사: "fire", 오: "fire",
  신: "metal", 유: "metal",
};
const ELEMENT_COLOR: Record<string, string> = {
  wood:  "bg-green-400 text-white",
  fire:  "bg-red-400 text-white",
  earth: "bg-yellow-400 text-gray-900",
  metal: "bg-gray-300 text-gray-900",
  water: "bg-blue-500 text-white",
};
// 한자 매핑
const HAN_STEM: Record<string, string> = {
  갑:"甲",을:"乙",병:"丙",정:"丁",무:"戊",기:"己",경:"庚",신:"辛",임:"壬",계:"癸",
};
const HAN_BRANCH: Record<string, string> = {
  자:"子",축:"丑",인:"寅",묘:"卯",진:"辰",사:"巳",오:"午",미:"未",신:"申",유:"酉",술:"戌",해:"亥",
};

function SajuPillarCard({ sajuInfo }: { sajuInfo: import("@/lib/types").SajuInfo }) {
  const pillars = [
    { label: "시주", value: sajuInfo.hourPillar },
    { label: "일주", value: sajuInfo.dayPillar },
    { label: "월주", value: sajuInfo.monthPillar },
    { label: "년주", value: sajuInfo.yearPillar },
  ];

  return (
    <div className="bg-[#111118] border border-white/8 rounded-3xl p-4">
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">당신의 사주팔자</p>
      {/* 라벨 row */}
      <div className="grid grid-cols-4 gap-2 mb-2">
        {pillars.map((p) => (
          <div key={p.label} className="text-center text-xs text-gray-400 font-medium">{p.label}</div>
        ))}
      </div>
      {/* 천간 row */}
      <div className="grid grid-cols-4 gap-2 mb-1.5">
        {pillars.map((p) => {
          const stem = p.value[0] ?? "";
          const el = STEM_ELEMENT[stem] ?? "earth";
          const color = ELEMENT_COLOR[el];
          const han = HAN_STEM[stem] ?? stem;
          return (
            <div key={p.label + "s"} className={`aspect-square rounded-2xl flex flex-col items-center justify-center ${color}`}>
              <span className="text-xl font-black leading-none">{han}</span>
              <span className="text-[9px] mt-0.5 opacity-80">+{stem}</span>
            </div>
          );
        })}
      </div>
      {/* 지지 row */}
      <div className="grid grid-cols-4 gap-2 mb-2">
        {pillars.map((p) => {
          const branch = p.value[1] ?? "";
          const el = BRANCH_ELEMENT[branch] ?? "earth";
          const color = ELEMENT_COLOR[el];
          const han = HAN_BRANCH[branch] ?? branch;
          return (
            <div key={p.label + "b"} className={`aspect-square rounded-2xl flex flex-col items-center justify-center ${color}`}>
              <span className="text-xl font-black leading-none">{han}</span>
              <span className="text-[9px] mt-0.5 opacity-80">-{branch}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── 서브 컴포넌트 ──────────────────────────────────────────

function InfoSection({ icon, label, title, children }: {
  icon: string; label: string; title?: string; children: React.ReactNode;
}) {
  return (
    <div className="bg-[#111118] border border-white/8 rounded-2xl p-5">
      <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">{icon} {label}</p>
      {title && <h4 className="text-base font-bold text-white mb-3">{title}</h4>}
      {children}
    </div>
  );
}

function ScoreBar({ label, score, delay = 0 }: { label: string; score: number; delay?: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-400 w-24 shrink-0">{label}</span>
      <div className="flex-1 bg-white/8 rounded-full h-2 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-400"
          style={{ width: `${score}%`, transition: `width 0.8s ease ${delay}ms` }}
        />
      </div>
      <span className="text-xs font-black w-8 text-right text-amber-400">{score}</span>
    </div>
  );
}

function BlurredSection({ label }: { label: string }) {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-white/8">
      <div className="p-5 blur-sm select-none pointer-events-none bg-[#111118]">
        <p className="text-xs text-gray-500 font-bold uppercase mb-1">🔒 {label}</p>
        <p className="text-base font-bold text-white mb-3">결제 후 확인하세요</p>
        <p className="text-sm text-gray-500 leading-relaxed">
          이 내용은 결제 후 확인하실 수 있습니다. 지금 바로 1,900원으로 배우자의 모든 정보를 확인해보세요.
        </p>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#111118]/20 to-[#111118]/80 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2 text-sm font-bold text-white">
          🔒 결제 후 공개
        </div>
      </div>
    </div>
  );
}

// ── 결제 모달 ──────────────────────────────────────────────

const PROMO_TIMER_KEY = "naenim_promo_first_ts";
const PROMO_DURATION = 600; // 10분

function getPromoTimeLeft(): number {
  if (typeof window === "undefined") return PROMO_DURATION;
  const stored = localStorage.getItem(PROMO_TIMER_KEY);
  if (!stored) {
    localStorage.setItem(PROMO_TIMER_KEY, String(Date.now()));
    return PROMO_DURATION;
  }
  const elapsed = Math.floor((Date.now() - Number(stored)) / 1000);
  return Math.max(0, PROMO_DURATION - elapsed);
}

function PayModal({ onClose, onPay }: { onClose: () => void; onPay: (type: "individual" | "bundle") => void }) {
  const [paying, setPaying] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(() => getPromoTimeLeft());
  const [showExitIntent, setShowExitIntent] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) { clearInterval(t); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  // timeLeft가 0이 되면 effect를 재실행해 타이머를 정리
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft === 0]);

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");

  function handleCloseAttempt() {
    if (!paying) setShowExitIntent(true);
    else onClose();
  }

  async function handlePay(type: "individual" | "bundle") {
    if (paying) return;
    setPaying(type);
    try {
      if (type === "bundle") {
        await requestTossPayment({ amount: PRICE_BUNDLE, orderName: "3개 묶음 특가 (배우자+귀인+웬수)", isBundle: true });
      } else {
        await requestTossPayment({ amount: PRICE_INDIVIDUAL, orderName: "배우자 몽타주 + 완전분석" });
      }
    } catch {
      setPaying(null);
    }
  }

  const ITEMS = ["🎨 AI 배우자 몽타주", "✨ 이름 첫 글자 힌트", "💬 카카오톡 첫 메시지", "🌙 전생 인연 이야기", "💑 케미 타입 분석", "📊 5가지 궁합 점수", "💝 배우자 사랑 언어", "🧠 심리 분석", "📅 월별 인연운 차트", "🌟 닮은꼴 분위기", "🚀 인연 실천 가이드", "💡 인연 조언 3가지"];

  if (showExitIntent) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="bg-[#0f0f18] border border-white/15 rounded-3xl w-full max-w-xs shadow-2xl p-6 text-center space-y-4">
          <div className="text-4xl">😢</div>
          <div>
            <h3 className="text-lg font-black text-white mb-1">정말 나가도 괜찮아요?</h3>
            <p className="text-sm text-gray-400 leading-relaxed">지금 닫으면 <span className="text-yellow-400 font-bold">50% 특가</span>가 사라질 수 있어요.<br />운명의 상대가 거기서 기다리고 있는데... 🔮</p>
          </div>
          <button
            onClick={() => { setShowExitIntent(false); handlePay("individual"); }}
            className="w-full py-3.5 rounded-2xl font-black text-gray-900 text-sm active:scale-95 transition-all shadow-lg"
            style={{ backgroundColor: "#FEE500" }}
          >
            💛 1,900원으로 지금 확인하기
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 text-gray-600 text-sm hover:text-gray-400 transition-colors"
          >
            그래도 닫을게요
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 bg-black/70 backdrop-blur-md">
      <div className="bg-[#0f0f18] border border-white/10 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden max-h-[94vh] overflow-y-auto">

        {/* 헤더 */}
        <div className="relative p-5 text-center border-b border-white/8">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-900/30 via-transparent to-amber-900/20 pointer-events-none" />
          <button onClick={handleCloseAttempt} className="absolute top-4 right-4 text-white/40 hover:text-white text-xl z-10">✕</button>
          <div className="relative">
            <div className="text-4xl mb-2">🔮</div>
            <h2 className="text-xl font-black text-white">배우자 몽타주 공개</h2>
            <p className="text-gray-400 text-xs mt-1 mb-3">운명의 상대 얼굴 + 완전 분석 보고서</p>
            {timeLeft > 0 && (
              <div className="inline-flex items-center gap-2 bg-red-500/20 border border-red-500/30 rounded-full px-3 py-1.5 text-xs font-bold text-red-400">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                특가 종료까지 {mm}:{ss}
              </div>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* 포함 항목 */}
          <div className="grid grid-cols-2 gap-1.5">
            {ITEMS.map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs text-gray-300 bg-white/4 border border-white/6 rounded-xl px-2.5 py-2">
                <span>{item}</span>
              </div>
            ))}
          </div>

          {/* ── 번들 특가 (추천) ── */}
          <div className="relative rounded-2xl border-2 border-purple-500/50 bg-purple-500/8 p-4 overflow-hidden">
            <div className="absolute top-0 right-0 bg-purple-500 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl">BEST</div>
            <p className="text-xs font-bold text-purple-300 mb-1">💜 3개 묶음 특가</p>
            <p className="text-sm text-white font-bold mb-0.5">배우자 + 귀인 + 웬수 전부 공개</p>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-xs text-gray-500 line-through">5,700원</span>
              <span className="text-2xl font-black text-purple-300">4,900원</span>
              <span className="text-xs text-purple-400 font-bold">800원 절약</span>
            </div>
            <button
              onClick={() => handlePay("bundle")}
              disabled={!!paying}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-black text-sm active:scale-95 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {paying === "bundle" ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "💜 4,900원으로 3개 전부 보기"}
            </button>
          </div>

          {/* ── 개별 결제 ── */}
          <div className="space-y-2">
            <p className="text-[11px] text-gray-500 text-center">— 또는 이 상품만 —</p>
            <div className="bg-white/4 border border-white/8 rounded-2xl p-3 text-center">
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <span className="text-xs text-gray-500 line-through">3,800원</span>
                <span className="text-xs bg-rose-500/20 text-rose-400 font-bold px-2 py-0.5 rounded-full">50% 할인</span>
              </div>
              <p className="text-2xl font-black text-white">1,900<span className="text-base font-bold">원</span></p>
              <p className="text-xs text-gray-500 mt-0.5">1회 결제 · 회원가입 불필요</p>
            </div>

            <button
              onClick={() => handlePay("individual")}
              disabled={!!paying}
              className="w-full py-4 rounded-2xl font-black text-base text-gray-900 active:scale-95 disabled:opacity-60 transition-all flex items-center justify-center gap-2 shadow-lg"
              style={{ backgroundColor: "#FEE500" }}
            >
              {paying === "individual" ? <span className="w-5 h-5 border-2 border-gray-400/40 border-t-gray-700 rounded-full animate-spin" /> : (
                <>
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0"><path d="M12 3C6.48 3 2 6.48 2 10.8c0 2.72 1.6 5.12 4.04 6.56l-1.02 3.76 4.38-2.88c.84.12 1.72.18 2.6.18 5.52 0 10-3.48 10-7.8S17.52 3 12 3z"/></svg>
                  카카오페이 1,900원
                </>
              )}
            </button>

            <button
              onClick={() => handlePay("individual")}
              disabled={!!paying}
              className="w-full py-3.5 rounded-2xl border border-white/15 text-gray-300 font-semibold text-sm active:scale-95 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {paying === "card" ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "💳 신용·체크카드 1,900원"}
            </button>

            <button onClick={onClose} className="w-full py-2.5 text-gray-600 text-sm hover:text-gray-400 transition-colors">
              나중에 볼게요
            </button>
          </div>

          <p className="text-[10px] text-gray-600 text-center">
            토스페이먼츠 PG · 결제 정보 저장 없음
          </p>
        </div>
      </div>
    </div>
  );
}

// ── 스크롤 리빌 시스템 ──────────────────────────────────────
type RevealVariant = "default" | "pop" | "climax" | "slide";

function Reveal({ children, variant = "default", delay = 0, className = "" }: {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
}) {
  const suffix = variant === "default" ? "" : `-${variant}`;
  return (
    <div
      className={`scroll-hidden${suffix} ${className}`}
      data-reveal={variant}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

function useRevealObserver(containerRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const variant = el.dataset.reveal || "default";
            const suffix = variant === "default" ? "" : `-${variant}`;
            el.classList.remove(`scroll-hidden${suffix}`);
            el.classList.add(`scroll-visible${suffix}`);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" },
    );

    const targets = container.querySelectorAll("[data-reveal]");
    targets.forEach((el) => obs.observe(el));

    return () => obs.disconnect();
  }, [containerRef]);
}

// ── 메인 컴포넌트 ──────────────────────────────────────────

export default function ResultCard({ result, onReset, onPaid }: Props) {
  const analysis = result.analysis as SajuAnalysis;
  const { data: session } = useSession();
  const revealContainerRef = useRef<HTMLDivElement>(null);
  useRevealObserver(revealContainerRef);
  const [currentImageUrl, setCurrentImageUrl] = useState(result.imageUrl);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [storySharing, setStorySharing] = useState(false);
  const [storyToast, setStoryToast] = useState<string | null>(null);
  const [shareCardUrl, setShareCardUrl] = useState<string | null>(null);
  const [shareUploading, setShareUploading] = useState(false);
  // ── 스타일 관련 state ──
  type ImageStyle = "firstMeet" | "date" | "propose";
  const STYLES: { key: ImageStyle; icon: string; label: string }[] = [
    { key: "firstMeet", icon: "🌸", label: "첫 만남" },
    { key: "date", icon: "💕", label: "데이트" },
    { key: "propose", icon: "💍", label: "프로포즈" },
  ];
  const [activeStyle, setActiveStyle] = useState<ImageStyle>("firstMeet");
  const [styleImages, setStyleImages] = useState<Partial<Record<ImageStyle, string>>>({});
  const [styleLoading, setStyleLoading] = useState<ImageStyle | null>(null);
  const [showStylePayModal, setShowStylePayModal] = useState<ImageStyle | null>(null);
  const sajuHash = makeSajuHash(
    analysis.sajuInfo.yearPillar, analysis.sajuInfo.monthPillar,
    analysis.sajuInfo.dayPillar, analysis.sajuInfo.hourPillar,
    result.gender ?? "male",
  );
  const [paid, setPaid] = useState(result.paid ?? false);
  const [showModal, setShowModal] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [showStickyBtn, setShowStickyBtn] = useState(false);
  const [showBundleUpsell, setShowBundleUpsell] = useState(false);

  const imageUrl = currentImageUrl;
  const [autoUpgrading, setAutoUpgrading] = useState(false);

  // 이미지가 없거나 Pollinations URL이면 자동으로 고품질 이미지 생성 (최초 1회)
  useEffect(() => {
    const isPollinations = currentImageUrl?.includes("pollinations.ai") || currentImageUrl?.includes("image.pollinations");
    if (!currentImageUrl || isPollinations) {
      setAutoUpgrading(true);
      fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: analysis.imagePrompt ?? "",
          gender: result.gender ?? "male",
          sajuInfo: analysis.sajuInfo,
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.imageUrl) {
            setCurrentImageUrl(data.imageUrl);
            setImgLoaded(false);
          }
        })
        .catch(() => {/* 실패 시 기존 이미지 유지 */})
        .finally(() => setAutoUpgrading(false));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const productHash = analysis?.sajuInfo
    ? makeProductHash(
        analysis.sajuInfo.yearPillar, analysis.sajuInfo.monthPillar,
        analysis.sajuInfo.dayPillar,  analysis.sajuInfo.hourPillar,
        result.gender ?? "male",
        result.productType ?? "spouse"
      )
    : "";

  // ?preview=1 파라미터 지원 (SSR hydration mismatch 방지: useEffect에서 처리)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("preview") === "1") {
      setPaid(true);
    }
  }, []);

  // 스크롤 시 스티키 결제 버튼 표시 (비결제 상태일 때만)
  useEffect(() => {
    if (paid) return;
    const handler = () => setShowStickyBtn(window.scrollY > 300);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, [paid]);

  // localStorage에 저장된 결제 상태 복원 (브라우저 재시작 후에도 유지)
  useEffect(() => {
    if (!paid && productHash && isPaidForSaju(productHash)) {
      setPaid(true);
      try {
        const stored = sessionStorage.getItem("sajuResult");
        if (stored) {
          const parsed = JSON.parse(stored);
          parsed.paid = true;
          sessionStorage.setItem("sajuResult", JSON.stringify(parsed));
        }
      } catch { /* ignore */ }
    }
  }, [productHash, paid]);

  // 로그인 유저의 결과를 localStorage에 영구 저장
  function saveResultForUser(userId: string) {
    try {
      const key = `naenim_results_${userId}`;
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]") as object[];
      const newEntry = {
        savedAt: Date.now(),
        productType: result.productType ?? "spouse",
        name: result.name,
        gender: result.gender,
        imageUrl: currentImageUrl,
        analysis: result.analysis,
        bundleResults: result.bundleResults ?? null,
        paid: true,
      };
      // 같은 사주 중복 제거 후 최신 추가
      const filtered = existing.filter((r: object) => {
        const rr = r as { name?: string; productType?: string };
        return !(rr.name === result.name && rr.productType === result.productType);
      });
      filtered.unshift(newEntry);
      localStorage.setItem(key, JSON.stringify(filtered.slice(0, 10)));
    } catch { /* ignore */ }
  }

  function handlePaySuccess(payType: "individual" | "bundle") {
    setShowModal(false);
    setPaid(true);
    setJustUnlocked(true);
    setTimeout(() => setJustUnlocked(false), 4000);
    // 개별 결제 시, 번들 업셀 배너 표시
    if (payType === "individual" && result.productType !== "bundle") {
      setTimeout(() => setShowBundleUpsell(true), 3000);
    }
    // sessionStorage 업데이트
    try {
      const stored = sessionStorage.getItem("sajuResult");
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.paid = true;
        sessionStorage.setItem("sajuResult", JSON.stringify(parsed));
      }
    } catch { /* ignore */ }
    // localStorage에도 저장 (데모 결제 시)
    if (productHash) savePaidRecord(productHash, `demo_${Date.now()}`);
    // 로그인 유저라면 결과 영구 저장
    if (session?.user?.id) saveResultForUser(session.user.id);
    onPaid?.();
  }

  async function handleRegenerateImage() {
    if (regenerating) return;
    setRegenerating(true);
    setImgLoaded(false);
    setImgError(false);
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: analysis.imagePrompt,
          gender: result.gender,
          sajuInfo: analysis.sajuInfo,
          // 랜덤 seed로 다른 결과
          _randomSeed: Math.floor(Math.random() * 999999) + 1,
        }),
      });
      const data = await res.json();
      if (data.imageUrl) setCurrentImageUrl(data.imageUrl);
      else setImgError(true);
    } catch {
      setImgError(true);
    } finally {
      setRegenerating(false);
    }
  }

  async function handleDownload() {
    if (downloading) return;
    setDownloading(true);
    try {
      let blob: Blob;
      const dlUrl = activeImageUrl;
      if (dlUrl.startsWith("data:")) {
        const res = await fetch(dlUrl);
        blob = await res.blob();
      } else {
        const proxyRes = await fetch(`/api/proxy-image?url=${encodeURIComponent(dlUrl)}`);
        if (!proxyRes.ok) throw new Error("다운로드 실패");
        blob = await proxyRes.blob();
      }
      const ext = blob.type.includes("svg") ? "svg" : blob.type.includes("png") ? "png" : "jpg";
      const styleSuffix = activeStyle === "firstMeet" ? "첫만남" : activeStyle === "date" ? "데이트" : "프로포즈";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `배우자_초상화_${styleSuffix}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // 프록시 실패 시 직접 열기 fallback
      window.open(imageUrl, "_blank");
    } finally {
      setDownloading(false);
    }
  }

  function handleShareTwitter() {
    const text = `내님은누구 👀\n${analysis.characteristics.join(" · ")}\n\nnaenim.com\n#사주몽타주 #내님은누구 #운명의상대`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank");
  }

  async function handleShareInstagram() {
    if (storySharing) return;
    setStorySharing(true);
    setStoryToast(null);
    try {
      const blob = await createStoryBlob(activeImageUrl, analysis);
      const file = new File([blob], "사주_배우자_스토리.jpg", { type: "image/jpeg" });

      // 1순위: Web Share API (파일 공유 지원 시 — 모바일 Chrome/Safari)
      if (
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: "내님은누구",
          text: "내님은누구 👀 사주로 그린 운명의 상대 ✨ #사주몽타주 #내님은누구",
        });
        return;
      }

      // 2순위: 이미지 저장 + 인스타 앱 열기 (모바일)
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "사주_배우자_스토리.jpg";
      a.click();
      URL.revokeObjectURL(url);

      // 모바일이면 인스타 앱으로 이동 시도
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) {
        setTimeout(() => {
          window.location.href = "instagram://story-camera";
        }, 800);
        setStoryToast("이미지를 저장했어요! 인스타그램 스토리에 업로드해보세요 📸");
      } else {
        setStoryToast("이미지를 저장했어요! 인스타그램 앱에서 스토리로 공유해보세요 📸");
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setStoryToast("스토리 이미지 생성에 실패했습니다. 다시 시도해주세요.");
      }
    } finally {
      setStorySharing(false);
      setTimeout(() => setStoryToast(null), 4000);
    }
  }

  async function handleShare() {
    const text = `내님은누구 👀\n${analysis.characteristics.join(" · ")}\n\n나도 해보기 → naenim.com ✨`;
    if (navigator.share) {
      try { await navigator.share({ title: "내님은누구", text }); }
      catch { await copyToClipboard(text); }
    } else {
      await copyToClipboard(text);
    }
  }

  // 공유 카드 이미지 생성 + 업로드 (캐싱)
  async function ensureShareCardUrl(): Promise<string | null> {
    if (shareCardUrl) return shareCardUrl;
    try {
      setShareUploading(true);
      const currentStyleLabel = STYLES.find(s => s.key === activeStyle);
      const styleText = currentStyleLabel ? `${currentStyleLabel.icon} ${currentStyleLabel.label}` : undefined;
      const blob = await createShareCardBlob(activeImageUrl, analysis, result.name, styleText);
      const url = await uploadShareCard(blob);
      setShareCardUrl(url);
      return url;
    } catch (err) {
      console.warn("공유 카드 생성 실패:", err);
      return null;
    } finally {
      setShareUploading(false);
    }
  }

  async function handleShareKakao() {
    const jsKey = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const Kakao = (window as any).Kakao;

    if (jsKey && Kakao) {
      if (!Kakao.isInitialized()) Kakao.init(jsKey);

      // 공유 카드 이미지 URL 확보 시도
      const cardUrl = await ensureShareCardUrl();
      const animalText = analysis.animalFace ? `${analysis.animalFace.emoji} ${analysis.animalFace.type}` : "";
      const desc = [animalText, analysis.compatibility].filter(Boolean).join(" · ");

      if (cardUrl) {
        // Feed형 공유 (이미지 카드)
        Kakao.Share.sendDefault({
          objectType: "feed",
          content: {
            title: `${result.name}님의 운명의 상대${activeStyle !== "firstMeet" ? ` — ${STYLES.find(s => s.key === activeStyle)?.label ?? ""} 버전` : ""} 🔮`,
            description: desc || analysis.characteristics.join(" · "),
            imageUrl: cardUrl,
            link: { mobileWebUrl: "https://naenim.com", webUrl: "https://naenim.com" },
          },
          buttons: [
            {
              title: "나도 해보기",
              link: { mobileWebUrl: "https://naenim.com", webUrl: "https://naenim.com" },
            },
          ],
        });
      } else {
        // 이미지 업로드 실패 시 텍스트 fallback
        const shareText = `${result.name}님의 사주로 본 배우자\n"${analysis.characteristics.join(" · ")}"\n운명의 상대 몽타주 확인하기 →`;
        Kakao.Share.sendDefault({
          objectType: "text",
          text: shareText,
          link: { mobileWebUrl: "https://naenim.com", webUrl: "https://naenim.com" },
          buttonTitle: "나도 해보기",
        });
      }
      return;
    }
    // fallback: 링크 복사
    const shareText = `${result.name}님의 사주로 본 배우자\n"${analysis.characteristics.join(" · ")}"\n운명의 상대 몽타주 확인하기 →`;
    await copyToClipboard(`${shareText}\nhttps://naenim.com`);
  }

  async function copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("클립보드 복사에 실패했습니다.");
    }
  }

  // ── 스타일 선택 핸들러 ──
  async function handleStyleSelect(style: ImageStyle) {
    if (style === activeStyle) return;
    if (styleLoading) return;

    // 첫 만남은 무료 (기본 이미지)
    if (style === "firstMeet") {
      setActiveStyle("firstMeet");
      setShareCardUrl(null); // 스타일 변경 시 공유카드 재생성
      return;
    }

    // 데이트/프로포즈는 결제 필요
    if (!isStylePaid(sajuHash, style)) {
      setShowStylePayModal(style);
      return;
    }

    // 이미 결제 + 이미지 캐시 있으면 즉시 전환
    if (styleImages[style]) {
      setActiveStyle(style);
      setShareCardUrl(null); // 스타일 변경 시 공유카드 재생성
      return;
    }

    // 결제됨 but 이미지 없음 → 생성
    await generateStyleImage(style);
  }

  async function generateStyleImage(style: ImageStyle) {
    setStyleLoading(style);
    setActiveStyle(style);
    setShareCardUrl(null); // 스타일 변경 시 공유카드 재생성
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: analysis.imagePrompt,
          gender: result.gender,
          sajuInfo: analysis.sajuInfo,
          style,
        }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        setStyleImages(prev => ({ ...prev, [style]: data.imageUrl }));
      }
    } catch (err) {
      console.error("스타일 이미지 생성 실패:", err);
      setActiveStyle("firstMeet");
      setShareCardUrl(null); // 실패 복귀 시에도 공유카드 재생성
    } finally {
      setStyleLoading(null);
    }
  }

  async function handleStylePaySuccess(style: ImageStyle) {
    // 결제 성공 처리 (토스 연동)
    try {
      const styleName = style === "date" ? "데이트 버전 몽타주" : "프로포즈 버전 몽타주";
      await requestTossPayment({ amount: PRICE_STYLE, orderName: styleName, style });
      // requestTossPayment는 리다이렉트하므로 여기에 도달하지 않음
    } catch {
      // 결제 취소/실패
    }
    setShowStylePayModal(null);
  }

  // 현재 활성 스타일의 이미지 URL
  const activeImageUrl = activeStyle === "firstMeet" ? imageUrl : (styleImages[activeStyle] ?? imageUrl);

  return (
    <>
      {showModal && <PayModal onClose={() => setShowModal(false)} onPay={handlePaySuccess} />}

      {/* ── 스타일 결제 모달 ── */}
      {showStylePayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="bg-[#0f0f18] border border-white/15 rounded-3xl w-full max-w-xs shadow-2xl p-6 text-center space-y-4">
            <div className="text-5xl">
              {showStylePayModal === "date" ? "💕" : "💍"}
            </div>
            <div>
              <h3 className="text-lg font-black text-white mb-1">
                {showStylePayModal === "date" ? "데이트 버전" : "프로포즈 버전"}
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                {showStylePayModal === "date"
                  ? "같이 나들이 나온 날, 화사하게 웃는 모습을 AI가 그려드려요"
                  : "운명을 확신한 순간, 깊은 눈빛의 프로포즈 모습을 AI가 그려드려요"}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl font-black text-amber-400">990원</span>
            </div>
            <button
              onClick={() => handleStylePaySuccess(showStylePayModal)}
              className="w-full py-3.5 rounded-2xl font-black text-gray-900 text-sm active:scale-95 transition-all shadow-lg"
              style={{ backgroundColor: "#FEE500" }}
            >
              {showStylePayModal === "date" ? "💕" : "💍"} 990원으로 보기
            </button>
            <button
              onClick={() => setShowStylePayModal(null)}
              className="w-full py-2.5 text-gray-600 text-sm hover:text-gray-400 transition-colors"
            >
              나중에 볼게요
            </button>
          </div>
        </div>
      )}

      {/* ── 번들 업셀 배너 (개별 결제 완료 후) ── */}
      {showBundleUpsell && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-3 animate-slideUp">
          <div className="max-w-md mx-auto bg-gradient-to-r from-purple-900/95 to-indigo-900/95 border border-purple-500/40 rounded-2xl p-4 shadow-2xl backdrop-blur-sm">
            <button onClick={() => setShowBundleUpsell(false)} className="absolute top-3 right-3 text-white/40 hover:text-white text-lg">✕</button>
            <p className="text-xs text-purple-300 font-bold mb-1">💜 귀인·악연도 궁금하지 않으세요?</p>
            <p className="text-white font-black text-sm mb-2">3종 전부 보기 — 추가 3,000원</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setShowBundleUpsell(false); sessionStorage.setItem("selectedProduct", "bundle"); window.location.href = "/input"; }}
                className="flex-1 py-2.5 rounded-xl bg-purple-500 text-white font-bold text-sm active:scale-95 transition-all"
              >
                귀인 + 악연 추가 분석하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 스티키 결제 버튼 (비결제 + 스크롤 시) ── */}
      {!paid && showStickyBtn && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-3 animate-slideUp">
          <button
            onClick={() => setShowModal(true)}
            className="w-full max-w-md mx-auto flex items-center justify-between gap-3 py-4 px-6 rounded-2xl bg-yellow-400 text-gray-900 font-bold shadow-2xl active:scale-95 transition-all"
            style={{ display: "flex" }}
          >
            <span className="text-lg">✨ 몽타주 + 전체 보기</span>
            <span className="bg-gray-900/20 rounded-xl px-3 py-1 text-sm font-black">1,900원</span>
          </button>
        </div>
      )}

      <div className="space-y-4" ref={revealContainerRef}>
        {/* ── Act 1: 사주 기둥 ── */}
        <Reveal>
          <SajuPillarCard sajuInfo={analysis.sajuInfo} />
        </Reveal>

        {/* ── 궁합 한마디 ── */}
        {analysis.compatibility && (
          <Reveal delay={150}>
            <div className="bg-gray-900 rounded-2xl p-4 text-center">
              <p className="text-white font-semibold text-sm">💫 {analysis.compatibility}</p>
            </div>
          </Reveal>
        )}

        {/* ── Act 2: 핵심 키워드 ── */}
        <Reveal>
          <div className="flex flex-wrap gap-2 justify-center">
            {analysis.characteristics.map((c, i) => (
              <span key={i} className="px-4 py-2 bg-yellow-400 text-gray-900 rounded-full text-sm font-bold">
                {c}
              </span>
            ))}
          </div>
        </Reveal>

        {/* ── 외모 특징 텍스트 ── */}
        <Reveal>
          <InfoSection icon="✨" label="외모 힌트" title={analysis.descTitle}>
            <p className="text-gray-300 leading-relaxed text-sm">{analysis.description}</p>
          </InfoSection>
        </Reveal>

        {/* ── 동물상 (바이럴) ── */}
        {analysis.animalFace && (
          <Reveal variant="pop"><div className="bg-gradient-to-br from-amber-900/30 to-orange-900/20 border border-amber-500/25 rounded-2xl p-5 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-5 pointer-events-none select-none">
              {["🐾","✨","🐾","✨","🐾","✨","🐾","✨"].map((s, i) => (
                <span key={i} className="absolute text-2xl" style={{ top: `${8 + (i * 11) % 80}%`, left: `${4 + (i * 13) % 92}%` }}>{s}</span>
              ))}
            </div>
            <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-2 relative">🐾 동물상</p>
            <div className="text-6xl my-3 relative">{analysis.animalFace.emoji}</div>
            <h3 className="text-2xl font-black text-white mb-2 relative">{analysis.animalFace.type}</h3>
            <p className="text-sm text-amber-100/80 leading-relaxed relative">{analysis.animalFace.desc}</p>
          </div></Reveal>
        )}

        {/* ── 닮은꼴 연예인 ── */}
        {analysis.celebrityLookalikes && analysis.celebrityLookalikes.length > 0 && (
          <Reveal><div className="bg-[#111118] border border-white/8 rounded-2xl p-5">
            <p className="text-[10px] text-violet-400 font-bold uppercase tracking-widest mb-3">🌟 닮은꼴 연예인</p>
            <div className="space-y-3">
              {analysis.celebrityLookalikes.map((cel, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/4 border border-white/6 rounded-xl px-4 py-3">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="text-sm font-black text-white">{cel.name}</span>
                      <span className="text-[10px] bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-full px-2 py-0.5 font-semibold shrink-0">{cel.likePart}</span>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">{cel.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </div></Reveal>
        )}

        {/* ── MBTI · 직업군 힌트 ── */}
        {(analysis.mbti || analysis.job) && (
          <Reveal><div className="grid grid-cols-2 gap-3">
            {analysis.mbti && (
              <div className="bg-[#111118] border border-white/8 rounded-2xl p-4 text-center">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1.5">🧠 MBTI</p>
                <p className="text-xl font-black text-white">{analysis.mbti}</p>
                <p className="text-[10px] text-gray-500 mt-1">성격 유형</p>
              </div>
            )}
            {analysis.job && (
              <div className="bg-[#111118] border border-white/8 rounded-2xl p-4 text-center">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1.5">💼 직업군</p>
                <p className="text-sm font-bold text-white leading-snug">{analysis.job}</p>
                <p className="text-[10px] text-gray-500 mt-1">종사 분야</p>
              </div>
            )}
          </div></Reveal>
        )}

        {/* ── 내 사주 분석 섹션 ── */}
        {result.selfSaju && (
          <Reveal>
            <SelfSajuSection selfSaju={result.selfSaju} name={result.name} isPaid={paid} />
          </Reveal>
        )}

        {/* ════════════════════════════════
            몽타주 이미지 (유료)
        ════════════════════════════════ */}

        {paid ? (
          /* ── 결제 완료: Phase 1 (본인 딥) → Phase 2 (몽타주) → Phase 3 (배우자 핵심) ── */
          <>
            {/* 잠금 해제 축하 배너 */}
            {justUnlocked && (
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-4 text-white text-center animate-bounce shadow-lg">
                <p className="text-xl font-black mb-0.5">🎉 완전 공개됨!</p>
                <p className="text-sm text-emerald-100">당신의 사주와 운명의 상대가 열렸습니다</p>
              </div>
            )}

            {/* ════════════════════════════════
                Phase 1: 본인 사주 딥 분석 + 배우자 브릿지
            ════════════════════════════════ */}
            {analysis.selfDeepSections && analysis.selfDeepSections.length > 0 && (
              <>
                <Reveal>
                  <div className="text-center py-2">
                    <p className="text-[10px] text-violet-400 font-bold uppercase tracking-widest mb-1">DEEP ANALYSIS</p>
                    <h3 className="text-lg font-black text-white">먼저, 당신의 사주를 깊이 들여다볼게요</h3>
                    <p className="text-xs text-gray-400 mt-1">배우자를 만나기 전, 나를 먼저 알아야 해요</p>
                  </div>
                </Reveal>

                <Reveal><div className="bg-[#111118] border border-white/8 rounded-3xl overflow-hidden">
                  {analysis.selfDeepSections.map((section, i) => (
                    <div key={i} className={`px-5 py-6 ${i < analysis.selfDeepSections!.length - 1 ? "border-b border-white/6" : ""}`}>
                      {/* 카테고리 태그 */}
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{section.icon}</span>
                        <span className="text-[10px] text-violet-400 font-bold uppercase tracking-wider">{section.category}</span>
                      </div>
                      {/* 제목 */}
                      <h4 className="text-base font-black text-white mb-3 leading-snug">{section.title}</h4>
                      {/* 본문 */}
                      <p className="text-sm text-gray-200 leading-relaxed mb-3">{section.content}</p>
                      {/* 사주 근거 */}
                      <p className="text-xs text-gray-400 leading-relaxed mb-3">{section.reason}</p>
                      {/* 실천 조언 */}
                      <p className="text-xs text-gray-300 leading-relaxed mb-4">{section.advice}</p>
                      {/* 배우자 브릿지 */}
                      <div className="bg-gradient-to-r from-rose-900/30 to-pink-900/20 border border-rose-500/20 rounded-xl px-4 py-3">
                        <p className="text-sm text-rose-200 leading-relaxed font-medium">
                          💕 {section.spouseBridge}
                        </p>
                      </div>
                    </div>
                  ))}
                </div></Reveal>

                {/* Act 4: 전환 디바이더 — 몽타주 예고 */}
                <Reveal variant="pop">
                  <div className="relative py-8 text-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-amber-500/30" />
                    </div>
                    <div className="relative">
                      <div className="inline-flex flex-col items-center gap-2 bg-[#0a0a12] px-6 py-3 rounded-2xl border border-amber-500/30">
                        <span className="text-3xl animate-float">🔮</span>
                        <p className="text-sm font-black text-amber-300">운명의 상대를 공개합니다</p>
                        <p className="text-[10px] text-amber-400/60">아래로 스크롤하세요</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </>
            )}

            {/* ════════════════════════════════
                Act 5: 몽타주 이미지 (클라이맥스)
            ════════════════════════════════ */}
            <Reveal variant="climax"><div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-xl border border-white/10 bg-[#111118]">
              {!imgLoaded && !imgError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <div className="w-10 h-10 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
                  {autoUpgrading && (
                    <p className="text-amber-300/70 text-xs mt-1 animate-pulse">AI가 고화질 이미지 생성 중...</p>
                  )}
                </div>
              )}
              {autoUpgrading && imgLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 z-10">
                  <div className="w-8 h-8 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
                  <p className="text-amber-300 text-xs animate-pulse">고화질 이미지로 교체 중...</p>
                </div>
              )}
              {imgError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#111118]">
                  <span className="text-4xl">😓</span>
                  <p className="text-gray-400 text-sm">이미지를 불러오지 못했습니다</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setImgError(false); setImgLoaded(false); }}
                      className="px-4 py-2 bg-white/10 text-gray-300 rounded-xl text-sm font-semibold hover:bg-white/15"
                    >🔄 재시도</button>
                    <button
                      onClick={handleRegenerateImage}
                      className="px-4 py-2 bg-amber-500/80 text-white rounded-xl text-sm font-semibold hover:bg-amber-500"
                    >✨ 다른 이미지</button>
                  </div>
                </div>
              )}
              {!imgError && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeImageUrl}
                  alt="AI가 생성한 배우자 초상화"
                  className={`w-full h-full object-cover transition-opacity duration-500 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
                  onLoad={() => setImgLoaded(true)}
                  onError={() => setImgError(true)}
                />
              )}
              {/* 스타일 전환 로딩 오버레이 */}
              {styleLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 backdrop-blur-sm z-10">
                  <div className="w-10 h-10 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
                  <p className="text-amber-300 text-sm font-semibold animate-pulse">
                    {styleLoading === "date" ? "💕 데이트 버전" : "💍 프로포즈 버전"} 생성 중...
                  </p>
                  <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: "85%", transition: "width 15s ease-out" }} />
                  </div>
                </div>
              )}
              {imgLoaded && !styleLoading && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-3 px-4">
                    <span className="text-white text-sm font-semibold bg-black/40 px-3 py-1 rounded-full">
                      {activeStyle === "firstMeet" ? "🌸 첫 만남" : activeStyle === "date" ? "💕 데이트" : "💍 프로포즈"} 버전
                    </span>
                    <button
                      onClick={handleRegenerateImage}
                      disabled={regenerating}
                      className="text-white/80 text-xs bg-black/40 hover:bg-black/60 px-2 py-1 rounded-full transition-all active:scale-95 disabled:opacity-50 shrink-0"
                      title="다른 모습 보기"
                    >
                      {regenerating ? "⏳" : "🔄 다른 모습"}
                    </button>
                  </div>
                </>
              )}
            </div></Reveal>

            {/* ════════════════════════════════
                스타일 선택 탭 (첫 만남/데이트/프로포즈)
            ════════════════════════════════ */}
            <Reveal variant="slide" delay={300}><div className="grid grid-cols-3 gap-2">
              {STYLES.map(({ key, icon, label }) => {
                const isActive = activeStyle === key;
                const isPaidStyle = key === "firstMeet" || isStylePaid(sajuHash, key);
                const isLoading = styleLoading === key;
                return (
                  <button
                    key={key}
                    onClick={() => handleStyleSelect(key)}
                    disabled={isLoading}
                    className={`relative py-3 px-2 rounded-xl text-center transition-all active:scale-95 ${
                      isActive
                        ? "bg-gradient-to-br from-amber-500/20 to-rose-500/20 border-2 border-amber-400/60 shadow-lg"
                        : "bg-white/5 border border-white/10 hover:bg-white/10"
                    }`}
                  >
                    <div className={`text-xl mb-0.5 ${isActive ? "" : "opacity-50"}`}>
                      {isLoading ? <span className="inline-block animate-spin">⏳</span> : icon}
                    </div>
                    <div className={`text-xs font-bold ${isActive ? "text-amber-300" : "text-gray-400"}`}>
                      {label}
                    </div>
                    {!isPaidStyle && !isActive && (
                      <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                        990원
                      </span>
                    )}
                    {isPaidStyle && key !== "firstMeet" && !styleImages[key] && !isActive && (
                      <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                        NEW
                      </span>
                    )}
                  </button>
                );
              })}
            </div></Reveal>

            {/* ════════════════════════════════
                공유 바 (몽타주 직후 — 바이럴 핵심)
            ════════════════════════════════ */}
            <Reveal variant="slide" delay={500}><div className="flex gap-2">
              <button
                onClick={handleShareKakao}
                disabled={shareUploading}
                className="flex-1 py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-gray-800 text-sm active:scale-95 transition-all shadow-sm disabled:opacity-60"
                style={{ backgroundColor: "#FEE500" }}
              >
                {shareUploading ? (
                  <span className="animate-pulse">⏳ 준비 중...</span>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M12 3C6.48 3 2 6.48 2 10.8c0 2.72 1.6 5.12 4.04 6.56l-1.02 3.76 4.38-2.88c.84.12 1.72.18 2.6.18 5.52 0 10-3.48 10-7.8S17.52 3 12 3z"/></svg>
                    카톡 공유
                  </>
                )}
              </button>
              <button
                onClick={handleShareInstagram}
                disabled={storySharing}
                className="flex-1 py-3 rounded-xl font-bold text-white text-sm active:scale-95 transition-all bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 disabled:opacity-50"
              >
                {storySharing ? "⏳" : "📸 스토리"}
              </button>
              <button
                onClick={() => copyToClipboard(`내님은누구 👀\n${analysis.characteristics.join(" · ")}\n\n나도 해보기 → naenim.com\n#사주몽타주 #내님은누구`)}
                className={`py-3 px-4 rounded-xl font-bold text-sm active:scale-95 transition-all border ${copied ? "border-green-400 text-green-400 bg-green-500/10" : "border-white/20 text-gray-400 hover:bg-white/5"}`}
              >
                {copied ? "✅" : "🔗"}
              </button>
            </div></Reveal>

            {/* ════════════════════════════════
                Act 6: 배우자 핵심 프로필
            ════════════════════════════════ */}

            {/* 배우자 프로필 카드 */}
            <Reveal><div className="bg-[#111118] border border-white/8 rounded-2xl p-5">
              <p className="text-xs text-amber-500 font-medium mb-3">💌 배우자 프로필</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[
                  { icon: "🧠", label: "MBTI", value: analysis.mbti },
                  { icon: "💼", label: "직업", value: analysis.job },
                  { icon: "📏", label: "키", value: analysis.bodySpec?.height },
                  { icon: "👗", label: "스타일", value: analysis.bodySpec?.fashion },
                ].filter(i => i.value).map((item) => (
                  <div key={item.label} className="bg-white/5 rounded-xl p-3 border border-white/8">
                    <div className="text-base mb-0.5">{item.icon}</div>
                    <div className="text-[10px] text-amber-400">{item.label}</div>
                    <div className="text-xs font-bold text-white leading-snug mt-0.5">{item.value}</div>
                  </div>
                ))}
              </div>
              {analysis.bodySpec?.vibe && (
                <div className="mt-2 bg-white/5 rounded-xl px-3 py-2 border border-white/8">
                  <span className="text-[10px] text-amber-400">분위기 </span>
                  <span className="text-xs font-semibold text-gray-200">{analysis.bodySpec.vibe}</span>
                </div>
              )}
            </div></Reveal>

            {/* 케미 타입 배지 */}
            {analysis.chemistryType && (
              <Reveal variant="pop"><div className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl p-5 text-white text-center shadow-lg">
                <p className="text-xs text-rose-200 font-medium mb-1">💑 우리의 케미 타입</p>
                <div className="text-5xl my-3">{analysis.chemistryType.emoji}</div>
                <h3 className="text-xl font-black mb-2">{analysis.chemistryType.name}</h3>
                <p className="text-sm text-rose-100 leading-relaxed">{analysis.chemistryType.desc}</p>
              </div></Reveal>
            )}

            {/* 이름 첫 글자 힌트 */}
            {analysis.nameHint && (
              <Reveal><div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl p-5 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                  {["✦","✧","✦","✧","✦","✧","✦","✧"].map((s, i) => (
                    <span key={i} className="absolute text-white text-xl" style={{ top: `${10 + (i * 11) % 80}%`, left: `${5 + (i * 13) % 90}%` }}>{s}</span>
                  ))}
                </div>
                <p className="text-xs text-indigo-300 font-medium mb-2 relative">✨ 이름 힌트</p>
                <p className="text-lg font-bold text-white leading-relaxed relative">{analysis.nameHint}</p>
              </div></Reveal>
            )}

            {/* 카카오톡 첫 메시지 */}
            {analysis.kakaoFirstMessage && (
              <Reveal><div className="bg-[#FEE500] rounded-2xl p-5 border border-yellow-300">
                <p className="text-xs text-yellow-700 font-medium mb-3">💬 배우자가 처음 보낼 카카오톡</p>
                <div className="flex items-end gap-3">
                  <div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center text-xl shrink-0">
                    🔮
                  </div>
                  <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm max-w-xs">
                    <p className="text-sm text-gray-800 leading-relaxed">{analysis.kakaoFirstMessage}</p>
                    <p className="text-[10px] text-gray-400 mt-1 text-right">오후 11:11</p>
                  </div>
                </div>
                <p className="text-[10px] text-yellow-700 mt-3 text-center opacity-70">* 사주 기반 추정 메시지입니다</p>
              </div></Reveal>
            )}

            {/* 첫 만남 시나리오 */}
            {analysis.firstMeet && (
              <Reveal><div className="bg-[#111118] border border-white/8 rounded-2xl p-5">
                <p className="text-xs text-pink-400 font-medium mb-1">🌸 첫 만남</p>
                {analysis.firstMeetTitle && (
                  <h4 className="text-base font-bold text-pink-300 mb-3">{analysis.firstMeetTitle}</h4>
                )}
                <p className="text-gray-300 leading-relaxed text-sm">{analysis.firstMeet}</p>
              </div></Reveal>
            )}

            {/* 연애·결혼 타임라인 */}
            {analysis.timeline && (
              <Reveal><div className="bg-[#111118] border border-white/8 rounded-2xl p-5">
                <p className="text-xs text-amber-400 font-medium mb-4">💒 연애·결혼 타임라인</p>
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-amber-400/30" />
                  {[
                    { icon: "👀", label: "첫 만남", value: analysis.timeline.meetAge },
                    { icon: "💑", label: "연애 기간", value: analysis.timeline.datingPeriod },
                    { icon: "💍", label: "결혼", value: analysis.timeline.marriageAge },
                    { icon: "👶", label: "자녀", value: analysis.timeline.children },
                  ].map((t, i) => (
                    <div key={i} className="flex items-start gap-4 mb-4 last:mb-0">
                      <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-sm shrink-0 relative z-10">
                        {t.icon}
                      </div>
                      <div className="pt-0.5">
                        <div className="text-xs text-amber-500">{t.label}</div>
                        <div className="text-sm font-semibold text-white">{t.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div></Reveal>
            )}

            {/* 월별 인연운 차트 */}
            {analysis.monthlyChance && analysis.monthlyChance.length === 12 && (
              <Reveal><div className="bg-[#111118] border border-white/8 rounded-2xl p-5">
                <p className="text-xs text-amber-400 font-medium mb-1">📅 월별 인연운</p>
                <h4 className="text-sm font-bold text-amber-300 mb-4">
                  {(() => {
                    const max = Math.max(...analysis.monthlyChance);
                    const idx = analysis.monthlyChance.indexOf(max);
                    return `${idx + 1}월이 인연운 최고조`;
                  })()}
                </h4>
                <div className="flex items-end gap-1.5 h-24">
                  {analysis.monthlyChance.map((v, i) => {
                    const max = Math.max(...analysis.monthlyChance!);
                    const isPeak = v === max;
                    const heightPct = Math.round((v / 100) * 100);
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className={`w-full rounded-t-sm transition-all ${isPeak ? "bg-amber-400" : "bg-white/10"}`}
                          style={{ height: `${heightPct}%` }}
                        />
                        <span className={`text-[9px] ${isPeak ? "font-bold text-amber-600" : "text-gray-400"}`}>
                          {i + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div></Reveal>
            )}

            <Reveal>
              <p className="text-xs text-center text-gray-400">
                * 이 결과는 오락 목적으로만 제공되며, 실제 미래를 예언하지 않습니다.
              </p>
            </Reveal>

            {/* Act 7: 저장 & 공유 */}
            <Reveal variant="slide">
              <button
                onClick={handleDownload}
                disabled={!imgLoaded || downloading}
                className={`w-full py-3 rounded-xl border border-amber-500/40 text-amber-400 font-semibold text-sm transition-all ${!imgLoaded || downloading ? "opacity-40 cursor-not-allowed" : "hover:bg-amber-500/10 active:scale-95"}`}
              >
                {downloading ? "⏳ 저장 중..." : "💾 이미지 저장"}
              </button>
            </Reveal>

            {/* 스토리 공유 토스트 */}
            {storyToast && (
              <div className="fixed bottom-6 left-4 right-4 z-50 max-w-sm mx-auto bg-gray-900 text-white text-sm rounded-2xl px-4 py-3 shadow-xl text-center">
                {storyToast}
              </div>
            )}

            {/* 카카오 공유 */}
            <Reveal variant="slide" delay={100}>
              <button
                onClick={handleShareKakao}
                className="w-full py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-gray-800 text-sm active:scale-95 transition-all shadow-sm"
                style={{ backgroundColor: "#FEE500" }}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M12 3C6.48 3 2 6.48 2 10.8c0 2.72 1.6 5.12 4.04 6.56l-1.02 3.76 4.38-2.88c.84.12 1.72.18 2.6.18 5.52 0 10-3.48 10-7.8S17.52 3 12 3z"/></svg>
                카카오톡으로 공유하기
              </button>
            </Reveal>

            <Reveal variant="slide" delay={200}>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={handleShare} className="py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-all text-sm active:scale-95">
                  🔗 공유
                </button>
                <button
                  onClick={handleShareInstagram}
                  disabled={storySharing}
                  className={`py-3 rounded-xl border-2 font-semibold transition-all text-sm active:scale-95 ${
                    storySharing
                      ? "border-pink-200 text-pink-300 cursor-not-allowed"
                      : "border-pink-400 text-white bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 hover:opacity-90"
                  }`}
                >
                  {storySharing ? "⏳" : "📸 스토리"}
                </button>
                <button
                  onClick={() => copyToClipboard(`내님은누구 👀\n${analysis.characteristics.join(" · ")}\n\n나도 해보기 → naenim.com\n#사주몽타주 #내님은누구 #운명의상대`)}
                  className={`py-3 rounded-xl border-2 font-semibold transition-all text-sm active:scale-95 ${copied ? "border-green-400 text-green-700 bg-green-50" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}
                >
                  {copied ? "✅ 복사됨" : "🔗 복사"}
                </button>
              </div>
            </Reveal>
          </>
        ) : (
          /* ── 비결제: 실루엣 선공개 + 결제 유도 ── */
          <>
            {/* 흑백 실루엣 이미지 잠금 카드 */}
            <Reveal variant="climax"><div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-xl border border-white/10 bg-[#111118]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover scale-105"
                style={{ filter: "grayscale(100%) brightness(0.45) blur(1.5px)" }}
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgError(true)}
              />
              {/* 하단 그라디언트 */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
              {/* 중앙 잠금 오버레이 */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <div className="bg-black/50 backdrop-blur-sm border border-white/20 rounded-2xl px-6 py-4 text-center mx-6">
                  <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">실루엣만 공개됨</p>
                  <p className="text-white font-bold text-base">AI가 그린 배우자 몽타주</p>
                  <p className="text-white/60 text-xs mt-0.5">컬러·선명 이미지는 결제 후 공개</p>
                </div>
                <button
                  onClick={() => setShowModal(true)}
                  className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-base shadow-2xl hover:from-amber-500 hover:to-orange-600 transition-all active:scale-95"
                >
                  ✨ 1,900원으로 공개
                </button>
              </div>
            </div></Reveal>

            {/* 잠긴 콘텐츠 티저 */}
            <Reveal><div className="space-y-2">
              <p className="text-xs font-semibold text-amber-500 text-center uppercase tracking-wider">결제 후 공개되는 내용 미리보기</p>
              {[
                { icon: "💬", label: "배우자가 처음 보낼 카카오톡", blur: "안녕하세요 혹시 저 기억하세요? 오늘 ..." },
                { icon: "✨", label: "이름 첫 글자 힌트", blur: "배우자 이름은 'ㅅ·ㅈ' 계열일 가능성이..." },
                { icon: "🌙", label: "전생 인연 이야기", blur: "전생에 같은 마을 물가에서 서로를 알아보..." },
                { icon: "💑", label: "케미 타입", blur: "운명적 소울메이트 💫 처음 만났을 때부터..." },
                { icon: "📅", label: "월별 인연운 차트", blur: "◼◼◼◼◼◼◼◼◼◼◼◼" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="relative bg-[#111118] border border-white/8 rounded-xl px-4 py-3 overflow-hidden cursor-pointer"
                  onClick={() => setShowModal(true)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span>{item.icon}</span>
                    <span className="text-xs font-semibold text-amber-400">{item.label}</span>
                    <span className="ml-auto text-xs text-amber-400 font-bold">🔒</span>
                  </div>
                  <p className="text-sm text-gray-400 blur-sm select-none">{item.blur}</p>
                </div>
              ))}
            </div></Reveal>

            {/* 결제 CTA */}
            <Reveal variant="pop"><div className="bg-[#111118] border-2 border-amber-500/30 rounded-3xl p-6 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 via-transparent to-rose-900/10 pointer-events-none" />
              <div className="relative">
                <div className="text-4xl mb-2">🔮</div>
                <h3 className="text-lg font-bold text-white mb-1">몽타주 + 완전 분석 보고서</h3>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="text-sm text-gray-500 line-through">3,800원</span>
                  <span className="text-2xl font-black text-amber-400">1,900원</span>
                  <span className="text-xs bg-red-500/20 text-red-400 font-bold px-2 py-0.5 rounded-full border border-red-500/30">50% 할인</span>
                </div>
                <button
                  onClick={() => setShowModal(true)}
                  className="w-full py-4 rounded-2xl bg-yellow-400 text-gray-900 font-bold text-lg active:scale-95 transition-all"
                >
                  ✨ 1,900원으로 몽타주 + 전체 보기
                </button>
                <p className="text-xs text-gray-500 mt-3">커피 한 잔 값 · 단 한 번만 결제</p>
              </div>
            </div></Reveal>

            <p className="text-xs text-center text-gray-400">
              * 이 결과는 오락 목적으로만 제공되며, 실제 미래를 예언하지 않습니다.
            </p>
          </>
        )}

        <Reveal variant="slide">
          <button
            onClick={onReset}
            className="w-full py-3 rounded-xl bg-gray-900 text-white font-bold active:scale-95 transition-all"
          >
            🔄 다시 해보기
          </button>
        </Reveal>
      </div>
    </>
  );
}
