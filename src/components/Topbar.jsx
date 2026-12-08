import React, { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Bell,
  LogOut,
  Menu,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Info,
  Sun,
  Moon,
  LogIn,
  Globe,
} from "lucide-react";
import { LanguageContext } from "../context/LanguageContext";
import { AppContext } from "../context/AppContext";
import { useTheme } from "../context/ThemeContext";

export function Topbar({
  sidebarOpen,
  setSidebarOpen,
  searchQuery,
  setSearchQuery,
  showNotifications,
  setShowNotifications,
  setShowLogoutModal,
}) {
  const { lang, setLang, t } = useContext(LanguageContext);
  const {
    user,
    isAuthenticated,
    goToLogin,
    hasUnreadNotifications,
    setLastSeenNotifTime,
    notifications,
    setActiveChatUser,
  } = useContext(AppContext);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [avatarUrl, setAvatarUrl] = React.useState(user?.avatar_url);

  React.useEffect(() => {
    setAvatarUrl(user?.avatar_url);
  }, [user?.avatar_url]);

  React.useEffect(() => {
    const handleAvatarUpdate = (e) => setAvatarUrl(e.detail);
    window.addEventListener("avatarUpdated", handleAvatarUpdate);
    return () =>
      window.removeEventListener("avatarUpdated", handleAvatarUpdate);
  }, []);

  const isSearchActive = location.pathname.startsWith("/search");

  return (
    <header className="topbar">
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            color: "var(--text-muted)",
            display: "flex",
            alignItems: "center",
            padding: "0.25rem",
          }}
          title="Toggle Sidebar"
        >
          <Menu size={24} />
        </button>
        {location.pathname === "/home" && (
          <div style={{ marginLeft: "0.25rem", minWidth: 0 }}>
            <h1
              className="topbar-title"
              style={{
                fontSize: "1.15rem",
                fontWeight: 700,
                margin: 0,
                lineHeight: 1.15,
                color: "var(--text-main)",
              }}
            >
              Dashboard Proton Institute
            </h1>
            <p
              className="topbar-subtitle"
              style={{
                color: "var(--text-muted)",
                fontSize: "0.75rem",
                margin: "0.2rem 0 0 0",
              }}
            >
              {isAuthenticated && user ? t("welcomeBack") : t("guestTopbarSub")}
            </p>
          </div>
        )}
        {isSearchActive ? (
          <div
            className="topbar-search hide-on-mobile"
            style={{ position: "relative" }}
          >
            <Search
              size={18}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
              }}
            />
            <input
              type="text"
              className="input-field"
              placeholder={t("searchAnything")}
              style={{ paddingLeft: "40px" }}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
            />
          </div>
        ) : null}
      </div>

      <div
        className="topbar-right-gap"
        style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}
      >
        <button
          onClick={() => setLang(lang === "ms" ? "en" : "ms")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
            padding: "0.35rem 0.65rem",
            borderRadius: "0.5rem",
            background: "var(--surface)",
            color: "var(--text-main)",
            border: "1px solid var(--border)",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
          title={t("languageSettings")}
        >
          <Globe size={14} style={{ color: "var(--primary)" }} />
          <span>{lang === "ms" ? "BM" : "EN"}</span>
        </button>

        <button
          style={{
            color: "var(--text-muted)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0.35rem",
            borderRadius: "0.5rem",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            transition: "transform 0.2s ease",
          }}
          onClick={toggleTheme}
          title={
            theme === "dark" ? t("switchToLightMode") : t("switchToDarkMode")
          }
        >
          {theme === "dark" ? (
            <Sun size={22} style={{ color: "#F59E0B" }} />
          ) : (
            <Moon size={22} style={{ color: "#6366F1" }} />
          )}
        </button>

        {isAuthenticated && user ? (
          <>
            <div style={{ position: "relative" }}>
              <button
                style={{ position: "relative", color: "var(--text-muted)" }}
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications && user?.id) {
                    const now = Date.now();
                    setLastSeenNotifTime(now);
                    localStorage.setItem(
                      "lastSeenNotifTime_" + user.id,
                      now.toString(),
                    );
                  }
                }}
              >
                <Bell size={24} />
            {hasUnreadNotifications && (
              <span
                className="notif-pulse"
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: "10px",
                  height: "10px",
                  background: "#EF4444",
                  borderRadius: "50%",
                }}
              ></span>
            )}
          </button>
          {showNotifications && (
            <div
              className="glass-panel dropdown-slide-in topbar-notifications-dropdown"
              style={{
                position: "absolute",
                top: "110%",
                zIndex: 999,
                padding: "0",
                overflow: "hidden",
                boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
              }}
            >
              <div
                style={{
                  padding: "1rem 1.25rem",
                  borderBottom: "1px solid var(--border)",
                  fontWeight: 700,
                  fontSize: "1rem",
                  color: "var(--text-main)",
                }}
              >
                {t("notifications")}
              </div>
              <div style={{ maxHeight: "320px", overflowY: "auto" }}>
                {notifications.length > 0 ? (
                  notifications.map((item, idx) => (
                    <div
                      key={`${item.notifType}-${item.id}`}
                      style={{
                        padding: "0.875rem 1.25rem",
                        borderBottom:
                          idx < notifications.length - 1
                            ? "1px solid var(--border)"
                            : "none",
                        display: "flex",
                        gap: "0.75rem",
                        alignItems: "flex-start",
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        if (item.notifType === "message") {
                          setActiveChatUser({
                            id: item.sender_id,
                            name: item.sender_name,
                            preview: item.content,
                          });
                          navigate("/messages");
                        } else {
                          navigate("/home");
                        }
                        setShowNotifications(false);
                      }}
                    >
                      {item.notifType === "message" ? (
                        <MessageSquare
                          size={18}
                          style={{
                            color: "#4F46E5",
                            marginTop: "2px",
                            flexShrink: 0,
                          }}
                        />
                      ) : item.type === "lost" ? (
                        <AlertCircle
                          size={18}
                          style={{
                            color: "#EF4444",
                            marginTop: "2px",
                            flexShrink: 0,
                          }}
                        />
                      ) : item.type === "found" ? (
                        <CheckCircle
                          size={18}
                          style={{
                            color: "#10B981",
                            marginTop: "2px",
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        <Info
                          size={18}
                          style={{
                            color: "#3B82F6",
                            marginTop: "2px",
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <div>
                        {item.notifType === "message" ? (
                          <>
                            <p
                              style={{
                                fontWeight: 600,
                                fontSize: "0.875rem",
                                color: "var(--text-main)",
                                marginBottom: "0.25rem",
                              }}
                            >
                              {t("messageFrom")} {item.sender_name}
                            </p>
                            <p
                              style={{
                                fontSize: "0.8rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              {(item.content || "").substring(0, 40)}
                              {(item.content || "").length > 40 ? "..." : ""}
                            </p>
                          </>
                        ) : (
                          <>
                            <p
                              style={{
                                fontWeight: 600,
                                fontSize: "0.875rem",
                                color: "var(--text-main)",
                                marginBottom: "0.25rem",
                                textTransform: "capitalize",
                              }}
                            >
                              {item.title}
                            </p>
                            <p
                              style={{
                                fontSize: "0.8rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              {item.message}
                            </p>
                          </>
                        )}
                        <span
                          style={{
                            fontSize: "0.7rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          {t("justNow")}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div
                    style={{
                      padding: "1rem",
                      textAlign: "center",
                      color: "var(--text-muted)",
                      fontSize: "0.875rem",
                    }}
                  >
                    {t("noNewNotifications")}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <button
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            color: "#EF4444",
            padding: "0.4rem",
            borderRadius: "0.5rem",
            border: "1px solid #EF4444",
            fontSize: "0.8rem",
            fontWeight: 500,
          }}
          onClick={() => setShowLogoutModal(true)}
        >
          <LogOut size={16} />{" "}
          <span className="hide-on-mobile">{t("logout")}</span>
        </button>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            cursor: "pointer",
          }}
          onClick={() => navigate("/profile")}
        >
          <img
            src={
              avatarUrl ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "User")}&background=4F46E5&color=fff`
            }
            alt="User"
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              objectFit: "cover",
            }}
          />
          <div
            className="hide-on-mobile"
            style={{ display: "flex", flexDirection: "column" }}
          >
            <span style={{ fontWeight: 600, fontSize: "0.875rem" }}>
              {user?.name || "User"}
            </span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              {(() => {
                const roleKey = user?.role
                  ? String(user.role).toLowerCase().replace(/\s+/g, "")
                  : "";
                if (roleKey === "superadmin") return "Super Admin";
                if (roleKey === "admin") return "Admin";
                return t("normalUser");
              })()}
            </span>
          </div>
        </div>
          </>
        ) : (
          <button
            className="btn-primary"
            onClick={() => goToLogin && goToLogin()}
            style={{
              padding: "0.45rem 0.95rem",
              fontSize: "0.82rem",
              fontWeight: 600,
              borderRadius: "0.55rem",
              whiteSpace: "nowrap",
            }}
          >
            <LogIn size={16} />
            <span>{t("loginBtn")}</span>
          </button>
        )}
      </div>
    </header>
  );
}
