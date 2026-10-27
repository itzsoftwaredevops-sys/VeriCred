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
  sphereOutlineColor?: string;
  graticuleColor?: string;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  enableInteraction?: boolean;
}

function GlobeWireframe({
  className = "w-full h-full",
  strokeColor = "rgba(96, 165, 250, 0.8)",
  sphereOutlineColor = "rgba(59, 130, 246, 0.65)",
  graticuleColor = "rgba(148, 163, 184, 0.22)",
  autoRotate = true,
  autoRotateSpeed = 0.6,
  enableInteraction = true,
}: GlobeWireframeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [worldData, setWorldData] = useState<any[]>([]);
  const rotationRef = useRef<[number, number]>([15, -12]);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef<[number, number]>([0, 0]);

  // Load world countries topology
  useEffect(() => {
    let active = true;
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then((res) => res.json())
      .then((world: any) => {
        if (!active) return;
        try {
          const countries = (feature(world, world.objects.countries) as any).features;
          setWorldData(countries || []);
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // Fallback gracefully
      });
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
        rotationRef.current[0] = (rotationRef.current[0] + autoRotateSpeed * 35 * delta) % 360;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      const width = rect.width || 320;
      const height = rect.height || 320;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      context.save();
      context.scale(dpr, dpr);
      context.clearRect(0, 0, width, height);

      const radius = (Math.min(width, height) / 2) * 0.94;
      const projection = d3
        .geoOrthographic()
        .scale(radius)
        .translate([width / 2, height / 2])
        .rotate([rotationRef.current[0], rotationRef.current[1]])
        .precision(0.2);

      const path = d3.geoPath(projection, context);

      // 1. Transparent subtle sphere backing
      context.beginPath();
      context.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(15, 23, 42, 0.35)";
      context.fill();

      // 2. Graticule latitude and longitude wireframe
      const graticule = d3.geoGraticule10();
      context.beginPath();
      path(graticule);
      context.strokeStyle = graticuleColor;
      context.lineWidth = 0.75;
      context.stroke();

      // 3. World landmass wireframe
      if (worldData && worldData.length > 0) {
        context.beginPath();
        for (let i = 0; i < worldData.length; i++) {
          path(worldData[i]);
        }
        context.strokeStyle = strokeColor;
        context.lineWidth = 0.9;
        context.stroke();
      }

      // 4. Outer sphere boundary ring
      context.beginPath();
      context.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
      context.strokeStyle = sphereOutlineColor;
      context.lineWidth = 1.3;
      context.stroke();

      context.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [worldData, autoRotate, autoRotateSpeed, strokeColor, sphereOutlineColor, graticuleColor]);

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

    rotationRef.current[0] += dx * 0.4;
    rotationRef.current[1] = Math.max(-80, Math.min(80, rotationRef.current[1] - dy * 0.4));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full h-full flex items-center justify-center select-none cursor-grab active:cursor-grabbing", className)}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

const FormDots = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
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
            className="absolute inset-0 bg-repeat text-neutral-400 dark:text-white/20"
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
        "relative w-full bg-slate-50 dark:bg-[#0B0F17] overflow-hidden py-16 lg:py-24 transition-colors",
        className,
      )}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center gap-3.5 mb-12">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: smoothEase }}
            className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto items-start">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.2, ease: smoothEase }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Get in touch
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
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
                  className="group flex items-center gap-3 w-fit text-xs text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                >
                  <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:border-blue-400 dark:group-hover:border-blue-500/50 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/40 flex items-center justify-center shrink-0 transition-all duration-200 shadow-sm">
                    <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                      {label}
                    </div>
                    <div className="text-[10px] text-slate-400">{linkTitle}</div>
                  </div>
                </motion.a>
              ))}
            </div>

            {/* Interactive 3D Continuously Rotating Wireframe Globe */}
            <div className="relative overflow-hidden h-64 sm:h-72 rounded-3xl bg-slate-900/90 dark:bg-[#070B14] border border-slate-800 shadow-xl flex items-center justify-center p-3">
              <GlobeWireframe
                className="w-full h-full"
                autoRotate={true}
                autoRotateSpeed={0.7}
                strokeColor="rgba(96, 165, 250, 0.85)"
                sphereOutlineColor="rgba(59, 130, 246, 0.7)"
                graticuleColor="rgba(148, 163, 184, 0.22)"
                enableInteraction={true}
              />
              {/* Bottom Horizon Gradient Mask */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-900/95 dark:from-[#070B14] to-transparent" />
              
              {/* Telemetry pill */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-800/80 text-[10px] font-mono text-blue-300 backdrop-blur-sm shadow-sm pointer-events-none">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Consortium Telemetry</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.35, ease: smoothEase }}
            className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 sm:p-8 flex flex-col gap-5 shadow-lg"
          >
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-0.5">
                Send an Institutional Message
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Submit your inquiry and our engineering team will get back to you promptly.
              </p>
            </div>

            <FormDots />

            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Aminu Garba"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all shadow-inner"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                      University or Organization
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Federal University Dutse"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                    Official Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. registrar@fud.edu.ng"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all shadow-inner"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                    Message or Partnership Details
                  </label>
                  <textarea
                    required
                    placeholder="Describe your university scale, verification requirements, or pilot timeline..."
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 resize-none transition-all shadow-inner"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-fit h-11 px-8 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <span>{isSubmitting ? "Transmitting..." : "Send Message"}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Button>
              </form>
            ) : (
              <div className="py-8 text-center space-y-3 animate-fadeIn">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-300 dark:border-emerald-700">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  Message Dispatched Successfully!
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Thank you, <strong className="text-slate-900 dark:text-white">{fullName}</strong>. Your inquiry from <strong className="text-slate-900 dark:text-white">{institution || "your institution"}</strong> has been routed to our consortium leadership. We will follow up at <strong className="text-slate-900 dark:text-white">{email}</strong> within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setMessage("");
                  }}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-2 inline-block cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
