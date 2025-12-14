// src/components/Universal-details/ReadMore.tsx — نسخه نهایی و کاملاً بهینه‌شده
"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ReadMoreProps {
  children?: string;
  maxHeight?: number;
  expandText?: string;
  collapseText?: string;
  className?: string;
}

export default function ReadMore({
  children: rawContent = "",
  maxHeight = 400,
  expandText = "نمایش بیشتر",
  collapseText = "نمایش کمتر",
  className,
}: ReadMoreProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // تشخیص HTML و پردازش هوشمند متن
  const isHtml = typeof rawContent === "string" && rawContent.trim().startsWith("<");

  const processedContent = isHtml
    ? rawContent
    : rawContent.trim()
    ? rawContent
        .replace(/\n/g, "<br />")
        .split(/\n\s*\n/)
        .filter((p) => p.trim())
        .map(
          (paragraph) =>
            `<p class="mb-10 leading-loose text-lg text-foreground/90">${paragraph
              .trim()
              .replace(/<br \/>/g, "</p><p class='mb-10 leading-loose text-lg text-foreground/90'>")}</p>`
        )
        .join("")
    : `<p class="text-muted-foreground italic text-center py-20 text-2xl">توضیحات به‌زودی اضافه می‌شود...</p>`;

  // تشخیص نیاز به کوتاه‌سازی
  useEffect(() => {
    if (!contentRef.current) return;

    const el = contentRef.current;
    // ریست max-height برای محاسبه دقیق ارتفاع کامل
    el.style.maxHeight = "none";
    const fullHeight = el.scrollHeight;
    el.style.maxHeight = `${maxHeight}px`;

    const needTruncate = fullHeight > maxHeight + 50; // tolerance برای جلوگیری از فلکر
    setIsTruncated(needTruncate);
    if (!needTruncate) setIsExpanded(true);
  }, [processedContent, maxHeight]);

  // انیمیشن نرم و دقیق با scrollHeight واقعی
  useEffect(() => {
    if (!contentRef.current || !isTruncated) return;

    const el = contentRef.current;
    if (isExpanded) {
      el.style.maxHeight = `${el.scrollHeight}px`;
      const onTransitionEnd = () => {
        el.style.maxHeight = "none";
      };
      el.addEventListener("transitionend", onTransitionEnd, { once: true });
      return () => el.removeEventListener("transitionend", onTransitionEnd);
    } else {
      // قبل از collapse، ارتفاع فعلی رو ست کن تا انیمیشن نرم باشه
      el.style.maxHeight = `${el.scrollHeight}px`;
      // force reflow
      void el.offsetHeight;
      el.style.maxHeight = `${maxHeight}px`;
    }
  }, [isExpanded, isTruncated, maxHeight]);

  return (
    <div className={cn("relative", className)}>
      {/* محتوای اصلی */}
      <div
        ref={contentRef}
        className="prose prose-lg max-w-none text-foreground/90 leading-loose break-words hyphens-auto transition-max-height duration-800 ease-in-out overflow-hidden"
        style={{
          maxHeight: isTruncated && !isExpanded ? `${maxHeight}px` : "none",
        }}
        dangerouslySetInnerHTML={{ __html: processedContent }}
      />

      {/* گرادیان محو شونده — فقط وقتی کوتاه شده */}
      {isTruncated && !isExpanded && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-background via-background/90 to-transparent" />
      )}

      {/* دکمه نمایش بیشتر/کمتر — لوکس و هماهنگ با تم کلی */}
      {isTruncated && (
        <div className="mt-20 flex justify-center">
          <Button
            variant="outline"
            size="xl"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={cn(
              "group relative flex h-24 min-w-96 items-center justify-center gap-8 rounded-full border-4 px-20 py-10 text-3xl font-black shadow-3xl backdrop-blur-3xl transition-all duration-700",
              "bg-card/95 hover:bg-gradient-to-r hover:from-primary/10 hover:via-violet-600/10 hover:to-primary/10",
              "border-primary/30 hover:border-primary/50",
              "text-foreground hover:text-primary hover:shadow-4xl hover:scale-105"
            )}
          >
            <span className="relative flex items-center gap-8">
              {isExpanded ? collapseText : expandText}

              {/* خط زیرین انیمیشنی پرمیوم */}
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 h-3 w-64 rounded-full bg-gradient-to-r from-primary via-violet-600 to-primary scale-x-0 transition-transform duration-700 group-hover:scale-x-100 shadow-xl" />
            </span>

            <ChevronDown
              className={cn(
                "h-12 w-12 transition-all duration-700",
                isExpanded && "rotate-180",
                "group-hover:scale-125 group-hover:text-primary drop-shadow-xl"
              )}
            />
          </Button>
        </div>
      )}
    </div>
  );
}