"use client";
import { useEffect, useRef } from "react";

export function Discovery() {
	const frame = useRef<HTMLIFrameElement>(null);
	useEffect(() => {
		const el = frame.current!;
		const observer = new ResizeObserver(() => {
			if (el.contentDocument?.body) el.style.height = el.contentDocument.body.scrollHeight + "px";
		});
		function watch() {
			observer.disconnect();
			if (el.contentDocument?.body) observer.observe(el.contentDocument.body);
		}
		el.addEventListener("load", watch);
		watch();
		return () => { el.removeEventListener("load", watch); observer.disconnect(); };
	}, []);
	return <iframe title="Zero III discovery experiment" src="/zero/iii/discovery.html" ref={frame} style={{ display: "block", border: 0, width: "100%", height: 1600 }} />;
}
