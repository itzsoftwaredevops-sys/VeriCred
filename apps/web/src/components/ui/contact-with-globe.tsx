"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowRight, Mail, Phone, Headphones, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import * as d3 from "d3";
import { feature } from "topojson-client";
import { soundFx } from "@/lib/sound-fx";

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

const CONTACT_LINKS = [
  {
    icon: Mail,
    label: "agmuhammadmustapha@gmail.com",
    href: "mailto:agmuhammadmustapha@gmail.com",
    title: "Consortium Directorate & Lead Architect",
  },
  {
    icon: Mail,
    label: "consortium@vericred.org",
    href: "mailto:consortium@vericred.org",
    title: "University & Ministry Partnerships",
  },
  {
    icon: Headphones,
    label: "support@vericred.org",
    href: "mailto:support@vericred.org",
    title: "Embassy & Verification Assistance",
  },
  {
    icon: Phone,
    label: "+234 703 949 2702 / +234 901 103 5583",
    href: "tel:+2347039492702",
    title: "Consortium Technical Desk",
  },
];

interface GlobeWireframeProps {
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
  sphereOutlineColor?: string;
  sphereOutlineWidth?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  initialRotation?: [number, number];
  enableInteraction?: boolean;
  showGraticule?: boolean;
}

export function GlobeWireframe({
  className = "w-full aspect-square max-w-full absolute top-0 left-0",
  strokeColor = "rgba(255, 255, 255, 0.95)",
  strokeWidth = 0.85,
  sphereOutlineColor = "rgba(255, 255, 255, 0.9)",
  sphereOutlineWidth = 1.4,
  autoRotate = true,
  autoRotateSpeed = 0.45,
  initialRotation = [18, -15],
  enableInteraction = true,
  showGraticule = false,
}: GlobeWireframeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [worldData, setWorldData] = useState<any[]>([]);
  const rotationRef = useRef<[number, number]>(initialRotation);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef<[number, number]>([0, 0]);

  // Load world countries topology: try local public file first, fallback to CDN
  useEffect(() => {
    let active = true;

    const loadWorld = async () => {
      try {
        let res = await fetch("/data/countries-110m.json");
        if (!res.ok) {
          res = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
        }
        const world = await res.json();
        if (!active) return;
        const countries = (feature(world, world.objects.countries) as any).features;
        setWorldData(countries || []);
      } catch {
        try {
          const res = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
          const world = await res.json();
          if (!active) return;
          const countries = (feature(world, world.objects.countries) as any).features;
          setWorldData(countries || []);
        } catch {
          // Fallback gracefully
        }
      }
    };

    loadWorld();

    return () => {
      active = false;
    };
  }, []);

  // 60FPS continuous rotation loop on high-performance Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let animId: number;
    let lastTime = performance.now();

    const render = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Continuously rotate around the vertical axis
      if (autoRotate && !isDraggingRef.current) {
        rotationRef.current[0] = (rotationRef.current[0] + autoRotateSpeed * 28 * delta) % 360;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      const width = rect.width || 420;
      const height = rect.height || 420;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      context.save();
      context.scale(dpr, dpr);
      context.clearRect(0, 0, width, height);

      // Center sphere projection
      const radius = (Math.min(width, height) / 2) * 0.92;
      const projection = d3
        .geoOrthographic()
        .scale(radius)
        .translate([width / 2, height / 2])
        .rotate([rotationRef.current[0], rotationRef.current[1]])
        .precision(0.15);

      const path = d3.geoPath(projection, context);

      // 1. Subtle dark globe backplate
      context.beginPath();
      context.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(4, 7, 13, 0.65)";
      context.fill();

      // 2. Graticules (optional)
      if (showGraticule) {
        const graticule = d3.geoGraticule10();
        context.beginPath();
        path(graticule);
        context.strokeStyle = "rgba(255, 255, 255, 0.1)";
        context.lineWidth = 0.5;
        context.stroke();
      }

      // 3. Country landmass wireframe vectors
      if (worldData && worldData.length > 0) {
        context.beginPath();
        for (let i = 0; i < worldData.length; i++) {
          path(worldData[i]);
        }
        context.strokeStyle = strokeColor;
        context.lineWidth = strokeWidth;
        context.lineJoin = "round";
        context.lineCap = "round";
        context.stroke();
      }

      // 4. Outer sphere boundary ring (horizon arc)
      context.beginPath();
      context.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
      context.strokeStyle = sphereOutlineColor;
      context.lineWidth = sphereOutlineWidth;
      context.stroke();

      context.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [worldData, autoRotate, autoRotateSpeed, strokeColor, strokeWidth, sphereOutlineColor, sphereOutlineWidth, showGraticule]);

  // Interactive mouse dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!enableInteraction) return;
    isDraggingRef.current = true;
    lastMouseRef.current = [e.clientX, e.clientY];
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !enableInteraction) return;
    const dx = e.clientX - lastMouseRef.current[0];
    const dy = e.clientY - lastMouseRef.current[1];
    lastMouseRef.current = [e.clientX, e.clientY];

    rotationRef.current[0] += dx * 0.35;
    rotationRef.current[1] = Math.max(-75, Math.min(75, rotationRef.current[1] - dy * 0.35));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative select-none cursor-grab active:cursor-grabbing", className)}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

export const FormDots = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="separator"
        className={cn(
          "shrink-0 flex items-center justify-center overflow-hidden w-full h-4",
          className,
        )}
        {...props}
      >
        <div className="relative w-full h-4">
          <div
            className="absolute inset-0 bg-repeat text-white/20"
            style={{
              backgroundImage:
                "radial-gradient(circle, currentColor 0.8px, transparent 0.8px)",
              backgroundSize: "6px 100%",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
            }}
          />
        </div>
      </div>
    );
  },
);
FormDots.displayName = "FormDots";

