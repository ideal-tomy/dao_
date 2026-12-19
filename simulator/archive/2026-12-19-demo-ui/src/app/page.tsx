"use client";
import { useEffect, useRef } from "react";
import { mount } from "../executive/demo.mjs";
import "../executive/executive.css";
export default function Executive() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) return mount(ref.current);
  }, []);
  return (
    <div ref={ref}>
      <p>経営者向けの体験を準備しています。</p>
    </div>
  );
}
