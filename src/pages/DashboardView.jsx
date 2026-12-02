import React, { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Megaphone,
  PackageSearch,
  PlusCircle,
  Search,
  ArrowRight,
  MapPin,
  Calendar,
  X,
  MessageSquare,
  Share2,
  Tv,
  Trash2,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  PackageCheck,
  Rows3,
  GalleryHorizontalEnd,
  ExternalLink,
  Images,
  LogIn,
} from "lucide-react";
import { LanguageContext } from "../context/LanguageContext";
import { AppContext } from "../context/AppContext";
import { supabase } from "../supabaseClient";
import { parseItemImages } from "../utils/itemImages";

function DashboardLargeCard({
  item,
  index,
  total,
  isMs,
  t,
  currentUser,
  isAdminOrSuperAdmin,
  onContact,
  onSelect,
  onDelete,
}) {
  const isLost = item.type === "lost";
  const isFound = item.type === "found";
  const isInfo = item.type === "info";
  const currentUserId = currentUser ? currentUser.id : null;
  const images = parseItemImages(item.image);
  const [imgIdx, setImgIdx] = useState(0);
  const safeImgIdx = images.length > 0 ? imgIdx % images.length : 0;
  const activeImage = images[safeImgIdx] || null;

  const accentColor = isLost ? "#EF4444" : isFound ? "#10B981" : "#3B82F6";
  const placeholderGradient = isLost
    ? "linear-gradient(135deg, rgba(239, 68, 68, 0.16) 0%, rgba(244, 63, 94, 0.05) 100%)"
    : isFound
      ? "linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(6, 182, 212, 0.05) 100%)"
      : "linear-gradient(135deg, rgba(59, 130, 246, 0.16) 0%, rgba(99, 102, 241, 0.05) 100%)";

  const PlaceholderIcon = isLost
    ? AlertCircle
    : isFound
      ? PackageCheck
      : Megaphone;

  const displayTitle =
    item.title && item.title.trim()
      ? item.title
      : `${t("defaultInfoTitle")} (${item.date || "-"})`;

  const displayLocation =
    item.location && item.location.trim()
      ? item.location
      : t("defaultLocation");

  const shareToWhatsApp = () => {
    const text = `*${displayTitle}*\n📍 ${displayLocation}\n📅 ${item.date || "-"}\n\n${item.description || ""}\n\n${window.location.origin}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <article
      className="dashboard-large-card"
      style={{ borderTop: `4px solid ${accentColor}` }}
    >
      {/* BAHAGIAN GAMBAR BESAR (SATU-SATU, SOKONG PELBAGAI GAMBAR) */}
      {activeImage ? (
        <div>
          <div
            className="dashboard-large-media"
            onClick={() => onSelect(item, safeImgIdx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(item, safeImgIdx);
              }
            }}
            aria-label={
              isMs
                ? `Besarkan gambar ${displayTitle}`
                : `Enlarge image ${displayTitle}`
            }
          >
            <img
              src={activeImage}
              alt=""
              aria-hidden="true"
              className="dashboard-large-media-bg"
            />
            <img
              src={activeImage}
              alt={displayTitle}
              className="dashboard-large-media-img"
              loading="lazy"
            />

            <div className="dashboard-large-overlay-top">
              <span
                className={`badge ${
                  isLost ? "badge-lost" : isFound ? "badge-found" : "badge-info"
                }`}
                style={{
                  backdropFilter: "blur(10px)",
                  background: isLost
                    ? "rgba(239, 68, 68, 0.9)"
                    : isFound
                      ? "rgba(16, 185, 129, 0.9)"
                      : "rgba(59, 130, 246, 0.9)",
                  color: "#FFFFFF",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
                  fontSize: "0.78rem",
                  padding: "0.3rem 0.8rem",
                }}
              >
                {isLost
                  ? t("badgeLost")
                  : isFound
                    ? t("badgeFound")
                    : t("badgeInfo")}
              </span>

              <div
                style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}
              >
                {images.length > 1 && (
                  <span className="dashboard-large-counter">
                    <Images size={13} />
                    {safeImgIdx + 1} / {images.length}
                  </span>
                )}
                <span className="dashboard-large-counter">
                  {index + 1} / {total}
                </span>
                <button
                  type="button"
                  className="dashboard-large-zoom-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(item, safeImgIdx);
                  }}
                  title={isMs ? "Besarkan paparan" : "Enlarge view"}
                >
                  <Maximize2 size={14} />
                  <span>{isMs ? "Besarkan" : "Zoom"}</span>
                </button>
              </div>
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="dashboard-img-arrow dashboard-img-arrow--left"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgIdx(
                      (prev) => (prev - 1 + images.length) % images.length,
                    );
                  }}
                  aria-label={isMs ? "Gambar sebelum" : "Previous image"}
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  className="dashboard-img-arrow dashboard-img-arrow--right"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgIdx((prev) => (prev + 1) % images.length);
                  }}
                  aria-label={isMs ? "Gambar seterusnya" : "Next image"}
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="dashboard-img-thumbs">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${item.id}-thumb-${idx}`}
                  type="button"
                  className={`dashboard-img-thumb-btn ${
                    idx === safeImgIdx ? "is-active" : ""
                  }`}
                  onClick={() => setImgIdx(idx)}
                  aria-label={`${isMs ? "Gambar" : "Image"} ${idx + 1}`}
                >
                  <img src={imgUrl} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div
          className="dashboard-large-placeholder"
          style={{ background: placeholderGradient }}
        >
          <div className="dashboard-large-overlay-top">
            <span
              className={`badge ${
                isLost ? "badge-lost" : isFound ? "badge-found" : "badge-info"
              }`}
              style={{ fontSize: "0.78rem", padding: "0.28rem 0.75rem" }}
            >
              {isLost
                ? t("badgeLost")
                : isFound
                  ? t("badgeFound")
                  : t("badgeInfo")}
            </span>
            <span className="dashboard-large-counter">
              {index + 1} / {total}
            </span>
          </div>

          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "var(--surface)",
              border: `1px solid ${accentColor}45`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 6px 18px rgba(0, 0, 0, 0.14)",
            }}
          >
            <PlaceholderIcon size={26} color={accentColor} />
          </div>
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "var(--text-muted)",
              letterSpacing: "0.02em",
            }}
          >
            {isLost
              ? isMs
                ? "Laporan Barang Hilang"
                : "Lost Item Report"
              : isFound
                ? isMs
                  ? "Laporan Barang Dijumpai"
                  : "Found Item Report"
                : isMs
                  ? "Hebahan Rasmi Proton Institute"
                  : "Official Proton Institute Announcement"}
          </span>
        </div>
      )}

      {/* BUTIRAN LENGKAP KAD */}
      <div className="dashboard-large-body">
        <h3 className="dashboard-large-title">{displayTitle}</h3>

        <div className="dashboard-large-meta">
          <span className="dashboard-meta-pill">
            <MapPin size={15} style={{ color: accentColor, flexShrink: 0 }} />
            <span>{displayLocation}</span>
          </span>
          {item.date && (
            <span className="dashboard-meta-pill">
              <Calendar size={14} style={{ flexShrink: 0 }} />
              <span>{item.date}</span>
            </span>
          )}
        </div>

        <p className="dashboard-large-desc">{item.description || "-"}</p>

        <div className="dashboard-large-actions">
          <div className="dashboard-large-actions-group">
            <button
              type="button"
              className="btn-primary"
              onClick={shareToWhatsApp}
              style={{
                padding: "0.52rem 0.95rem",
                fontSize: "0.84rem",
                fontWeight: 600,
                borderRadius: "0.6rem",
                background: "rgba(37, 211, 102, 0.14)",
                color: "#25D366",
                border: "1px solid rgba(37, 211, 102, 0.35)",
              }}
            >
              <Share2 size={15} />
              <span>WhatsApp</span>
            </button>

            {!isInfo &&
              item.created_by &&
              (!currentUserId || item.created_by !== currentUserId) && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    if (onContact) onContact(item.created_by, displayTitle);
                    else alert(t("messagingComingSoon"));
                  }}
                  style={{
                    padding: "0.52rem 1rem",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    borderRadius: "0.6rem",
                  }}
                >
                  <MessageSquare size={15} />
                  <span>{t("contactReporter")}</span>
                </button>
              )}
          </div>

          <div className="dashboard-large-actions-group">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onSelect(item, safeImgIdx)}
              style={{
                padding: "0.52rem 0.95rem",
                fontSize: "0.84rem",
                fontWeight: 600,
                borderRadius: "0.6rem",
                background: "var(--surface)",
                color: "var(--text-main)",
                border: "1px solid var(--border)",
              }}
            >
              <Maximize2 size={15} />
              <span>{isMs ? "Lihat Penuh" : "Full View"}</span>
            </button>

            {isAdminOrSuperAdmin &&
              item.created_by !== currentUser?.id &&
              item.status !== "resolved" && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onDelete(item.id)}
                  style={{
                    padding: "0.52rem 0.95rem",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    borderRadius: "0.6rem",
                    background: "rgba(239, 68, 68, 0.14)",
                    color: "#EF4444",
                    border: "1px solid rgba(239, 68, 68, 0.35)",
                  }}
                >
                  <Trash2 size={15} />
                  <span>{t("deleteBtn")}</span>
                </button>
              )}
          </div>
        </div>
      </div>
    </article>
  );
}

