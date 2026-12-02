import React, { useState, useContext, useEffect, useRef } from "react";
import {
  UploadCloud,
  X,
  Plus,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Images,
} from "lucide-react";
import { LanguageContext } from "../context/LanguageContext";
import { AppContext } from "../context/AppContext";
import {
  supabase,
  uploadImageToStorage,
  insertItemWithFallback,
} from "../supabaseClient";
import { serializeItemImages } from "../utils/itemImages";

const MAX_PHOTOS = 10;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB setiap gambar

export function AddItemView({ onSuccess }) {
  const { lang, t } = useContext(LanguageContext);
  const { user: contextUser } = useContext(AppContext);
  const isMs = lang === "ms";

  const normalizedRole = contextUser?.role
    ? contextUser.role.toLowerCase().replace(/\s+/g, "")
    : "";
  const isAdminOrSuperAdmin =
    normalizedRole === "admin" || normalizedRole === "superadmin";

  const [type, setType] = useState("lost");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [photos, setPhotos] = useState([]); // [{ id, file, previewUrl }]
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  // Pastikan pengguna biasa tidak boleh berada dalam mod 'info' (Pengumuman)
  useEffect(() => {
    if (!isAdminOrSuperAdmin && type === "info") {
      setType("lost");
    }
  }, [isAdminOrSuperAdmin, type]);

  // Bersihkan semua URL pratonton bila komponen ditutup
  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => {
        if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
      });
    };
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
    // Reset input supaya fail yang sama boleh dipilih semula jika perlu
    e.target.value = "";
  };

  const handleFiles = (fileList) => {
    const incoming = Array.from(fileList);
    const remainingSlots = MAX_PHOTOS - photos.length;

    if (remainingSlots <= 0) {
      alert(
        isMs
          ? `Maksimum ${MAX_PHOTOS} gambar sahaja dibenarkan bagi setiap laporan.`
          : `Maximum of ${MAX_PHOTOS} images allowed per report.`,
      );
      return;
    }

    const validEntries = [];
    let skippedInvalid = false;
    let skippedSize = false;
    let skippedLimit = false;

    for (const file of incoming) {
      if (validEntries.length >= remainingSlots) {
        skippedLimit = true;
        break;
      }
      if (!file.type.startsWith("image/")) {
        skippedInvalid = true;
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        skippedSize = true;
        continue;
      }
      validEntries.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (skippedInvalid) alert(t("alertInvalidFile"));
    if (skippedSize) alert(t("alertFileSize"));
    if (skippedLimit) {
      alert(
        isMs
          ? `Hanya ${MAX_PHOTOS} gambar pertama diterima (had maksimum ${MAX_PHOTOS} gambar).`
          : `Only up to ${MAX_PHOTOS} images can be attached.`,
      );
    }

    if (validEntries.length > 0) {
      setPhotos((prev) => [...prev, ...validEntries]);
    }
  };

  const removePhoto = (photoId) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === photoId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== photoId);
    });
  };

  const clearAllPhotos = () => {
    photos.forEach((p) => {
      if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
    });
    setPhotos([]);
  };

  const movePhoto = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Sekatan ketat: hanya Admin / Super Admin boleh buat pengumuman (info)
    if (type === "info" && !isAdminOrSuperAdmin) {
      alert(
        isMs
          ? "Hanya Admin atau Super Admin sahaja dibenarkan membuat pengumuman / maklumat kolej."
          : "Only Admin or Super Admin is allowed to post announcements / college information.",
      );
      setType("lost");
      return;
    }

    if (type !== "info") {
      if (!title || !date || !location) {
        alert(t("alertFillRequired"));
        return;
      }
    } else {
      if (!date || !description) {
        alert(t("alertFillInfo"));
        return;
      }
    }

    const finalTitle =
      type === "info" ? t("defaultInfoTitle") + " (" + date + ")" : title;
    const finalLocation = type === "info" ? t("defaultLocation") : location;

    setLoading(true);
    setUploadStatus("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const activeUser = user || contextUser;

      // Sahkan peranan sebenar di pangkalan data jika cuba hantar pengumuman
      if (type === "info" && activeUser?.id) {
        const { data: profileCheck } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", activeUser.id)
          .single();
        const dbRole = profileCheck?.role
          ? profileCheck.role.toLowerCase().replace(/\s+/g, "")
          : normalizedRole;
        if (dbRole !== "admin" && dbRole !== "superadmin") {
          throw new Error(
            isMs
              ? "Akses ditolak: Hanya Admin atau Super Admin boleh membuat pengumuman."
              : "Access denied: Only Admin or Super Admin can post announcements.",
          );
        }
      }

      const uploadedUrls = [];
      for (let i = 0; i < photos.length; i += 1) {
        const currentPhoto = photos[i].file;
        setUploadStatus(
          isMs
            ? `Memuat naik gambar ${i + 1} / ${photos.length}...`
            : `Uploading image ${i + 1} / ${photos.length}...`,
        );

        const fileExt = currentPhoto.name.split(".").pop() || "jpg";
        const fileName = `${Date.now()}-${i}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { publicUrl, error: uploadError } = await uploadImageToStorage(
          fileName,
          currentPhoto,
          "item-images",
        );

        if (uploadError) {
          throw new Error(
            (t("alertFailedUpload") || "Gagal memuat naik gambar: ") +
              uploadError.message,
          );
        }

        if (publicUrl) uploadedUrls.push(publicUrl);
      }

      setUploadStatus(isMs ? "Menyimpan laporan..." : "Saving report...");
      const serializedImage = serializeItemImages(uploadedUrls);

      const { error } = await insertItemWithFallback({
        title: finalTitle,
        type,
        location: finalLocation,
        date,
        description,
        image: serializedImage,
        status: "open",
        created_by: activeUser ? activeUser.id : null,
      });

      if (error) throw error;

      // Hantar notifikasi emel
      const baseUrl = import.meta.env.VITE_API_URL || "";
      try {
        await fetch(`${baseUrl}/api/notify-new-item`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: finalTitle,
            type,
            location: finalLocation,
            date,
            description,
            reporterEmail: activeUser?.email,
            origin: window.location.origin,
          }),
        });
      } catch (err) {
        console.error("Gagal menghantar notifikasi e-mel:", err);
      }

      alert(t("alertSuccessAdd"));
      if (onSuccess) onSuccess();
    } catch (error) {
      alert(t("alertFailedAdd") + error.message);
    } finally {
      setLoading(false);
      setUploadStatus("");
    }
  };

  return (
    <div className="page-bg-common bg-add-item">
      <div
        style={{
          maxWidth: "680px",
          margin: "0 auto",
          padding: "clamp(1rem, 4vw, 2rem)",
        }}
        className="glass-panel"
      >
        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: 700,
            marginBottom: "1.5rem",
          }}
        >
          {isAdminOrSuperAdmin
            ? t("reportTitle")
            : isMs
              ? "Lapor Barang Hilang / Dijumpai"
              : "Report Lost / Found Item"}
        </h1>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
        >
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontWeight: 500,
              }}
            >
              {t("reportTypeField")}
            </label>
            <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
              <label
                style={{
                  flex: "1 1 160px",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.55rem",
                  padding: "0.95rem 1rem",
                  border: `1.5px solid ${type === "lost" ? "#EF4444" : "var(--border)"}`,
                  background:
                    type === "lost" ? "rgba(239, 68, 68, 0.08)" : "transparent",
                  borderRadius: "0.65rem",
                  cursor: "pointer",
                  fontWeight: type === "lost" ? 600 : 500,
                  transition: "all 0.18s ease",
                }}
              >
                <input
                  type="radio"
                  name="type"
                  value="lost"
                  checked={type === "lost"}
                  onChange={() => setType("lost")}
                />{" "}
                {t("typeLost")}
              </label>

              <label
                style={{
                  flex: "1 1 160px",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.55rem",
                  padding: "0.95rem 1rem",
                  border: `1.5px solid ${type === "found" ? "#10B981" : "var(--border)"}`,
                  background:
                    type === "found"
                      ? "rgba(16, 185, 129, 0.08)"
                      : "transparent",
                  borderRadius: "0.65rem",
                  cursor: "pointer",
                  fontWeight: type === "found" ? 600 : 500,
                  transition: "all 0.18s ease",
                }}
              >
                <input
                  type="radio"
                  name="type"
                  value="found"
                  checked={type === "found"}
                  onChange={() => setType("found")}
                />{" "}
                {t("typeFound")}
              </label>

              {isAdminOrSuperAdmin && (
                <label
                  style={{
                    flex: "1 1 180px",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.55rem",
                    padding: "0.95rem 1rem",
                    border: `1.5px solid ${type === "info" ? "#3B82F6" : "var(--border)"}`,
                    background:
                      type === "info"
                        ? "rgba(59, 130, 246, 0.09)"
                        : "transparent",
                    borderRadius: "0.65rem",
                    cursor: "pointer",
                    fontWeight: type === "info" ? 600 : 500,
                    transition: "all 0.18s ease",
                  }}
                >
                  <input
                    type="radio"
                    name="type"
                    value="info"
                    checked={type === "info"}
                    onChange={() => setType("info")}
                  />
                  <span style={{ flex: 1 }}>{t("typeInfo")}</span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.2rem",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      padding: "0.15rem 0.45rem",
                      borderRadius: "999px",
                      background: "rgba(59, 130, 246, 0.16)",
                      color: "#3B82F6",
                    }}
                  >
                    <ShieldCheck size={11} />
                    Admin
                  </span>
                </label>
              )}
            </div>
          </div>

          {type !== "info" && (
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontWeight: 500,
                }}
              >
                {t("itemName")}
              </label>
              <input
                type="text"
                className="input-field"
                placeholder={t("itemNamePlaceholder")}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
          )}

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 200px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontWeight: 500,
                }}
              >
                {t("date")}
              </label>
              <input
                type="date"
                className="input-field"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            {type !== "info" && (
              <div style={{ flex: "1 1 200px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontWeight: 500,
                  }}
                >
                  {t("location")}
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder={t("locationPlaceholder")}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            )}
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontWeight: 500,
              }}
            >
              {t("description")}
            </label>
            <textarea
              className="input-field"
              rows="4"
              placeholder={t("descriptionPlaceholder")}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          {/* MUAT NAIK PELBAGAI GAMBAR (MULTIPLE IMAGES) */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.5rem",
                marginBottom: "0.55rem",
              }}
            >
              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  fontWeight: 500,
                }}
              >
                <Images size={17} style={{ color: "var(--primary)" }} />
                <span>
                  {t("photo")} ({photos.length}/{MAX_PHOTOS})
                </span>
              </label>

              {photos.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllPhotos}
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: "#EF4444",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  {isMs ? "Padam Semua Gambar" : "Clear All Photos"}
                </button>
              )}
            </div>

            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${dragActive ? "var(--primary)" : "var(--border)"}`,
                borderRadius: "0.75rem",
                padding: photos.length > 0 ? "1.15rem" : "1.85rem 1.25rem",
                textAlign: "center",
                color: dragActive ? "var(--primary)" : "var(--text-muted)",
                backgroundColor: dragActive
                  ? "rgba(79, 70, 229, 0.1)"
                  : "rgba(15, 23, 42, 0.04)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              <input
                ref={fileInputRef}
                id="photo-upload"
                type="file"
                accept="image/*"
                multiple
                onChange={handleChange}
                style={{ display: "none" }}
              />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.4rem",
                }}
              >
                {photos.length > 0 ? (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.45rem",
                      color: "var(--primary)",
                      fontWeight: 600,
                      fontSize: "0.9rem",
                    }}
                  >
                    <Plus size={18} />
                    <span>
                      {isMs
                        ? "Tambah lagi gambar (boleh pilih lebih daripada satu)"
                        : "Add more images (you can select multiple files)"}
                    </span>
                  </div>
                ) : (
                  <>
                    <UploadCloud
                      size={32}
                      style={{ color: "var(--primary)", opacity: 0.85 }}
                    />
                    <p
                      style={{
                        fontWeight: 600,
                        color: "var(--text-main)",
                        fontSize: "0.92rem",
                      }}
                    >
                      {t("photoUpload")}
                    </p>
                    <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {isMs
                        ? `Boleh pilih lebih daripada 1 gambar (maksimum ${MAX_PHOTOS} gambar, 5MB setiap satu)`
                        : `You can upload multiple images (up to ${MAX_PHOTOS} images, max 5MB each)`}
                    </p>
                  </>
                )}
              </div>
            </div>

            {photos.length > 0 && (
              <div className="multi-photo-grid">
                {photos.map((photoItem, idx) => (
                  <div key={photoItem.id} className="multi-photo-tile">
                    <img
                      src={photoItem.previewUrl}
                      alt={photoItem.file.name}
                      className="multi-photo-thumb"
                    />
                    <span className="multi-photo-badge">
                      {idx === 0
                        ? isMs
                          ? "1 • Utama"
                          : "1 • Cover"
                        : `#${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      className="multi-photo-remove"
                      onClick={() => removePhoto(photoItem.id)}
                      title={isMs ? "Buang gambar" : "Remove image"}
                      aria-label={isMs ? "Buang gambar" : "Remove image"}
                    >
                      <X size={14} />
                    </button>

                    {photos.length > 1 && (
                      <div className="multi-photo-reorder">
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, -1)}
                          disabled={idx === 0}
                          title={isMs ? "Alih ke kiri" : "Move left"}
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, 1)}
                          disabled={idx === photos.length - 1}
                          title={isMs ? "Alih ke kanan" : "Move right"}
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{
              width: "100%",
              padding: "1rem",
              fontSize: "1rem",
              opacity: loading ? 0.75 : 1,
            }}
          >
            {loading ? uploadStatus || t("saving") : t("submitReport")}
          </button>
        </form>
      </div>
    </div>
  );
}
