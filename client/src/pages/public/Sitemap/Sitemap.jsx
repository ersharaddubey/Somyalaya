import React from "react";

const routeGroups = [
  {
    key: "public",
    title: "Public",
    base: "no auth required",
    color: "#d3a15a",
    routes: [
      ["/", "Home"],
      ["/about", "About"],
      ["/contact", "Contact"],
      ["/network", "Network"],
      ["/admin-info", "Admin info"],
      ["/blueprint", "Blueprint"],
      ["/blueprint/:roomName", "Blueprint — room"],
      ["/material-lab", "Material lab"],
      ["/palette-staging", "Palette staging"],
      ["/all-materials", "All materials"],
      ["/designers", "Our designers"],
      ["/designers/:id", "Designer profile"],
      ["/portfolio/:category", "Portfolio"],
      ["/portfolio/:category/:subCategory", "Portfolio — sub"],
      ["/Discover", "Discover"],
      ["/inspiration/:slug", "Curated designs"],
      ["/decor-store", "Decor store"],
      ["/decor-store/:slug", "Product detail"],
      ["/decor-store/cart", "Cart"],
      ["/decor-store/checkout", "Checkout"],
      ["/decor-store/order-success", "Order success"],
      ["/login", "Login"],
      ["/register", "Register"],
      ["/privacy-policy", "Privacy policy"],
      ["/terms", "Terms & conditions"],
      ["/refund-policy", "Refund policy"],
      ["/designer-payout", "Designer payout"],
      ["/payout-policy", "Payout policy"],
      ["/commission", "Commission disclosure"],
      ["/BecomePartner", "Become a partner"],
      ["/Workasfreelancer", "Work as freelancer"],
      ["/Collaboratewithus", "Collaborate with us"],
    ],
  },
  {
    key: "customer",
    title: "Customer",
    base: "/customer/*",
    color: "#7fb3a3",
    routes: [
      ["dashboard", "Dashboard"],
      ["profile", "Profile"],
      ["projects", "My projects"],
      ["appointments", "Appointments"],
      ["quotations", "Quotations"],
      ["payments", "Payments"],
      ["Wallet", "Wallet"],
      ["invoices", "Invoices"],
      ["warranties", "Warranties"],
      ["orders", "Orders"],
      ["portfolio/:category", "Portfolio"],
      ["portfolio/:category/:subCategory", "Portfolio — sub"],
    ],
  },
  {
    key: "designer",
    title: "Designer",
    base: "/designer/*",
    color: "#c98d7a",
    routes: [
      ["dashboard", "Dashboard"],
      ["projects", "Projects"],
      ["leads", "Leads"],
      ["appointments", "Appointments"],
      ["quotations", "Quotations"],
      ["payments", "Payments"],
      ["invoices", "Invoices"],
      ["revenue", "Revenue"],
      ["wallet", "Wallet"],
      ["profile", "Profile"],
      ["portfolio", "Portfolio"],
    ],
  },
  {
    key: "admin",
    title: "Admin",
    base: "/admin/* — sections, single page",
    color: "#9c8fd9",
    routes: [
      ["home", "Dashboard"],
      ["slider", "Slider"],
      ["palette", "Palette staging"],
      ["leads", "Client leads"],
      ["projects", "Projects"],
      ["blueprint", "Blueprint"],
      ["network", "Network feed"],
      ["invoices", "Invoices"],
      ["appointments", "Appointments"],
      ["discover", "Discover"],
      ["wallets", "Wallets"],
      ["products", "Products"],
      ["decor-orders", "Decor orders"],
      ["quotation-approvals", "Quotation approvals"],
      ["bulk-import", "Bulk import"],
    ],
  },
];

export default function Sitemap() {
  return (
    <div
      style={{
        background: "#211726",
        color: "#f2ece6",
        fontFamily: "Georgia, 'Iowan Old Style', serif",
        padding: "56px 24px 80px",
        minHeight: "100vh",
      }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <header
          style={{
            marginBottom: 48,
            borderBottom: "1px solid #40304a",
            paddingBottom: 28,
          }}
        >
          <div
            style={{
              fontFamily: "Helvetica Neue, Arial, sans-serif",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              fontSize: 11,
              color: "#d3a15a",
              marginBottom: 10,
            }}
          >
            Somyalaya
          </div>
          <h1 style={{ fontSize: 38, fontWeight: 400, margin: "0 0 8px" }}>
            Site map
          </h1>
          <p
            style={{
              fontFamily: "Helvetica Neue, Arial, sans-serif",
              color: "#b8aebd",
              fontSize: 14,
              margin: 0,
            }}
          >
            All routes across the public site and the customer, designer, and
            admin portals.
          </p>
          <div
            style={{
              display: "flex",
              gap: 22,
              flexWrap: "wrap",
              marginTop: 18,
              fontFamily: "Helvetica Neue, Arial, sans-serif",
              fontSize: 12,
              color: "#b8aebd",
            }}
          >
            {routeGroups.map((g) => (
              <span
                key={g.key}
                style={{ display: "inline-flex", alignItems: "center", gap: 7 }}
              >
                <i
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: g.color,
                    display: "inline-block",
                  }}
                />
                {g.title}
                {g.key !== "public" ? ` — ${g.base}` : ""}
              </span>
            ))}
          </div>
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 22,
          }}
        >
          {routeGroups.map((g) => (
            <div
              key={g.key}
              style={{
                background: "#2b1e33",
                border: "1px solid #40304a",
                borderRadius: 4,
                padding: "24px 24px 20px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 6,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: g.color,
                    display: "inline-block",
                  }}
                />
                <h2
                  style={{
                    fontFamily: "Helvetica Neue, Arial, sans-serif",
                    fontSize: 13,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    margin: 0,
                    color: g.color,
                  }}
                >
                  {g.title}
                </h2>
              </div>
              <p
                style={{
                  fontFamily: "'Menlo', 'Consolas', monospace",
                  fontSize: 11,
                  color: "#b8aebd",
                  margin: "0 0 16px",
                  paddingLeft: 18,
                }}
              >
                {g.base}
              </p>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {g.routes.map(([path, label], i) => (
                  <li
                    key={path}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 14,
                      padding: "8px 0",
                      borderTop: i === 0 ? "none" : "1px solid #40304a",
                      fontSize: 13,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Menlo', 'Consolas', monospace",
                        color: "#f2ece6",
                        wordBreak: "break-all",
                      }}
                    >
                      {path}
                    </span>
                    <span
                      style={{
                        color: "#b8aebd",
                        fontFamily: "Helvetica Neue, Arial, sans-serif",
                        fontSize: 12,
                        textAlign: "right",
                        whiteSpace: "nowrap",
                        flex: "none",
                      }}
                    >
                      {label}
                    </span>
                  </li>
                ))}
              </ul>
              {g.key === "admin" && (
                <div
                  style={{
                    marginTop: 14,
                    fontFamily: "Helvetica Neue, Arial, sans-serif",
                    fontSize: 11,
                    color: "#b8aebd",
                    borderTop: "1px solid #40304a",
                    paddingTop: 12,
                  }}
                >
                  Admin sections are rendered by state, not by URL sub-paths.
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}