function DashboardSectionFeed({
  items,
  scrollMode,
  isMs,
  t,
  currentUser,
  isAdminOrSuperAdmin,
  onContact,
  onSelect,
  onDelete,
}) {
  const scrollerRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const safeActiveSlide = items.length
    ? Math.min(activeSlide, items.length - 1)
    : 0;

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || !el.clientWidth) return;
    const gap = 20;
    const step = el.clientWidth + gap;
    const idx = Math.round(el.scrollLeft / step);
    const clamped = Math.max(0, Math.min(items.length - 1, idx));
    if (clamped !== activeSlide) setActiveSlide(clamped);
  };

  const scrollToSlide = (targetIdx) => {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(items.length - 1, targetIdx));
    const gap = 20;
    el.scrollTo({
      left: clamped * (el.clientWidth + gap),
      behavior: "smooth",
    });
    setActiveSlide(clamped);
  };

  if (scrollMode === "horizontal") {
    return (
      <div className="dashboard-carousel-wrap">
        <div
          ref={scrollerRef}
          className="dashboard-feed-horizontal"
          onScroll={handleScroll}
        >
          {items.map((item, idx) => (
            <DashboardLargeCard
              key={item.id}
              item={item}
              index={idx}
              total={items.length}
              isMs={isMs}
              t={t}
              currentUser={currentUser}
              isAdminOrSuperAdmin={isAdminOrSuperAdmin}
              onContact={onContact}
              onSelect={onSelect}
              onDelete={onDelete}
            />
          ))}
        </div>

        {items.length > 1 && (
          <div className="dashboard-carousel-nav">
            <button
              type="button"
              className="dashboard-carousel-btn"
              onClick={() => scrollToSlide(safeActiveSlide - 1)}
              disabled={safeActiveSlide <= 0}
            >
              <ChevronLeft size={16} />
              <span>{isMs ? "Sebelum" : "Previous"}</span>
            </button>

            <div className="dashboard-carousel-dots">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`dashboard-carousel-dot ${
                    idx === safeActiveSlide ? "is-active" : ""
                  }`}
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`${isMs ? "Paparan" : "Item"} ${idx + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              className="dashboard-carousel-btn"
              onClick={() => scrollToSlide(safeActiveSlide + 1)}
              disabled={safeActiveSlide >= items.length - 1}
            >
              <span>{isMs ? "Seterusnya" : "Next"}</span>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="dashboard-feed-vertical">
      {items.map((item, idx) => (
        <DashboardLargeCard
          key={item.id}
          item={item}
          index={idx}
          total={items.length}
          isMs={isMs}
          t={t}
          currentUser={currentUser}
          isAdminOrSuperAdmin={isAdminOrSuperAdmin}
          onContact={onContact}
          onSelect={onSelect}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export function DashboardView({ onContact, currentUser }) {
  const { lang, t } = useContext(LanguageContext);
  const { requireAuth, goToLogin } = useContext(AppContext) || {};
  const navigate = useNavigate();
  const isMs = lang === "ms";
  const isGuest = !currentUser;

  const normalizedRole = currentUser?.role
    ? currentUser.role.toLowerCase().replace(/\s+/g, "")
    : "";
  const isAdminOrSuperAdmin =
    normalizedRole === "admin" || normalizedRole === "superadmin";

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sectionTab, setSectionTab] = useState("all"); // 'all' | 'info' | 'reports'
  const [reportFilter, setReportFilter] = useState("all"); // 'all' | 'lost' | 'found'
  const [scrollMode, setScrollMode] = useState("vertical"); // 'vertical' | 'horizontal'
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalImageIndex, setModalImageIndex] = useState(0);

  const selectedItemImages = selectedItem
    ? parseItemImages(selectedItem.image)
    : [];
  const safeModalImgIdx =
    selectedItemImages.length > 0
      ? modalImageIndex % selectedItemImages.length
      : 0;
  const activeModalImage = selectedItemImages[safeModalImgIdx] || null;

  const openFullView = (item, startImageIdx = 0) => {
    setSelectedItem(item);
    setModalImageIndex(startImageIdx);
  };

  useEffect(() => {
    if (!selectedItem) return undefined;
    const totalImgs = parseItemImages(selectedItem.image).length;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSelectedItem(null);
      } else if (totalImgs > 1 && e.key === "ArrowRight") {
        setModalImageIndex((prev) => (prev + 1) % totalImgs);
      } else if (totalImgs > 1 && e.key === "ArrowLeft") {
        setModalImageIndex((prev) => (prev - 1 + totalImgs) % totalImgs);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem]);

  useEffect(() => {
    if (isGuest && sectionTab !== "info") {
      setSectionTab("info");
    }
  }, [isGuest, sectionTab]);

  useEffect(() => {
    let active = true;

    async function loadDashboardItems(showLoading = false) {
      try {
        if (showLoading) setLoading(true);

        if (isGuest) {
          // Mod Tetamu (sebelum log masuk): hanya paparkan Pengumuman / Maklumat sahaja
          const infoRes = await supabase
            .from("items")
            .select("*")
            .neq("status", "deleted")
            .neq("status", "resolved")
            .eq("type", "info")
            .order("created_at", { ascending: false })
            .limit(30);

          if (infoRes.error) throw infoRes.error;
          if (active && infoRes.data) {
            setItems(infoRes.data);
          }
        } else {
          const [infoRes, reportRes] = await Promise.all([
            supabase
              .from("items")
              .select("*")
              .neq("status", "deleted")
              .neq("status", "resolved")
              .eq("type", "info")
              .order("created_at", { ascending: false })
              .limit(30),
            supabase
              .from("items")
              .select("*")
              .neq("status", "deleted")
              .neq("status", "resolved")
              .neq("type", "info")
              .order("created_at", { ascending: false })
              .limit(40),
          ]);

          if (infoRes.error) throw infoRes.error;
          if (reportRes.error) throw reportRes.error;

          if (active && infoRes.data && reportRes.data) {
            setItems([...infoRes.data, ...reportRes.data]);
          }
        }
      } catch (error) {
        console.error("Error fetching items:", error.message);
      } finally {
        if (active && showLoading) setLoading(false);
      }
    }

    loadDashboardItems(true);

    const channel = supabase
      .channel(`dashboard_items_changes_${isGuest ? "guest" : "auth"}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "items" },
        () => {
          loadDashboardItems(false);
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [isGuest]);

  async function fetchItems(showLoading = false) {
    try {
      if (showLoading) setLoading(true);

      if (isGuest) {
        const infoRes = await supabase
          .from("items")
          .select("*")
          .neq("status", "deleted")
          .neq("status", "resolved")
          .eq("type", "info")
          .order("created_at", { ascending: false })
          .limit(30);
        if (infoRes.error) throw infoRes.error;
        if (infoRes.data) setItems(infoRes.data);
      } else {
        const [infoRes, reportRes] = await Promise.all([
          supabase
            .from("items")
            .select("*")
            .neq("status", "deleted")
            .neq("status", "resolved")
            .eq("type", "info")
            .order("created_at", { ascending: false })
            .limit(30),
          supabase
            .from("items")
            .select("*")
            .neq("status", "deleted")
            .neq("status", "resolved")
            .neq("type", "info")
            .order("created_at", { ascending: false })
            .limit(40),
        ]);

        if (infoRes.error) throw infoRes.error;
        if (reportRes.error) throw reportRes.error;

        if (infoRes.data && reportRes.data) {
          setItems([...infoRes.data, ...reportRes.data]);
        }
      }
    } catch (error) {
      console.error("Error fetching items:", error.message);
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  const handleDelete = async (itemId) => {
    if (
      window.confirm(
        t("confirmDelete") || "Are you sure you want to delete this item?",
      )
    ) {
      try {
        const { error } = await supabase
          .from("items")
          .update({ status: "deleted" })
          .eq("id", itemId);
        if (error) throw error;
        if (selectedItem?.id === itemId) setSelectedItem(null);
        alert(t("alertSuccessDelete") || "Successfully deleted!");
        fetchItems();
      } catch (err) {
        alert((t("alertFailedDelete") || "Failed to delete: ") + err.message);
      }
    }
  };

  const infoItems = items.filter((item) => item.type === "info");
  const allReportItems = items.filter((item) => item.type !== "info");
  const filteredReportItems = allReportItems.filter((item) =>
    reportFilter === "all" ? true : item.type === reportFilter,
  );

  const userName =
    currentUser?.name ||
    currentUser?.username ||
    (isMs ? "Warga Proton Institute" : "Campus Member");

  const showInfoSection =
    isGuest || sectionTab === "all" || sectionTab === "info";
  const showReportsSection =
    !isGuest && (sectionTab === "all" || sectionTab === "reports");

  return (
    <div className="page-bg-common bg-dashboard">
      <div className="dashboard-shell">
        {/* 1. BANNER ATAS (PINTASAN MOD TV UNTUK ADMIN / SAPAAN UNTUK PENGGUNA BIASA) */}
        {isAdminOrSuperAdmin ? (
          <div
            className="glass-panel"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              padding: "0.9rem 1.15rem",
              borderLeft: "4px solid var(--primary)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <Tv size={20} style={{ color: "var(--primary)", flexShrink: 0 }} />
              <div>
                <div
                  style={{
                    fontSize: "0.94rem",
                    fontWeight: 700,
                    color: "var(--text-main)",
                  }}
                >
                  {isMs
                    ? "Mod Paparan TV / Monitor"
                    : "TV / Monitor Display Mode"}
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  {isMs
                    ? "Paparan skrin penuh dengan tulisan & gambar besar, auto-putar dan kemas kini masa nyata."
                    : "Fullscreen view with large text & images, auto-rotating pages and real-time updates."}
                </div>
              </div>
            </div>
            <button
              className="btn-primary"
              onClick={() => window.open("/tv", "_blank", "noopener")}
              style={{
                padding: "0.55rem 1rem",
                fontSize: "0.85rem",
                fontWeight: 600,
                borderRadius: "0.65rem",
              }}
            >
              <Tv size={16} />
              <span>{isMs ? "Buka Mod TV" : "Open TV Mode"}</span>
            </button>
          </div>
        ) : (
          <div
            className="glass-panel"
            style={{
              padding: "1.35rem 1.5rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              borderLeft: "4px solid var(--primary)",
            }}
          >
            <div style={{ flex: "1 1 320px" }}>
              {isGuest && (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    padding: "0.2rem 0.65rem",
                    borderRadius: "999px",
                    background: "rgba(99, 102, 241, 0.14)",
                    color: "var(--primary)",
                    border: "1px solid rgba(99, 102, 241, 0.3)",
                    marginBottom: "0.45rem",
                  }}
                >
                  {t("guestModeBadge")}
                </span>
              )}
              <h1
                style={{
                  fontSize: "1.35rem",
                  fontWeight: 700,
                  color: "var(--text-main)",
                  marginBottom: "0.2rem",
                }}
              >
                {isGuest
                  ? t("guestWelcomeTitle")
                  : isMs
                    ? `Selamat Kembali, ${userName} 👋`
                    : `Welcome Back, ${userName} 👋`}
              </h1>
              <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
                {isGuest ? t("guestWelcomeDesc") : t("welcomeBack")}
              </p>
            </div>

            <div
              className="dashboard-hero-actions"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.65rem",
                width: "100%",
                maxWidth: "420px",
              }}
            >
              {isGuest ? (
                <button
                  className="btn-primary"
                  onClick={() => {
                    if (goToLogin) goToLogin();
                    else if (requireAuth) requireAuth("/home");
                  }}
                  style={{
                    flex: "1 1 180px",
                    padding: "0.65rem 1rem",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    borderRadius: "0.65rem",
                  }}
                >
                  <LogIn size={17} />
                  <span>{t("loginBtn")}</span>
                </button>
              ) : (
                <button
                  className="btn-primary"
                  onClick={() => navigate("/add")}
                  style={{
                    flex: "1 1 160px",
                    padding: "0.65rem 1rem",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    borderRadius: "0.65rem",
                  }}
                >
                  <PlusCircle size={17} />
                  <span>
                    {isMs
                      ? "Lapor Barang Hilang / Jumpa"
                      : "Report Lost / Found"}
                  </span>
                </button>
              )}

              <button
                className="btn-primary"
                onClick={() => navigate("/search")}
                style={{
                  flex: "1 1 130px",
                  padding: "0.65rem 1rem",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  borderRadius: "0.65rem",
                  background: "var(--surface)",
                  color: "var(--text-main)",
                  border: "1px solid var(--border)",
                }}
              >
                <Search size={17} />
                <span>
                  {isGuest
                    ? isMs
                      ? "Cari Pengumuman"
                      : "Search Announcements"
                    : t("searchItems")}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* 2. BAR KAWALAN PAPARAN BESAR SATU-SATU & MOD SKROL */}
        <div className="glass-panel dashboard-control-bar">
          <div className="dashboard-tab-group">
            {!isGuest && (
              <button
                type="button"
                className={`dashboard-tab-btn ${sectionTab === "all" ? "is-active" : ""}`}
                onClick={() => setSectionTab("all")}
              >
                <span>{t("all")}</span>
                <span className="dashboard-tab-count">
                  {infoItems.length + allReportItems.length}
                </span>
              </button>
            )}
            <button
              type="button"
              className={`dashboard-tab-btn ${isGuest || sectionTab === "info" ? "is-active" : ""}`}
              onClick={() => setSectionTab("info")}
            >
              <Megaphone size={15} />
              <span>{t("infoOnly")}</span>
              <span className="dashboard-tab-count">{infoItems.length}</span>
            </button>
            {!isGuest && (
              <button
                type="button"
                className={`dashboard-tab-btn ${sectionTab === "reports" ? "is-active" : ""}`}
                onClick={() => setSectionTab("reports")}
              >
                <PackageSearch size={15} />
                <span>{t("recentlyReported")}</span>
                <span className="dashboard-tab-count">
                  {allReportItems.length}
                </span>
              </button>
            )}
          </div>

          <div
            className="dashboard-mode-switch"
            role="group"
            aria-label={isMs ? "Mod Skrol Paparan" : "Scroll Display Mode"}
          >
            <button
              type="button"
              className={`dashboard-mode-btn ${scrollMode === "vertical" ? "is-active" : ""}`}
              onClick={() => setScrollMode("vertical")}
              title={isMs ? "Skrol ke bawah satu-satu" : "Scroll down one-by-one"}
            >
              <Rows3 size={15} />
              <span>{isMs ? "Skrol Bawah" : "Vertical"}</span>
            </button>
            <button
              type="button"
              className={`dashboard-mode-btn ${scrollMode === "horizontal" ? "is-active" : ""}`}
              onClick={() => setScrollMode("horizontal")}
              title={isMs ? "Skrol ke sisi satu-satu" : "Scroll sideways one-by-one"}
            >
              <GalleryHorizontalEnd size={15} />
              <span>{isMs ? "Skrol Sisi" : "Horizontal"}</span>
            </button>
          </div>
        </div>

        {/* 3. KANDUNGAN UTAMA (PAPARAN SATU-SATU BESAR & BOLEH SKROL) */}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
            {[1, 2].map((i) => (
              <div
                key={i}
                className="glass-panel"
                style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}
              >
                <div
                  className="skeleton"
                  style={{ width: "240px", height: "24px" }}
                />
                <div
                  className="skeleton"
                  style={{ width: "100%", height: "380px", borderRadius: "1rem" }}
                />
                <div
                  className="skeleton"
                  style={{ width: "65%", height: "26px" }}
                />
                <div
                  className="skeleton"
                  style={{ width: "100%", height: "54px" }}
                />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* SEKSYEN 1: MAKLUMAT & PENGUMUMAN KOLEJ */}
            {showInfoSection && (
              <section
                id="section-info"
                className="glass-panel"
                style={{ padding: "1.35rem 1.45rem" }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    marginBottom: "1.15rem",
                    paddingBottom: "0.8rem",
                    borderBottom: "1px solid var(--glass-border)",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}
                  >
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "0.65rem",
                        background: "rgba(59, 130, 246, 0.14)",
                        color: "#3B82F6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Megaphone size={19} />
                    </div>
                    <h2
                      style={{
                        fontSize: "1.12rem",
                        fontWeight: 700,
                        color: "var(--text-main)",
                      }}
                    >
                      {t("infoOnly")}
                    </h2>
                    <span
                      style={{
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        padding: "0.18rem 0.6rem",
                        borderRadius: "999px",
                        background: "rgba(59, 130, 246, 0.14)",
                        color: "#3B82F6",
                      }}
                    >
                      {infoItems.length}
                    </span>
                  </div>

                  <button
                    onClick={() => navigate("/search")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      fontSize: "0.84rem",
                      fontWeight: 600,
                      color: "var(--primary)",
                      cursor: "pointer",
                    }}
                  >
                    <span>{isMs ? "Lihat Semua" : "View All"}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>

                {infoItems.length > 0 ? (
                  <DashboardSectionFeed
                    items={infoItems}
                    scrollMode={scrollMode}
                    isMs={isMs}
                    t={t}
                    currentUser={currentUser}
                    isAdminOrSuperAdmin={isAdminOrSuperAdmin}
                    onContact={onContact}
                    onSelect={openFullView}
                    onDelete={handleDelete}
                  />
                ) : (
                  <div
                    style={{
                      padding: "2.5rem",
                      textAlign: "center",
                      background: "var(--surface)",
                      borderRadius: "0.85rem",
                      border: "1px dashed var(--border)",
                    }}
                  >
                    <div
                      className="floating-icon"
                      style={{
                        fontSize: "2.35rem",
                        marginBottom: "0.5rem",
                        opacity: 0.6,
                      }}
                    >
                      📭
                    </div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                      {t("noInfoYet")}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* SEKSYEN 2: LAPORAN BARANG TERKINI */}
            {showReportsSection && (
              <section
                id="section-reports"
                className="glass-panel"
                style={{ padding: "1.35rem 1.45rem" }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.85rem",
                    marginBottom: "1.15rem",
                    paddingBottom: "0.8rem",
                    borderBottom: "1px solid var(--glass-border)",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}
                  >
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "0.65rem",
                        background: "rgba(99, 102, 241, 0.14)",
                        color: "var(--primary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <PackageSearch size={19} />
                    </div>
                    <h2
                      style={{
                        fontSize: "1.12rem",
                        fontWeight: 700,
                        color: "var(--text-main)",
                      }}
                    >
                      {t("recentlyReported")}
                    </h2>
                    <span
                      style={{
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        padding: "0.18rem 0.6rem",
                        borderRadius: "999px",
                        background: "rgba(99, 102, 241, 0.14)",
                        color: "var(--primary)",
                      }}
                    >
                      {filteredReportItems.length}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        background: "var(--surface)",
                        padding: "0.22rem",
                        borderRadius: "0.6rem",
                        border: "1px solid var(--border)",
                        gap: "0.2rem",
                      }}
                    >
                      {[
                        { id: "all", label: t("all") },
                        { id: "lost", label: `🔴 ${t("badgeLost")}` },
                        { id: "found", label: `🟢 ${t("badgeFound")}` },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setReportFilter(tab.id)}
                          style={{
                            padding: "0.32rem 0.78rem",
                            borderRadius: "0.45rem",
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            background:
                              reportFilter === tab.id
                                ? "var(--primary)"
                                : "transparent",
                            color:
                              reportFilter === tab.id
                                ? "#FFFFFF"
                                : "var(--text-muted)",
                            transition: "all 0.15s ease",
                          }}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => navigate("/search")}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        color: "var(--primary)",
                        cursor: "pointer",
                        marginLeft: "0.35rem",
                      }}
                    >
                      <span>{isMs ? "Lihat Semua" : "View All"}</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                {filteredReportItems.length > 0 ? (
                  <DashboardSectionFeed
                    items={filteredReportItems}
                    scrollMode={scrollMode}
                    isMs={isMs}
                    t={t}
                    currentUser={currentUser}
                    isAdminOrSuperAdmin={isAdminOrSuperAdmin}
                    onContact={onContact}
                    onSelect={openFullView}
                    onDelete={handleDelete}
                  />
                ) : (
                  <div
                    style={{
                      padding: "2.5rem",
                      textAlign: "center",
                      background: "var(--surface)",
                      borderRadius: "0.85rem",
                      border: "1px dashed var(--border)",
                    }}
                  >
                    <div
                      className="floating-icon"
                      style={{
                        fontSize: "2.35rem",
                        marginBottom: "0.5rem",
                        opacity: 0.6,
                      }}
                    >
                      🔍
                    </div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                      {t("noReportsYet")}
                    </p>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>

      {/* 4. MODAL PRATONTON PENUH BESAR (LARGE LIGHTBOX MODAL - PORTAL KE BODY) */}
      {selectedItem &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setSelectedItem(null)}
            style={{
              position: "fixed",
              inset: 0,
              width: "100vw",
              height: "100dvh",
              background: "rgba(0, 0, 0, 0.78)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
              zIndex: 99999,
            }}
          >
            <div
              className="glass-panel modal-bounce"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: "960px",
                maxHeight: "92dvh",
                overflowY: "auto",
                border: "1px solid var(--border)",
              }}
            >
              {activeModalImage && (
                <div>
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      background: "#020617",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minHeight: "280px",
                      maxHeight: "74vh",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={activeModalImage}
                      alt={selectedItem.title}
                      style={{
                        width: "100%",
                        maxHeight: "74vh",
                        objectFit: "contain",
                        display: "block",
                      }}
                    />

                    {selectedItemImages.length > 1 && (
                      <>
                        <span
                          className="dashboard-large-counter"
                          style={{
                            position: "absolute",
                            top: "0.9rem",
                            left: "0.9rem",
                          }}
                        >
                          <Images size={14} />
                          {safeModalImgIdx + 1} / {selectedItemImages.length}
                        </span>
                        <button
                          type="button"
                          className="dashboard-img-arrow dashboard-img-arrow--left"
                          onClick={() =>
                            setModalImageIndex(
                              (prev) =>
                                (prev - 1 + selectedItemImages.length) %
                                selectedItemImages.length,
                            )
                          }
                          aria-label={isMs ? "Gambar sebelum" : "Previous image"}
                        >
                          <ChevronLeft size={24} />
                        </button>
                        <button
                          type="button"
                          className="dashboard-img-arrow dashboard-img-arrow--right"
                          onClick={() =>
                            setModalImageIndex(
                              (prev) => (prev + 1) % selectedItemImages.length,
                            )
                          }
                          aria-label={isMs ? "Gambar seterusnya" : "Next image"}
                        >
                          <ChevronRight size={24} />
                        </button>
                      </>
                    )}

                    <a
                      href={activeModalImage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dashboard-large-zoom-btn"
                      style={{
                        position: "absolute",
                        bottom: "0.9rem",
                        right: "0.9rem",
                        textDecoration: "none",
                      }}
                    >
                      <ExternalLink size={14} />
                      <span>{isMs ? "Buka Gambar Asal" : "Open Original"}</span>
                    </a>
                  </div>

                  {selectedItemImages.length > 1 && (
                    <div className="dashboard-img-thumbs">
                      {selectedItemImages.map((imgUrl, idx) => (
                        <button
                          key={`modal-thumb-${idx}`}
                          type="button"
                          className={`dashboard-img-thumb-btn ${
                            idx === safeModalImgIdx ? "is-active" : ""
                          }`}
                          onClick={() => setModalImageIndex(idx)}
                          aria-label={`${isMs ? "Gambar" : "Image"} ${idx + 1}`}
                        >
                          <img src={imgUrl} alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div style={{ padding: "1.45rem 1.65rem" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    marginBottom: "0.85rem",
                  }}
                >
                  <div>
                    <span
                      className={`badge ${
                        selectedItem.type === "lost"
                          ? "badge-lost"
                          : selectedItem.type === "found"
                            ? "badge-found"
                            : "badge-info"
                      }`}
                      style={{ marginBottom: "0.45rem" }}
                    >
                      {selectedItem.type === "lost"
                        ? t("badgeLost")
                        : selectedItem.type === "found"
                          ? t("badgeFound")
                          : t("badgeInfo")}
                    </span>
                    <h3
                      style={{
                        fontSize: "1.35rem",
                        fontWeight: 700,
                        color: "var(--text-main)",
                      }}
                    >
                      {selectedItem.title && selectedItem.title.trim()
                        ? selectedItem.title
                        : `${t("defaultInfoTitle")} (${selectedItem.date || "-"})`}
                    </h3>
                  </div>

                  <button
                    onClick={() => setSelectedItem(null)}
                    style={{
                      padding: "0.42rem",
                      borderRadius: "0.55rem",
                      background: "var(--surface)",
                      color: "var(--text-muted)",
                      border: "1px solid var(--border)",
                    }}
                    aria-label={isMs ? "Tutup" : "Close"}
                  >
                    <X size={20} />
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "1rem",
                    fontSize: "0.86rem",
                    color: "var(--text-muted)",
                    marginBottom: "1rem",
                    paddingBottom: "0.8rem",
                    borderBottom: "1px solid var(--glass-border)",
                  }}
                >
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.35rem",
                    }}
                  >
                    <MapPin size={15} style={{ color: "var(--primary)" }} />
                    {selectedItem.location && selectedItem.location.trim()
                      ? selectedItem.location
                      : t("defaultLocation")}
                  </span>
                  {selectedItem.date && (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <Calendar size={15} />
                      {selectedItem.date}
                    </span>
                  )}
                </div>

                <p
                  style={{
                    fontSize: "0.98rem",
                    lineHeight: 1.65,
                    color: "var(--text-main)",
                    marginBottom: "1.4rem",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {selectedItem.description || "-"}
                </p>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.65rem",
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    className="btn-primary"
                    onClick={() => {
                      const title =
                        selectedItem.title && selectedItem.title.trim()
                          ? selectedItem.title
                          : `${t("defaultInfoTitle")} (${selectedItem.date || "-"})`;
                      const loc =
                        selectedItem.location && selectedItem.location.trim()
                          ? selectedItem.location
                          : t("defaultLocation");
                      const text = `*${title}*\n📍 ${loc}\n📅 ${selectedItem.date || "-"}\n\n${selectedItem.description || ""}\n\n${window.location.origin}`;
                      window.open(
                        `https://wa.me/?text=${encodeURIComponent(text)}`,
                        "_blank",
                        "noopener,noreferrer",
                      );
                    }}
                    style={{
                      background: "rgba(37, 211, 102, 0.12)",
                      color: "#25D366",
                      border: "1px solid rgba(37, 211, 102, 0.35)",
                    }}
                  >
                    <Share2 size={16} />
                    <span>WhatsApp</span>
                  </button>

                  {selectedItem.type !== "info" &&
                    selectedItem.created_by &&
                    (!currentUser?.id ||
                      selectedItem.created_by !== currentUser.id) && (
                      <button
                        className="btn-primary"
                        onClick={() => {
                          const targetUser = selectedItem.created_by;
                          const targetTitle = selectedItem.title;
                          setSelectedItem(null);
                          if (onContact) onContact(targetUser, targetTitle);
                        }}
                      >
                        <MessageSquare size={16} />
                        <span>{t("contactReporter")}</span>
                      </button>
                    )}

                  {isAdminOrSuperAdmin &&
                    selectedItem.created_by !== currentUser?.id &&
                    selectedItem.status !== "resolved" && (
                      <button
                        className="btn-primary"
                        onClick={() => handleDelete(selectedItem.id)}
                        style={{
                          background: "rgba(239, 68, 68, 0.15)",
                          color: "#EF4444",
                          border: "1px solid rgba(239, 68, 68, 0.35)",
                        }}
                      >
                        <Trash2 size={16} />
                        <span>{t("deleteBtn")}</span>
                      </button>
                    )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
