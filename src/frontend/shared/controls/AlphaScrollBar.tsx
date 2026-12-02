"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

export interface AlphaScrollBarProps {
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

export default function AlphaScrollBar({
  scrollContainerRef,
  className = "",
}: AlphaScrollBarProps = {}) {
  const [thumbHeight, setThumbHeight] = useState(0);
  const [thumbTop, setThumbTop] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const dragStartYRef = useRef(0);
  const dragStartScrollTopRef = useRef(0);

  const isContainerScoped = scrollContainerRef != null;

  const updateMetrics = useCallback(() => {
    const container = scrollContainerRef?.current ?? null;
    if (isContainerScoped && !container) return;

    const scrollHeight = container
      ? container.scrollHeight
      : document.documentElement.scrollHeight;
    const clientHeight = container ? container.clientHeight : window.innerHeight;
    const scrollTop = container ? container.scrollTop : window.scrollY;
    const maxScroll = scrollHeight - clientHeight;

    if (clientHeight <= 0 || maxScroll <= 1) {
      setIsVisible(false);
      setThumbHeight(0);
      setThumbTop(0);
      return;
    }

    setIsVisible(true);
    const trackHeight =
      trackRef.current?.clientHeight ?? Math.max(24, clientHeight - 24);
    const ratio = clientHeight / scrollHeight;
    const nextThumbHeight = Math.max(36, Math.round(trackHeight * ratio));
    const maxThumbTop = Math.max(0, trackHeight - nextThumbHeight);
    const scrollProgress = Math.min(1, Math.max(0, scrollTop / maxScroll));

    setThumbHeight(nextThumbHeight);
    setThumbTop(Math.round(scrollProgress * maxThumbTop));
  }, [isContainerScoped, scrollContainerRef]);

  useEffect(() => {
    const container = scrollContainerRef?.current ?? null;
    if (isContainerScoped && !container) return;

    const scheduleMetrics = () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        updateMetrics();
      });
    };

    const handleScroll = () => {
      updateMetrics();
      setIsScrolling(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 900);
    };

    scheduleMetrics();

    if (container) {
      container.addEventListener("scroll", handleScroll, { passive: true });
    } else {
      window.addEventListener("scroll", handleScroll, { passive: true });
    }
    window.addEventListener("resize", scheduleMetrics, { passive: true });

    const resizeObserver = new ResizeObserver(scheduleMetrics);
    if (container) {
      resizeObserver.observe(container);
      if (container.firstElementChild) {
        resizeObserver.observe(container.firstElementChild);
      }
    } else {
      resizeObserver.observe(document.documentElement);
      if (document.body) resizeObserver.observe(document.body);
    }

    let mutationObserver: MutationObserver | null = null;
    if (container) {
      mutationObserver = new MutationObserver(scheduleMetrics);
      mutationObserver.observe(container, { childList: true, subtree: true });
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      } else {
        window.removeEventListener("scroll", handleScroll);
      }
      window.removeEventListener("resize", scheduleMetrics);
      resizeObserver.disconnect();
      mutationObserver?.disconnect();
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, [isContainerScoped, scrollContainerRef, updateMetrics]);

  // Re-measure track height on mount once the track element renders
  useEffect(() => {
    if (!isVisible) return;
    const frameId = requestAnimationFrame(updateMetrics);
    return () => cancelAnimationFrame(frameId);
  }, [isVisible, updateMetrics]);

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      const container = scrollContainerRef?.current ?? null;
      const scrollHeight = container
        ? container.scrollHeight
        : document.documentElement.scrollHeight;
      const clientHeight = container
        ? container.clientHeight
        : window.innerHeight;
      const maxScroll = scrollHeight - clientHeight;
      const trackHeight =
        trackRef.current?.clientHeight ?? Math.max(24, clientHeight - 24);
      const maxThumbTop = Math.max(1, trackHeight - thumbHeight);
      const deltaY = e.clientY - dragStartYRef.current;
      const nextScroll = Math.min(
        maxScroll,
        Math.max(
          0,
          dragStartScrollTopRef.current + (deltaY / maxThumbTop) * maxScroll
        )
      );

      if (container) {
        container.scrollTo({
          top: nextScroll,
          behavior: "instant" as ScrollBehavior,
        });
      } else {
        window.scrollTo({
          top: nextScroll,
          behavior: "instant" as ScrollBehavior,
        });
      }
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isDragging, thumbHeight, scrollContainerRef]);

  if (!isVisible) return null;

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.target !== trackRef.current) return;

    const container = scrollContainerRef?.current ?? null;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickY = e.clientY - rect.top;
    const scrollHeight = container
      ? container.scrollHeight
      : document.documentElement.scrollHeight;
    const clientHeight = container ? container.clientHeight : window.innerHeight;
    const maxScroll = scrollHeight - clientHeight;
    const ratio = Math.min(
      1,
      Math.max(
        0,
        (clickY - thumbHeight / 2) / Math.max(1, rect.height - thumbHeight)
      )
    );

    if (container) {
      container.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
    } else {
      window.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
    }
  };

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const container = scrollContainerRef?.current ?? null;
    dragStartYRef.current = e.clientY;
    dragStartScrollTopRef.current = container
      ? container.scrollTop
      : window.scrollY;
    setIsDragging(true);
  };

  return (
    <div
      ref={trackRef}
      onClick={handleTrackClick}
      aria-hidden="true"
      className={`${
        isContainerScoped
          ? "absolute right-1.5 top-3 bottom-3 z-2 w-1.5"
          : "fixed right-1.5 top-2 bottom-2 z-3 w-2"
      } rounded-full transition-opacity duration-300 select-none ${
        isScrolling || isDragging ? "opacity-100" : "opacity-35 hover:opacity-100"
      } ${className}`}
    >
      <div
        onPointerDown={handleThumbPointerDown}
        style={{
          height: `${thumbHeight}px`,
          transform: `translateY(${thumbTop}px)`,
        }}
        className="w-full rounded-full bg-text-subtle/55 hover:bg-text-secondary/80 active:bg-text-primary/75 backdrop-blur-sm cursor-pointer transition-colors duration-150"
      />
    </div>
  );
}