interface ContactWithGlobeProps {
  title?: string;
  subtitle?: string;
  description?: string;
  className?: string;
}

export default function ContactWithGlobe({
  title = "Contact VeriCred Consortium",
  subtitle = "Global Institutional Support",
  description = "Partner with us to deploy tamper-proof academic credentials, activate your university pilot, or integrate automated verification into your embassy or enterprise workflow.",
  className,
}: ContactWithGlobeProps) {
  const [fullName, setFullName] = useState("");
  const [institution, setInstitution] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;

    soundFx.playClick();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      soundFx.playSuccess();
    }, 600);
  };

  return (
    <section
      className={cn(
        "relative w-full bg-slate-50 dark:bg-[#070A10] overflow-hidden py-16 lg:py-24 transition-colors",
        className,
      )}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header section */}
        <div className="flex flex-col items-center text-center gap-3.5 mb-14">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: smoothEase }}
            className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 dark:bg-blue-950/60 dark:border-blue-800"
          >
            <span className="text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">
              {subtitle}
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15, ease: smoothEase }}
            className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight"
          >
            {title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.3, ease: smoothEase }}
            className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed"
          >
            {description}
          </motion.p>
        </div>

        {/* Dedicated High-Tech Dark Container matching ScrollX UI reference screenshot */}
        <div className="rounded-3xl bg-[#0B0F17] border border-slate-800/80 p-6 sm:p-10 lg:p-12 shadow-2xl max-w-5xl mx-auto relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />

          {/* 2-Column Grid: Contact Links + Globe on Left, Message Form on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start relative z-10">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.0, delay: 0.2, ease: smoothEase }}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-xl font-bold text-white">
                  Get in touch
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
                  Reach out to our consortium advisory and engineering team. We typically respond within one business day with staging credentials or technical documentation.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {CONTACT_LINKS.map(({ icon: Icon, label, href, title: linkTitle }, i) => (
                  <motion.a
                    key={label}
                    href={href}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.5,
                      delay: 0.3 + i * 0.1,
                      ease: smoothEase,
                    }}
                    className="group flex items-center gap-3 w-fit text-xs text-zinc-400 hover:text-white transition-colors duration-200"
                  >
                    <div className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-800 group-hover:border-zinc-700 group-hover:bg-zinc-800 flex items-center justify-center shrink-0 transition-all duration-200 shadow-sm">
                      <Icon className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors duration-200" />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-200 group-hover:text-white transition">
                        {label}
                      </div>
                      <div className="text-[10px] text-zinc-500">{linkTitle}</div>
                    </div>
                  </motion.a>
                ))}
              </div>

              {/* Seamless 3D Rotating Wireframe Globe Horizon matching ScrollX UI */}
              <div className="relative overflow-hidden h-60 sm:h-72 mt-2 w-full">
                <GlobeWireframe
                  className="w-full aspect-square max-w-full absolute top-0 left-0"
                  autoRotate={true}
                  autoRotateSpeed={0.5}
                  strokeWidth={0.8}
                  strokeColor="rgba(255, 255, 255, 0.95)"
                  sphereOutlineColor="rgba(255, 255, 255, 0.9)"
                  showGraticule={false}
                  initialRotation={[18, -15]}
                  enableInteraction={true}
                />
                {/* Bottom Horizon Gradient Mask */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/70 to-transparent" />
              </div>
            </motion.div>

            {/* Right Column: Message Form */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.0, delay: 0.35, ease: smoothEase }}
              className="rounded-2xl border border-zinc-800/80 bg-[#0e1422] p-6 sm:p-8 flex flex-col gap-5 shadow-xl"
            >
              <div>
                <h3 className="text-lg font-bold text-white mb-0.5">
                  Send an Institutional Message
                </h3>
                <p className="text-xs text-zinc-400">
                  Fill out the form and our consortium engineering team will get back to you promptly.
                </p>
              </div>

              <FormDots />

              {!isSubmitted ? (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold tracking-widest uppercase text-zinc-400">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Aminu Garba"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-white/5 transition-all duration-200"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold tracking-widest uppercase text-zinc-400">
                        Institution / Company
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Federal University Dutse"
                        value={institution}
                        onChange={(e) => setInstitution(e.target.value)}
                        className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-white/5 transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold tracking-widest uppercase text-zinc-400">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. registrar@fud.edu.ng"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-white/5 transition-all duration-200"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold tracking-widest uppercase text-zinc-400">
                      Message
                    </label>
                    <textarea
                      required
                      placeholder="Type your message here..."
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-white/5 resize-none transition-all duration-200"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-fit h-11 px-8 rounded-xl font-semibold text-sm bg-white hover:bg-zinc-100 text-zinc-950 group shadow-md flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98]"
                  >
                    <span>{isSubmitting ? "Transmitting..." : "Submit"}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                </form>
              ) : (
                <div className="py-8 text-center space-y-3 animate-fadeIn">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-950/60 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-700">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-white">
                    Message Dispatched Successfully!
                  </h4>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                    Thank you, <strong className="text-white">{fullName}</strong>. Your inquiry from <strong className="text-white">{institution || "your institution"}</strong> has been routed to our consortium leadership. We will follow up at <strong className="text-white">{email}</strong> within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setMessage("");
                    }}
                    className="text-xs font-semibold text-blue-400 hover:underline pt-2 inline-block cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
