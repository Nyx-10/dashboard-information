import React, { useState, useContext, useEffect } from "react";
import { Search } from "lucide-react";
import { LanguageContext } from "../context/LanguageContext";
import { ItemCard } from "../components/ItemCard";
import { supabase } from "../supabaseClient";

export function SearchView({ query, setQuery, onContact, currentUser }) {
  const { lang, t } = useContext(LanguageContext);
  const isMs = lang === "ms";
  const isGuest = !currentUser;
  const [filter, setFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isGuest && (filter === "lost" || filter === "found")) {
      setFilter("info");
    }
  }, [isGuest, filter]);

  useEffect(() => {
    let active = true;

    async function loadItems(showLoading = false) {
      try {
        if (showLoading) setLoading(true);
        let req = supabase
          .from("items")
          .select("*")
          .neq("status", "deleted")
          .neq("status", "resolved");

        // Sebelum log masuk (Mod Tetamu): hanya paparkan Pengumuman / Maklumat sahaja
        if (isGuest) {
          req = req.eq("type", "info");
        }

        const { data, error } = await req.order("created_at", {
          ascending: false,
        });

        if (error) throw error;
        if (active && data) setItems(data);
      } catch (error) {
        console.error("Error fetching items:", error.message);
      } finally {
        if (active && showLoading) setLoading(false);
      }
    }

    loadItems(true);

    const channel = supabase
      .channel(`search_items_changes_${isGuest ? "guest" : "auth"}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "items" },
        () => {
          loadItems(false);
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
      let req = supabase
        .from("items")
        .select("*")
        .neq("status", "deleted")
        .neq("status", "resolved");

      if (isGuest) {
        req = req.eq("type", "info");
      }

      const { data, error } = await req.order("created_at", {
        ascending: false,
      });

      if (error) throw error;
      if (data) setItems(data);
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
        alert(t("alertSuccessDelete") || "Successfully deleted!");
        fetchItems();
      } catch (err) {
        alert((t("alertFailedDelete") || "Failed to delete: ") + err.message);
      }
    }
  };

  const filtered = items.filter((item) => {
    const queryStr = query ? query.toLowerCase() : "";
    const dynamicTitle =
      item.type === "info"
        ? `${t("defaultInfoTitle")} (${item.date})`
        : item.title;
    const dynamicLocation =
      item.type === "info" ? t("defaultLocation") : item.location;
    const matchesQuery =
      dynamicTitle.toLowerCase().includes(queryStr) ||
      (item.description && item.description.toLowerCase().includes(queryStr)) ||
      (dynamicLocation && dynamicLocation.toLowerCase().includes(queryStr));

    let typeMatches = false;
    if (isGuest) typeMatches = item.type === "info";
    else if (filter === "all") typeMatches = true;
    else if (filter === "lost" && item.type === "lost") typeMatches = true;
    else if (filter === "found" && item.type === "found") typeMatches = true;
    else if (filter === "info" && item.type === "info") typeMatches = true;

    let dateMatches = false;
    if (!dateFilter) dateMatches = true;
    else if (item.date === dateFilter) dateMatches = true;

    return matchesQuery && typeMatches && dateMatches;
  });

  return (
    <div className="page-bg-common bg-search">
      <h1
        style={{
          fontSize: "clamp(1.4rem, 4vw, 2rem)",
          fontWeight: 700,
          marginBottom: "1rem",
        }}
      >
        {t("searchResults")}
      </h1>

      {/* Mobile-friendly full-width search input */}
      <div
        style={{
          position: "relative",
          marginBottom: "1rem",
        }}
      >
        <Search
          size={18}
          style={{
            position: "absolute",
            left: "14px",
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--text-muted)",
          }}
        />
        <input
          type="text"
          className="input-field"
          placeholder={t("searchAnything")}
          value={query || ""}
          onChange={(e) => setQuery && setQuery(e.target.value)}
          style={{
            paddingLeft: "42px",
            borderRadius: "0.75rem",
          }}
        />
      </div>

      <div
        className="search-filter-bar"
        style={{
          display: "flex",
          gap: "0.65rem",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        {!isGuest && (
          <>
            <button
              className="btn-primary"
              style={{
                background:
                  filter === "lost" ? "var(--primary)" : "var(--surface)",
                color: filter === "lost" ? "#fff" : "var(--text-main)",
                border:
                  filter === "lost"
                    ? "1px solid var(--primary)"
                    : "1px solid var(--border)",
              }}
              onClick={() => setFilter("lost")}
            >
              {t("lostItems")}
            </button>
            <button
              className="btn-primary"
              style={{
                background:
                  filter === "found" ? "var(--primary)" : "var(--surface)",
                color: filter === "found" ? "#fff" : "var(--text-main)",
                border:
                  filter === "found"
                    ? "1px solid var(--primary)"
                    : "1px solid var(--border)",
              }}
              onClick={() => setFilter("found")}
            >
              {t("foundItems")}
            </button>
          </>
        )}
        <button
          className="btn-primary"
          style={{
            background:
              isGuest || filter === "info"
                ? "var(--primary)"
                : "var(--surface)",
            color:
              isGuest || filter === "info" ? "#fff" : "var(--text-main)",
            border:
              isGuest || filter === "info"
                ? "1px solid var(--primary)"
                : "1px solid var(--border)",
          }}
          onClick={() => setFilter("info")}
        >
          {isGuest
            ? isMs
              ? "Pengumuman & Maklumat"
              : "Announcements & Info"
            : t("recentlyInfo")}
        </button>
        {!isGuest && filter !== "all" && (
          <button
            className="btn-primary"
            style={{
              background: "transparent",
              color: "#EF4444",
              border: "1px solid #EF4444",
            }}
            onClick={() => setFilter("all")}
          >
            {t("all")}
          </button>
        )}

        <input
          type="date"
          className="search-date-input"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "0.5rem",
            border: "1px solid var(--border)",
            background: "var(--surface)",
            color: "var(--text-main)",
            marginLeft: "auto",
            outline: "none",
          }}
        />
      </div>

      {loading ? (
        <div className="grid-cards" style={{ gap: "0.75rem" }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: "250px", width: "100%" }}
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "5rem 2rem",
            color: "var(--text-muted)",
            background: "var(--surface)",
            borderRadius: "1rem",
            border: "1px dashed var(--border)",
          }}
        >
          <div
            className="floating-icon"
            style={{ display: "inline-block", marginBottom: "1rem" }}
          >
            <Search size={48} style={{ opacity: 0.5 }} />
          </div>
          <h3>{t("noItemsFound")}</h3>
        </div>
      ) : (
        <div className="grid-cards">
          {filtered.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onContact={onContact}
              currentUser={currentUser}
              onDelete={
                (currentUser?.role === "admin" ||
                  currentUser?.role === "superadmin") &&
                item.created_by !== currentUser?.id
                  ? handleDelete
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
