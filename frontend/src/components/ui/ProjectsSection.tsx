import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { fetchProjects } from "../../api";
import { projects as staticProjects } from "../../data";

import {
  ArrowUpRight,
  MapPin,
  Scaling,
  Home,
  Sparkles,
  QrCode,
  X,
  ExternalLink,
  BadgeCheck,
} from "lucide-react";

interface Project {
  id?: string;
  _id?: string;
  slug?: string;
  title: string;
  location: string;
  area?: string;
  imageUrl?: string;
  imageAlt?: string;
  googleMapsUrl?: string;
  buttonText?: string;
}

export default function ProjectsSection() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>(() =>
    Array.isArray(staticProjects) && staticProjects.length > 0
      ? (staticProjects as unknown as Project[])
      : [],
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedQrProject, setSelectedQrProject] = useState<Project | null>(
    null,
  );

  // Fetch projects from API with static fallback
  useEffect(() => {
    let isMounted = true;

    const loadProjects = async () => {
      try {
        setError("");

        const res = await fetchProjects();

        if (!isMounted) return;

        const apiProjects = Array.isArray(res?.data) ? res.data : [];

        if (apiProjects.length > 0) {
          setProjects(apiProjects);
        }
      } catch (err) {
        console.warn(
          "Unable to fetch projects from API, falling back to static projects:",
          err,
        );

        if (isMounted) {
          setProjects((prev) =>
            prev.length > 0 ? prev : (staticProjects as unknown as Project[]),
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  // Project CTA text
  const getProjectButtonText = (project: Project): string => {
    const title = project.title.toLowerCase();

    if (title.includes("govindraj nagari")) {
      return "View Govindraj Nagari Project";
    }

    if (title.includes("amrutsiddhi")) {
      return "View Amrutsiddhi Project";
    }

    if (title.includes("oasis") || title.includes("vatika")) {
      return "View Oasis-Vatika Shirul Project";
    }

    return project.buttonText || `View ${project.title} Project`;
  };

  // Generate project slug
  const generateProjectSlug = (project: Project): string => {
    if (project.slug?.trim()) {
      return project.slug.trim().replace(/^\/|\/$/g, "");
    }

    const title = project.title.toLowerCase().trim();

    if (title.includes("govindraj nagari")) {
      return "govindraj-nagari-plots-wardha-road-nagpur";
    }

    if (title.includes("amrutsiddhi")) {
      return "amrutsiddhi-residential-plots-nagpur";
    }

    if (title.includes("oasis") || title.includes("vatika")) {
      return "oasis-vatika-shirul-residential-plots-nagpur";
    }

    return title.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  };

  // Navigate to project details
  const handleProjectClick = (project: Project) => {
    const slug = generateProjectSlug(project);

    if (!slug) {
      console.error("Unable to generate project slug:", project);
      return;
    }

    navigate(`/projects/${slug}/`);
  };

  return (
    <section
      id="projects-section"
      className="w-full py-12 sm:py-16 lg:py-20 bg-cream text-ink overflow-hidden"
    >
      <div className="w-full max-w-[1350px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 xl:px-20">
        {/* SECTION HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{
            duration: 0.9,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-col items-center text-center gap-4 sm:gap-5 mb-10 sm:mb-14 lg:mb-20"
        >
          <span className="font-sans text-[11px] sm:text-[14px] font-bold text-gold-dark uppercase tracking-[0.2em] sm:tracking-[0.24em] inline-flex items-center justify-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>OUR DEVELOPMENTS</span>
          </span>

          <h2 className="font-serif text-[28px] leading-tight sm:text-4xl md:text-5xl text-ink font-bold tracking-tight max-w-3xl px-2">
            Residential Plot Projects{" "}
            <span className="text-gold-dark font-semibold">in Nagpur</span>
          </h2>

          <p className="font-sans text-center text-sm sm:text-base md:text-lg text-ink-soft/80 font-medium max-w-3xl leading-relaxed px-2">
            Discover residential plot projects in Nagpur by Aryans Buildcon.
            Explore our developments, project locations, layout details and
            available amenities to help you find a suitable plot for your future
            home.
          </p>
        </motion.div>

        {/* LOADING STATE */}
        {loading && projects.length === 0 && (
          <div className="py-16 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-10 h-10 border-4 border-gold/30 border-t-gold rounded-full animate-spin" />
            </div>

            <p className="text-ink-soft font-medium">Loading projects...</p>
          </div>
        )}

        {/* ERROR STATE */}
        {!loading && error && projects.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-red-600 font-medium">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 px-6 py-2 rounded-full bg-black text-white hover:bg-gold hover:text-black transition-all"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && projects.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-ink-soft font-medium">
              No projects available at the moment.
            </p>
          </div>
        )}

        {/* PROJECTS GRID */}
        {projects.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:gap-8 md:gap-12 lg:gap-16">
            {projects.map((project, idx) => {
              const projectId = project.id || project._id;

              return (
                <motion.article
                  key={projectId || idx}
                  initial={{ opacity: 0, y: 45 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{
                    once: true,
                    margin: "-60px",
                  }}
                  transition={{
                    duration: 0.85,
                    delay: idx * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => handleProjectClick(project)}
                  className="group relative cursor-pointer rounded-2xl sm:rounded-[1.75rem] overflow-hidden border border-ink/10 bg-white transition-all duration-500 hover:border-gold/50 hover:shadow-[0_28px_70px_rgba(13,11,8,0.16)]"
                >
                  {/* PROJECT IMAGE */}
                  <div className="relative h-[400px] min-[300px]:h-[420px] sm:h-[320px] md:h-[360px] lg:h-[380px] w-full overflow-hidden bg-black">
                    <img
                      src={project.imageUrl || "/placeholder-project.jpg"}
                      alt={project.imageAlt || project.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* IMAGE GRADIENT */}
                    <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/50 via-black/35 to-black/80 pointer-events-none" />

                    {/* TOP ACTIONS */}
                    <div className="absolute top-3 left-3 right-3 sm:top-5 sm:left-5 sm:right-5 z-20 flex items-center justify-between gap-2">
                      {/* SANCTION BADGE */}
                      <div className="bg-gold text-cream px-3 py-2 rounded-full font-sans text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                        <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>NATP Sanctioned</span>
                      </div>

                      {/* QR BUTTON */}
                      {project.googleMapsUrl && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedQrProject(project);
                          }}
                          className="bg-white/95 hover:bg-gold text-ink px-3 py-2 rounded-full font-sans text-[10px] font-semibold uppercase tracking-wider shadow-lg flex items-center gap-1.5 transition-all duration-300 cursor-pointer shrink-0"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Map</span>
                        </button>
                      )}
                    </div>

                    {/* PROJECT DETAILS OVERLAY */}
                    <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6 md:p-8 space-y-3 sm:space-y-4">
                      {/* PROJECT NAME */}
                      <h3 className="font-serif text-[26px] leading-[1.12] sm:text-3xl md:text-4xl lg:text-[2.6rem] text-white font-bold break-words">
                        {project.title}
                      </h3>

                      {/* LOCATION */}
                      <div className="flex items-start gap-2 min-w-0">
                        <MapPin className="w-4 h-4 text-gold-light shrink-0 mt-0.5" />

                        <span className="font-sans text-xs sm:text-sm md:text-base text-white/90 font-medium tracking-wide leading-relaxed break-words">
                          {project.location}
                        </span>
                      </div>

                      {/* GOLD DIVIDER */}
                      <div className="w-12 h-px bg-gold-light/70" />

                      {/* PROJECT AREA AND TYPE */}
                      <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-3">
                        <div className="flex items-center gap-2 text-white/90">
                          <Scaling className="w-4 h-4 text-gold-light shrink-0" />

                          <span className="font-sans text-xs sm:text-[13px] md:text-sm font-medium">
                            {project.area || "Plot sizes on request"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-white/90">
                          <Home className="w-4 h-4 text-gold-light shrink-0" />

                          <span className="font-sans text-xs sm:text-[13px] md:text-sm font-medium">
                            Residential Layout
                          </span>
                        </div>
                      </div>

                      {/* VIEW PROJECT CTA */}
                      <div className="pt-2 sm:pt-3">
                        <span className="inline-flex items-center gap-2 font-sans text-[10px] sm:text-xs md:text-[13px] font-semibold uppercase tracking-wider text-gold-light group-hover:text-white group-hover:gap-3 transition-all duration-300">
                          {getProjectButtonText(project)}

                          <ArrowUpRight className="w-4 h-4 shrink-0" />
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* QR CODE MODAL */}
      {selectedQrProject && selectedQrProject.googleMapsUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setSelectedQrProject(null)}
        >
          <div
            className="bg-cream border border-ink/15 rounded-2xl sm:rounded-3xl p-5 sm:p-8 max-w-sm w-full max-h-[90dvh] overflow-y-auto space-y-5 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => setSelectedQrProject(null)}
              aria-label="Close QR code modal"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 text-ink/60 hover:text-ink bg-black/5 hover:bg-black/10 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* MODAL HEADER */}
            <div className="text-center space-y-2 pt-3">
              <span className="font-sans text-[10px] sm:text-[11px] font-semibold text-gold-dark uppercase tracking-[0.2em] block">
                Google Location Map QR
              </span>

              <h3 className="font-serif text-xl sm:text-2xl font-light text-ink leading-tight">
                {selectedQrProject.title}
              </h3>

              <p className="font-sans text-xs sm:text-sm text-ink-soft leading-relaxed">
                {selectedQrProject.location}
              </p>
            </div>

            {/* QR CODE */}
            <div className="bg-white p-4 rounded-2xl border border-black/10 shadow-sm flex justify-center">
              <QRCodeSVG
                value={selectedQrProject.googleMapsUrl}
                size={180}
                bgColor="#ffffff"
                fgColor="#14110d"
                level="H"
                className="max-w-full h-auto"
              />
            </div>

            {/* GOOGLE MAPS LINK */}
            <div className="space-y-3 pt-1">
              <p className="font-sans text-xs sm:text-sm text-ink-soft text-center font-light leading-relaxed">
                Scan with your phone camera to open Google Maps navigation to{" "}
                {selectedQrProject.title}.
              </p>

              <a
                href={selectedQrProject.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 bg-black hover:bg-gold text-gold-light hover:text-black font-sans text-xs sm:text-sm font-medium uppercase tracking-wider rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
