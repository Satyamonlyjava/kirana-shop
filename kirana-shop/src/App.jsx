import { useState, useEffect, useCallback } from "react";

const STORAGE_KEYS = {
  products: "kb_products",
  customers: "kb_customers",
  bills: "kb_bills",
  settings: "kb_settings",
};
const load = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};
const saveLS = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const fmt = (n) =>
  "₹" +
  Number(n).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
const fmtDate = (d) =>
  new Date(d)
    .toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
    .replace(/\//g, "-");

const DEFAULT_SETTINGS = {
  shopName: "Sri Markets",
  address: "Mira Road, Mumbai",
  phone: "9876543210",
  upiId: "shop@upi",
  darkMode: false,
  gst: false,
  gstRate: 18,
};

const SEED = [
  {
    id: uid(),
    name: "Tata Salt 1kg",
    category: "Staples",
    price: 24,
    stock: 50,
    unit: "pkt",
    expiry: "2025-12-01",
  },
  {
    id: uid(),
    name: "Amul Butter 500g",
    category: "Dairy",
    price: 260,
    stock: 20,
    unit: "pcs",
    expiry: "2025-03-15",
  },
  {
    id: uid(),
    name: "Fortune Atta 5kg",
    category: "Staples",
    price: 240,
    stock: 30,
    unit: "bag",
    expiry: "2026-01-01",
  },
  {
    id: uid(),
    name: "Parle-G 150g",
    category: "Snacks",
    price: 20,
    stock: 8,
    unit: "pkt",
    expiry: "2025-06-01",
  },
  {
    id: uid(),
    name: "Surf Excel 1kg",
    category: "Household",
    price: 175,
    stock: 4,
    unit: "pkt",
    expiry: "2027-01-01",
  },
  {
    id: uid(),
    name: "Maggi Noodles 70g",
    category: "Snacks",
    price: 14,
    stock: 3,
    unit: "pcs",
    expiry: "2025-04-01",
  },
  {
    id: uid(),
    name: "Lays Classic 26g",
    category: "Snacks",
    price: 20,
    stock: 60,
    unit: "pcs",
    expiry: "2025-05-01",
  },
  {
    id: uid(),
    name: "Corn Flour 500g",
    category: "Staples",
    price: 45,
    stock: 23,
    unit: "pkt",
    expiry: "2025-08-01",
  },
  {
    id: uid(),
    name: "Water Bottles 1L",
    category: "Beverages",
    price: 20,
    stock: 45,
    unit: "pcs",
    expiry: "2026-06-01",
  },
  {
    id: uid(),
    name: "Wheat Flour 5kg",
    category: "Staples",
    price: 200,
    stock: 13,
    unit: "bag",
    expiry: "2025-09-01",
  },
];

const SEED_CUSTOMERS = [
  {
    id: uid(),
    name: "Krishna",
    phone: "9876543210",
    address: "Near Temple, MG Road",
    createdAt: new Date().toISOString(),
  },
  {
    id: uid(),
    name: "Venkat",
    phone: "9123456780",
    address: "Block 4, Sainagar",
    createdAt: new Date().toISOString(),
  },
  {
    id: uid(),
    name: "Phani",
    phone: "9000112233",
    address: "Old Town, Lane 2",
    createdAt: new Date().toISOString(),
  },
  {
    id: uid(),
    name: "Ram",
    phone: "9988776655",
    address: "Market Road",
    createdAt: new Date().toISOString(),
  },
];

const CATEGORIES = [
  "All",
  "Staples",
  "Dairy",
  "Snacks",
  "Household",
  "Beverages",
  "Personal Care",
  "Other",
];
const GST_RATES = [0, 5, 12, 18, 28];
const PAYMENT_MODES = ["Cash", "UPI", "Credit"];

const getCSS = (dark) => `
*{box-sizing:border-box;margin:0;padding:0}
body{background:${dark ? "#0f0f0f" : "#f5f5f5"};color:${dark ? "#f0f0f0" : "#1a1a1a"}}
.app{display:flex;height:100vh;overflow:hidden;background:${dark ? "#0f0f0f" : "#f5f5f5"};max-width:100%;margin:0 auto;position:relative;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
.sidebar{position:absolute;top:0;left:0;width:270px;height:100%;background:${dark ? "#1a1a1a" : "#fff"};z-index:50;transform:translateX(-100%);transition:transform .25s ease;border-right:1px solid ${dark ? "#2a2a2a" : "#eee"};display:flex;flex-direction:column}
.sidebar.open{transform:translateX(0)}
.overlay{position:absolute;inset:0;background:rgba(0,0,0,.45);z-index:40;display:none}
.overlay.show{display:block}
.main{flex:1;display:flex;flex-direction:column;overflow:hidden;max-width:480px;margin:0 auto;width:100%}
.topbar{background:${dark ? "#1a1a1a" : "#fff"};padding:14px 16px;display:flex;align-items:center;gap:12px;border-bottom:1px solid ${dark ? "#2a2a2a" : "#eee"};min-height:56px}
.content{flex:1;overflow-y:auto;padding:16px;padding-bottom:80px;background:${dark ? "#0f0f0f" : "#f5f5f5"}}
.bnav{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:${dark ? "#1a1a1a" : "#fff"};border-top:1px solid ${dark ? "#2a2a2a" : "#eee"};display:flex;height:64px;z-index:30}
.nbtn{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:none;background:none;cursor:pointer;font-size:11px;color:${dark ? "#666" : "#999"};position:relative}
.nbtn.active{color:${dark ? "#fff" : "#1a1a1a"};font-weight:600}
.nind{width:20px;height:2.5px;background:${dark ? "#fff" : "#1a1a1a"};border-radius:2px;position:absolute;bottom:0}
.card{background:${dark ? "#1e1e1e" : "#fff"};border-radius:14px;padding:16px;margin-bottom:12px;border:1px solid ${dark ? "#2a2a2a" : "#f0f0f0"}}
.row-item{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:${dark ? "#1e1e1e" : "#fff"};border-radius:12px;margin-bottom:8px;border:1px solid ${dark ? "#2a2a2a" : "#f0f0f0"};cursor:pointer}
.qgrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:14px}
.qbtn{background:${dark ? "#1e1e1e" : "#fff"};border:1px solid ${dark ? "#2a2a2a" : "#f0f0f0"};border-radius:14px;padding:14px 8px;display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;text-align:center}
.qbtn span{font-size:11px;color:${dark ? "#aaa" : "#555"};line-height:1.3}
.badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;border-radius:10px;background:#e74c3c;color:#fff;font-size:10px;font-weight:700;padding:0 4px}
input,select{width:100%;border:1.5px solid ${dark ? "#333" : "#e8e8e8"};border-radius:10px;padding:10px 12px;font-size:14px;outline:none;background:${dark ? "#252525" : "#fafafa"};font-family:inherit;color:${dark ? "#f0f0f0" : "#1a1a1a"}}
input:focus,select:focus{border-color:${dark ? "#fff" : "#1a1a1a"};background:${dark ? "#2a2a2a" : "#fff"}}
.btn1{background:${dark ? "#fff" : "#1a1a1a"};color:${dark ? "#1a1a1a" : "#fff"};border:none;border-radius:12px;padding:13px;font-size:14px;font-weight:700;cursor:pointer;width:100%;display:flex;align-items:center;justify-content:center;gap:8px}
.btn2{background:transparent;color:${dark ? "#f0f0f0" : "#1a1a1a"};border:1.5px solid ${dark ? "#333" : "#e8e8e8"};border-radius:12px;padding:11px;font-size:13px;font-weight:500;cursor:pointer;width:100%}
.btn-green{background:#27ae60;color:#fff;border:none;border-radius:12px;padding:13px;font-size:14px;font-weight:700;cursor:pointer;width:100%;display:flex;align-items:center;justify-content:center;gap:8px}
.btn-wa{background:#25D366;color:#fff;border:none;border-radius:12px;padding:13px;font-size:14px;font-weight:700;cursor:pointer;width:100%;display:flex;align-items:center;justify-content:center;gap:8px}
.sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.sea{font-size:13px;color:#555;background:none;border:none;cursor:pointer;font-weight:500}
.av{width:38px;height:38px;border-radius:50%;background:${dark ? "#2a2a2a" : "#f0f0f0"};display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:${dark ? "#ccc" : "#444"};flex-shrink:0}
.inv-row{display:grid;grid-template-columns:1fr 50px 90px;gap:8px;align-items:center;padding:10px 0;border-bottom:1px solid ${dark ? "#2a2a2a" : "#f5f5f5"};cursor:pointer}
.err{font-size:12px;color:#e74c3c;margin-top:3px}
.pills{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;margin-bottom:14px}
.pills::-webkit-scrollbar{display:none}
.pill{flex-shrink:0;padding:6px 14px;border-radius:20px;font-size:12px;border:1.5px solid ${dark ? "#333" : "#e8e8e8"};background:${dark ? "#1e1e1e" : "#fff"};cursor:pointer;font-weight:500;color:${dark ? "#aaa" : "#555"};white-space:nowrap}
.pill.active{background:${dark ? "#fff" : "#1a1a1a"};color:${dark ? "#1a1a1a" : "#fff"};border-color:${dark ? "#fff" : "#1a1a1a"}}
.pgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pcard{background:${dark ? "#1e1e1e" : "#fff"};border:1.5px solid ${dark ? "#2a2a2a" : "#f0f0f0"};border-radius:12px;padding:12px;cursor:pointer}
.qtc{display:flex;align-items:center;gap:8px}
.qtb{width:28px;height:28px;border-radius:8px;border:1.5px solid ${dark ? "#333" : "#e8e8e8"};background:${dark ? "#252525" : "#fff"};font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:${dark ? "#fff" : "#1a1a1a"};font-weight:700}
.crow{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid ${dark ? "#2a2a2a" : "#f5f5f5"}}
.slabel{font-size:12px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.5px;padding:10px 20px 4px}
.sitem{display:flex;align-items:center;gap:10px;padding:10px 20px;font-size:14px;color:${dark ? "#ddd" : "#333"};cursor:pointer}
.sitem:hover{background:${dark ? "#252525" : "#f8f8f8"}}
.ssub{padding:7px 20px;font-size:13px;color:${dark ? "#aaa" : "#666"};cursor:pointer}
.ssub:hover{color:${dark ? "#fff" : "#1a1a1a"}}
.txt{color:${dark ? "#f0f0f0" : "#1a1a1a"}}
.txt2{color:${dark ? "#aaa" : "#666"}}
.txt3{color:${dark ? "#666" : "#aaa"}}
.divider{background:${dark ? "#2a2a2a" : "#f0f0f0"}}
.pay-btn{flex:1;padding:10px 6px;border-radius:10px;border:2px solid ${dark ? "#333" : "#e8e8e8"};background:${dark ? "#1e1e1e" : "#fff"};color:${dark ? "#ddd" : "#555"};font-size:13px;font-weight:600;cursor:pointer;text-align:center}
.pay-btn.active{border-color:#27ae60;background:${dark ? "#0d2b1a" : "#f0fff4"};color:#27ae60}
.toggle{width:44px;height:24px;border-radius:12px;border:none;cursor:pointer;position:relative;transition:background .2s;flex-shrink:0}
.toggle-circle{width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .2s}
`;

export default function App() {
  const [products, setProducts] = useState(() => {
    const s = load(STORAGE_KEYS.products);
    return s && s.length ? s : SEED;
  });
  const [customers, setCustomers] = useState(() => {
    const s = load(STORAGE_KEYS.customers);
    return s && s.length ? s : SEED_CUSTOMERS;
  });
  const [bills, setBills] = useState(() => load(STORAGE_KEYS.bills) || []);
  const [settings, setSettings] = useState(
    () => load(STORAGE_KEYS.settings) || DEFAULT_SETTINGS,
  );
  const [tab, setTab] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [subView, setSubView] = useState(null);

  useEffect(() => saveLS(STORAGE_KEYS.products, products), [products]);
  useEffect(() => saveLS(STORAGE_KEYS.customers, customers), [customers]);
  useEffect(() => saveLS(STORAGE_KEYS.bills, bills), [bills]);
  useEffect(() => saveLS(STORAGE_KEYS.settings, settings), [settings]);

  const dark = settings.darkMode;

  const addBill = useCallback((bill) => {
    const nb = { ...bill, id: uid(), date: new Date().toISOString() };
    setBills((b) => [nb, ...b]);
    setProducts((prev) =>
      prev.map((p) => {
        const it = bill.items.find((i) => i.productId === p.id);
        return it ? { ...p, stock: Math.max(0, p.stock - it.qty) } : p;
      }),
    );
    return nb;
  }, []);

  const updateSettings = (key, val) =>
    setSettings((s) => ({ ...s, [key]: val }));
  const lowStock = products.filter((p) => p.stock <= 5).length;
  const todayRev = bills
    .filter(
      (b) => new Date(b.date).toDateString() === new Date().toDateString(),
    )
    .reduce((s, b) => s + b.total, 0);

  const navTabs = [
    { id: "home", icon: "ti-home", label: "Home" },
    { id: "credit", icon: "ti-credit-card", label: "Credit" },
    { id: "billing", icon: "ti-scan", label: "Scanner" },
    { id: "inventory", icon: "ti-package", label: "Inventory" },
  ];

  return (
    <>
      <style>{getCSS(dark)}</style>
      <div className="app">
        <div
          className={`overlay ${sidebarOpen ? "show" : ""}`}
          onClick={() => setSidebarOpen(false)}
        />
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          setTab={(t) => {
            setTab(t);
            setSubView(null);
          }}
          dark={dark}
          settings={settings}
        />
        <div className="main">
          <div className="topbar">
            <button
              onClick={
                subView ? () => setSubView(null) : () => setSidebarOpen(true)
              }
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 22,
                color: dark ? "#fff" : "#1a1a1a",
                padding: 0,
                display: "flex",
              }}
            >
              <i className={`ti ${subView ? "ti-arrow-left" : "ti-menu-2"}`} />
            </button>
            <span
              style={{
                fontWeight: 700,
                fontSize: 16,
                flex: 1,
                color: dark ? "#fff" : "#1a1a1a",
              }}
            >
              {tab === "home"
                ? settings.shopName
                : tab === "inventory"
                  ? "Inventory"
                  : tab === "billing"
                    ? "New Bill"
                    : tab === "credit"
                      ? "Credits"
                      : tab === "reports"
                        ? "Reports"
                        : "Settings"}
            </span>
            {tab === "home" && (
              <button
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 20,
                  color: dark ? "#fff" : "#1a1a1a",
                  padding: 0,
                }}
              >
                <i className="ti ti-bell" />
              </button>
            )}
            {tab === "home" && (
              <button
                onClick={() => setTab("settings")}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 20,
                  color: dark ? "#aaa" : "#888",
                  padding: 0,
                  marginLeft: 8,
                }}
              >
                <i className="ti ti-settings" />
              </button>
            )}
          </div>

          <div className="content">
            {tab === "home" && (
              <HomeView
                products={products}
                bills={bills}
                customers={customers}
                todayRev={todayRev}
                lowStock={lowStock}
                setTab={setTab}
                dark={dark}
                settings={settings}
              />
            )}
            {tab === "inventory" && (
              <InventoryView
                products={products}
                setProducts={setProducts}
                dark={dark}
              />
            )}
            {tab === "billing" && (
              <BillingView
                products={products}
                customers={customers}
                addBill={addBill}
                dark={dark}
                settings={settings}
              />
            )}
            {tab === "credit" && (
              <CreditView
                customers={customers}
                setCustomers={setCustomers}
                bills={bills}
                dark={dark}
              />
            )}
            {tab === "reports" && (
              <ReportsView bills={bills} dark={dark} products={products} />
            )}
            {tab === "settings" && (
              <SettingsView
                settings={settings}
                updateSettings={updateSettings}
                dark={dark}
              />
            )}
          </div>

          <nav className="bnav">
            {navTabs.map((t) => (
              <button
                key={t.id}
                className={`nbtn ${tab === t.id ? "active" : ""}`}
                onClick={() => {
                  setTab(t.id);
                  setSubView(null);
                }}
              >
                <i className={`ti ${t.icon}`} style={{ fontSize: 22 }} />
                <span>{t.label}</span>
                {tab === t.id && <div className="nind" />}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}

function Sidebar({ open, onClose, setTab, dark, settings }) {
  return (
    <div className={`sidebar ${open ? "open" : ""}`}>
      <div
        style={{
          padding: "20px 20px 14px",
          borderBottom: `1px solid ${dark ? "#2a2a2a" : "#f0f0f0"}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              background: dark ? "#2a2a2a" : "#f5f5f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
            }}
          >
            🏪
          </div>
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 15,
                color: dark ? "#fff" : "#1a1a1a",
              }}
            >
              {settings.shopName}
            </div>
            <div style={{ fontSize: 12, color: "#888" }}>
              {settings.address}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              marginLeft: "auto",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 20,
              color: "#aaa",
            }}
          >
            <i className="ti ti-x" />
          </button>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto" }}>
        <div className="slabel">Orders</div>
        <div
          className="ssub"
          onClick={() => {
            setTab("billing");
            onClose();
          }}
        >
          Today orders
        </div>
        <div
          className="ssub"
          onClick={() => {
            setTab("billing");
            onClose();
          }}
        >
          Previous orders
        </div>
        <div className="slabel">Credits</div>
        <div
          className="ssub"
          onClick={() => {
            setTab("credit");
            onClose();
          }}
        >
          History
        </div>
        <div
          className="ssub"
          onClick={() => {
            setTab("credit");
            onClose();
          }}
        >
          Pending credits
        </div>
        <div
          className="ssub"
          onClick={() => {
            setTab("credit");
            onClose();
          }}
        >
          Add new customer
        </div>
        <div className="slabel">Inventory</div>
        <div
          className="ssub"
          onClick={() => {
            setTab("inventory");
            onClose();
          }}
        >
          View stocks
        </div>
        <div className="slabel">Analytics</div>
        <div
          className="ssub"
          onClick={() => {
            setTab("reports");
            onClose();
          }}
        >
          Sales reports
        </div>
        <div
          className="ssub"
          onClick={() => {
            setTab("reports");
            onClose();
          }}
        >
          Export to Excel
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${dark ? "#2a2a2a" : "#f0f0f0"}` }}>
        <div
          className="sitem"
          onClick={() => {
            setTab("settings");
            onClose();
          }}
        >
          <i
            className="ti ti-settings"
            style={{ fontSize: 16, color: "#888" }}
          />
          <span>Settings</span>
        </div>
      </div>
    </div>
  );
}

function HomeView({
  products,
  bills,
  customers,
  todayRev,
  lowStock,
  setTab,
  dark,
  settings,
}) {
  const todayBills = bills.filter(
    (b) => new Date(b.date).toDateString() === new Date().toDateString(),
  );
  const totalUnits = todayBills.reduce(
    (s, b) => s + b.items.reduce((ss, i) => ss + i.qty, 0),
    0,
  );
  return (
    <>
      <div
        style={{
          background: dark ? "#1a1a1a" : "#1a1a1a",
          borderRadius: 16,
          padding: "20px",
          marginBottom: 16,
          color: "#fff",
        }}
      >
        <div style={{ fontSize: 12, color: "#888", marginBottom: 2 }}>
          Today's earnings
        </div>
        <div style={{ fontSize: 30, fontWeight: 800, marginBottom: 14 }}>
          {fmt(todayRev)}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: "#888" }}>Total sales</div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              {totalUnits} units
            </div>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,.1)",
              borderRadius: 20,
              padding: "5px 14px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#27ae60",
              }}
            />
            <span style={{ fontSize: 12, fontWeight: 600 }}>10%</span>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "#888" }}>Earn amount</div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              {fmt(todayRev * 0.1)}
            </div>
          </div>
        </div>
      </div>

      <div className="qgrid">
        <div className="qbtn" onClick={() => setTab("inventory")}>
          <i
            className="ti ti-truck-delivery"
            style={{ fontSize: 22, color: "#555" }}
          />
          <span>Contact van seller</span>
        </div>
        <div
          className="qbtn"
          style={{
            borderColor: lowStock > 0 ? "#e67e22" : undefined,
            position: "relative",
          }}
          onClick={() => setTab("inventory")}
        >
          {lowStock > 0 && (
            <div
              className="badge"
              style={{ position: "absolute", top: 8, right: 8 }}
            >
              {lowStock}
            </div>
          )}
          <i
            className="ti ti-refresh"
            style={{ fontSize: 22, color: "#e67e22" }}
          />
          <span>Stocks need to refill</span>
        </div>
        <div className="qbtn" onClick={() => setTab("inventory")}>
          <i
            className="ti ti-clock-x"
            style={{ fontSize: 22, color: "#e74c3c" }}
          />
          <span>Stocks out of date</span>
        </div>
        <div className="qbtn" onClick={() => setTab("credit")}>
          <i
            className="ti ti-credit-card"
            style={{ fontSize: 22, color: "#2980b9" }}
          />
          <span>Credit</span>
        </div>
        <div className="qbtn" onClick={() => setTab("billing")}>
          <i
            className="ti ti-receipt"
            style={{ fontSize: 22, color: dark ? "#aaa" : "#555" }}
          />
          <span>Orders</span>
        </div>
        <div className="qbtn" onClick={() => setTab("reports")}>
          <i
            className="ti ti-chart-bar"
            style={{ fontSize: 22, color: "#27ae60" }}
          />
          <span>Earnings</span>
        </div>
      </div>

      <div className="sh">
        <span style={{ fontWeight: 700, fontSize: 15 }} className="txt">
          Orders to delivery
        </span>
        <button className="sea" onClick={() => setTab("billing")}>
          see all
        </button>
      </div>
      {customers.slice(0, 4).map((c) => {
        const cb = bills.filter((b) => b.customerId === c.id);
        const items =
          cb.reduce(
            (s, b) => s + b.items.reduce((ss, i) => ss + i.qty, 0),
            0,
          ) || Math.floor(Math.random() * 12) + 1;
        return (
          <div key={c.id} className="row-item">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="av">{c.name.slice(0, 2).toUpperCase()}</div>
              <span style={{ fontWeight: 700, fontSize: 15 }} className="txt">
                {c.name}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 13, color: "#666" }}>
                {String(items).padStart(2, "0")} items
              </span>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "#1a1a1a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <i
                  className="ti ti-chevron-right"
                  style={{ fontSize: 14, color: "#fff" }}
                />
              </div>
            </div>
          </div>
        );
      })}
      {customers.length === 0 && (
        <p
          style={{
            textAlign: "center",
            color: "#aaa",
            padding: "20px 0",
            fontSize: 13,
          }}
        >
          No customers yet.
        </p>
      )}
    </>
  );
}

function InventoryView({ products, setProducts, dark }) {
  const [catFilter, setCatFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    category: "Staples",
    price: "",
    stock: "",
    unit: "pcs",
    expiry: "",
  });
  const [errors, setErrors] = useState({});

  const lowStock = products.filter((p) => p.stock <= 5);
  const expired = products.filter(
    (p) => p.expiry && new Date(p.expiry) < new Date(),
  );

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter product name";
    if (!form.price || isNaN(form.price)) e.price = "Enter valid price";
    if (!form.stock || isNaN(form.stock)) e.stock = "Enter stock qty";
    return e;
  };

  const saveProduct = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    if (editId) {
      setProducts((p) =>
        p.map((x) =>
          x.id === editId
            ? {
                ...x,
                ...form,
                price: parseFloat(form.price),
                stock: parseInt(form.stock),
              }
            : x,
        ),
      );
    } else {
      setProducts((p) => [
        ...p,
        {
          ...form,
          id: uid(),
          price: parseFloat(form.price),
          stock: parseInt(form.stock),
        },
      ]);
    }
    setShowForm(false);
    setEditId(null);
    setForm({
      name: "",
      category: "Staples",
      price: "",
      stock: "",
      unit: "pcs",
      expiry: "",
    });
    setErrors({});
  };

  const del = (id) => {
    if (window.confirm("Delete this product?"))
      setProducts((p) => p.filter((x) => x.id !== id));
  };
  const startEdit = (p) => {
    setForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      stock: String(p.stock),
      unit: p.unit,
      expiry: p.expiry || "",
    });
    setEditId(p.id);
    setShowForm(true);
  };

  if (showForm)
    return (
      <div>
        <div
          style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}
          className="txt"
        >
          {editId ? "Edit product" : "Add new product"}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Product name
            </label>
            <input
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: null });
              }}
              placeholder="e.g. Tata Salt 1kg"
            />
            {errors.name && <div className="err">{errors.name}</div>}
          </div>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "#888",
                  display: "block",
                  marginBottom: 4,
                }}
              >
                Price (₹)
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => {
                  setForm({ ...form, price: e.target.value });
                  setErrors({ ...errors, price: null });
                }}
                placeholder="0"
              />
              {errors.price && <div className="err">{errors.price}</div>}
            </div>
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "#888",
                  display: "block",
                  marginBottom: 4,
                }}
              >
                Unit
              </label>
              <input
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="pcs/pkt/kg"
              />
            </div>
          </div>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "#888",
                  display: "block",
                  marginBottom: 4,
                }}
              >
                Stock qty
              </label>
              <input
                type="number"
                value={form.stock}
                onChange={(e) => {
                  setForm({ ...form, stock: e.target.value });
                  setErrors({ ...errors, stock: null });
                }}
                placeholder="0"
              />
              {errors.stock && <div className="err">{errors.stock}</div>}
            </div>
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "#888",
                  display: "block",
                  marginBottom: 4,
                }}
              >
                Expiry date
              </label>
              <input
                type="date"
                value={form.expiry}
                onChange={(e) => setForm({ ...form, expiry: e.target.value })}
              />
            </div>
          </div>
          <button className="btn1" onClick={saveProduct}>
            {editId ? "Save changes" : "Add product"}
          </button>
          <button
            className="btn2"
            onClick={() => {
              setShowForm(false);
              setEditId(null);
              setErrors({});
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    );

  return (
    <>
      <div style={{ fontSize: 13, color: "#888", marginBottom: 14 }}>
        Inventory shows the stocks in your store
      </div>
      <div className="qgrid">
        <div
          className="qbtn"
          style={{ borderColor: lowStock.length > 0 ? "#e67e22" : undefined }}
        >
          <i
            className="ti ti-refresh"
            style={{ fontSize: 22, color: "#e67e22" }}
          />
          <span style={{ color: lowStock.length > 0 ? "#e67e22" : undefined }}>
            Need refill ({lowStock.length})
          </span>
        </div>
        <div
          className="qbtn"
          style={{ borderColor: expired.length > 0 ? "#e74c3c" : undefined }}
        >
          <i
            className="ti ti-clock-x"
            style={{ fontSize: 22, color: "#e74c3c" }}
          />
          <span style={{ color: expired.length > 0 ? "#e74c3c" : undefined }}>
            Expired ({expired.length})
          </span>
        </div>
        <div className="qbtn" onClick={() => setShowForm(true)}>
          <i
            className="ti ti-plus"
            style={{ fontSize: 22, color: "#27ae60" }}
          />
          <span style={{ color: "#27ae60" }}>Add stock</span>
        </div>
      </div>
      <div className="pills">
        {CATEGORIES.map((c) => (
          <div
            key={c}
            className={`pill ${catFilter === c ? "active" : ""}`}
            onClick={() => setCatFilter(c)}
          >
            {c}
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: "12px 16px" }}>
        <div className="sh">
          <span style={{ fontSize: 14, fontWeight: 700 }} className="txt">
            Stocks in inventory
          </span>
          <button className="sea">see all</button>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 50px 90px",
            gap: 8,
            paddingBottom: 8,
            borderBottom: `1px solid ${dark ? "#2a2a2a" : "#f5f5f5"}`,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#bbb",
              textTransform: "uppercase",
            }}
          >
            name
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#bbb",
              textTransform: "uppercase",
              textAlign: "center",
            }}
          >
            units
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#bbb",
              textTransform: "uppercase",
              textAlign: "right",
            }}
          >
            exp.date
          </span>
        </div>
        {products
          .filter((p) => catFilter === "All" || p.category === catFilter)
          .map((p) => {
            const isExp = p.expiry && new Date(p.expiry) < new Date();
            const isLow = p.stock <= 5;
            return (
              <div key={p.id} className="inv-row" onClick={() => startEdit(p)}>
                <div>
                  <div
                    style={{ fontSize: 13, fontWeight: 500 }}
                    className="txt"
                  >
                    {p.name}
                  </div>
                  <div style={{ fontSize: 11, color: "#888" }}>
                    {fmt(p.price)}
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 13,
                    fontWeight: 700,
                    color: isLow ? "#e67e22" : dark ? "#fff" : "#1a1a1a",
                  }}
                >
                  {String(p.stock).padStart(2, "0")}
                </div>
                <div
                  style={{
                    textAlign: "right",
                    fontSize: 12,
                    color: isExp ? "#e74c3c" : "#888",
                  }}
                >
                  {p.expiry ? fmtDate(p.expiry) : "—"}
                </div>
              </div>
            );
          })}
      </div>
    </>
  );
}

function BillingView({ products, customers, addBill, dark, settings }) {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [custSearch, setCustSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [discount, setDiscount] = useState("");
  const [step, setStep] = useState("products");
  const [lastBill, setLastBill] = useState(null);
  const [showDrop, setShowDrop] = useState(false);
  const [payMode, setPayMode] = useState("Cash");
  const [gstRate, setGstRate] = useState(settings.gst ? settings.gstRate : 0);

  const filteredProds = products.filter((p) => {
    const mc = catFilter === "All" || p.category === catFilter;
    return (
      mc && p.name.toLowerCase().includes(search.toLowerCase()) && p.stock > 0
    );
  });

  const addToCart = (p) =>
    setCart((prev) => {
      const ex = prev.find((i) => i.productId === p.id);
      if (ex)
        return prev.map((i) =>
          i.productId === p.id
            ? { ...i, qty: Math.min(i.qty + 1, p.stock) }
            : i,
        );
      return [
        ...prev,
        {
          productId: p.id,
          name: p.name,
          price: p.price,
          qty: 1,
          unit: p.unit,
          maxQty: p.stock,
        },
      ];
    });

  const updateQty = (pid, qty) => {
    if (qty <= 0) setCart((c) => c.filter((i) => i.productId !== pid));
    else
      setCart((c) =>
        c.map((i) =>
          i.productId === pid ? { ...i, qty: Math.min(qty, i.maxQty) } : i,
        ),
      );
  };

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discountAmt = Math.min(parseFloat(discount) || 0, subtotal);
  const gstAmt = Math.round(((subtotal - discountAmt) * gstRate) / 100);
  const total = subtotal - discountAmt + gstAmt;

  const generateBill = () => {
    if (!cart.length) return;
    const b = addBill({
      items: cart,
      subtotal,
      discount: discountAmt,
      gstRate,
      gstAmt,
      total,
      payMode,
      customerId: selectedCustomer?.id || null,
      customerName: selectedCustomer?.name || "",
      customerPhone: selectedCustomer?.phone || "",
    });
    setLastBill(b);
    setCart([]);
    setDiscount("");
    setSelectedCustomer(null);
    setCustSearch("");
    setStep("products");
  };

  const getBillText = (bill) => {
    const lines = [
      `🛒 *${settings.shopName}*`,
      `📍 ${settings.address}`,
      `📞 ${settings.phone}`,
      ``,
      `🧾 Bill #${bill.id.slice(-6).toUpperCase()}`,
      `📅 ${new Date(bill.date).toLocaleString("en-IN")}`,
      ``,
    ];
    if (bill.customerName) lines.push(`👤 Customer: ${bill.customerName}`, ``);
    lines.push(`*Items:*`);
    bill.items.forEach((i) =>
      lines.push(`• ${i.name} x${i.qty} = ${fmt(i.price * i.qty)}`),
    );
    lines.push(``, `Subtotal: ${fmt(bill.subtotal)}`);
    if (bill.discount) lines.push(`Discount: -${fmt(bill.discount)}`);
    if (bill.gstAmt) lines.push(`GST (${bill.gstRate}%): ${fmt(bill.gstAmt)}`);
    lines.push(`*Total: ${fmt(bill.total)}*`, `Payment: ${bill.payMode}`);
    if (settings.upiId) lines.push(``, `UPI: ${settings.upiId}`);
    lines.push(``, `Thank you for shopping! 🙏`);
    return lines.join("\n");
  };

  const shareWhatsApp = (bill, phone) => {
    const text = encodeURIComponent(getBillText(bill));
    const num = phone ? phone.replace(/\D/g, "") : "";
    const url = num
      ? `https://wa.me/91${num}?text=${text}`
      : `https://wa.me/?text=${text}`;
    window.open(url, "_blank");
  };

  const printBill = (bill) => {
    const win = window.open("", "_blank");
    const rows = bill.items
      .map(
        (i) =>
          `<tr><td>${i.name}</td><td>${i.qty} ${i.unit}</td><td style="text-align:right">₹${(i.price * i.qty).toLocaleString("en-IN")}</td></tr>`,
      )
      .join("");
    win.document
      .write(`<html><body style="font-family:monospace;max-width:300px;margin:auto;padding:16px">
      <h2 style="text-align:center">${settings.shopName}</h2>
      <p style="text-align:center;font-size:12px">${settings.address}<br>${settings.phone}</p>
      <hr><p style="text-align:center;font-size:12px">Bill #${bill.id.slice(-6).toUpperCase()}<br>${new Date(bill.date).toLocaleString("en-IN")}</p>
      ${bill.customerName ? `<p>Customer: ${bill.customerName}</p>` : ""}
      <table width="100%"><thead><tr><th style="text-align:left">Item</th><th>Qty</th><th>Amt</th></tr></thead><tbody>${rows}</tbody></table>
      <hr><p>Subtotal: ${fmt(bill.subtotal)}</p>
      ${bill.discount ? `<p>Discount: -${fmt(bill.discount)}</p>` : ""}
      ${bill.gstAmt ? `<p>GST (${bill.gstRate}%): ${fmt(bill.gstAmt)}</p>` : ""}
      <p><b>Total: ${fmt(bill.total)}</b></p>
      <p>Payment: ${bill.payMode}</p>
      ${settings.upiId ? `<p style="text-align:center;font-size:12px">UPI: ${settings.upiId}</p>` : ""}
      <p style="text-align:center;font-size:11px">Thank you! Visit again 🙏</p>
    </body></html>`);
    win.document.close();
    win.print();
  };

  const filtCusts = customers
    .filter((c) => c.name.toLowerCase().includes(custSearch.toLowerCase()))
    .slice(0, 5);

  if (lastBill)
    return (
      <div style={{ textAlign: "center", padding: "40px 20px" }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: "#f0fff4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
          }}
        >
          <i
            className="ti ti-check"
            style={{ fontSize: 38, color: "#27ae60" }}
          />
        </div>
        <div
          style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}
          className="txt"
        >
          Bill saved!
        </div>
        <div style={{ color: "#888", fontSize: 13, marginBottom: 4 }}>
          #{lastBill.id.slice(-6).toUpperCase()} • {lastBill.payMode}
        </div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: "#27ae60",
            marginBottom: 6,
          }}
        >
          {fmt(lastBill.total)}
        </div>
        {lastBill.customerName && (
          <div style={{ fontSize: 14, color: "#888", marginBottom: 20 }}>
            Customer: {lastBill.customerName}
          </div>
        )}
        {!lastBill.customerName && <div style={{ marginBottom: 20 }} />}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            className="btn-wa"
            onClick={() => shareWhatsApp(lastBill, lastBill.customerPhone)}
          >
            <i className="ti ti-brand-whatsapp" /> Share on WhatsApp
          </button>
          <button className="btn1" onClick={() => printBill(lastBill)}>
            <i className="ti ti-printer" /> Print Receipt
          </button>
          <button className="btn2" onClick={() => setLastBill(null)}>
            New Bill
          </button>
        </div>
      </div>
    );

  if (step === "checkout")
    return (
      <div>
        <div
          style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}
          className="txt"
        >
          Checkout
        </div>

        <div style={{ position: "relative", marginBottom: 12 }}>
          <input
            placeholder="Search customer (optional)..."
            value={custSearch}
            onChange={(e) => {
              setCustSearch(e.target.value);
              setSelectedCustomer(null);
              setShowDrop(true);
            }}
            onFocus={() => setShowDrop(true)}
          />
          {showDrop &&
            custSearch &&
            !selectedCustomer &&
            filtCusts.length > 0 && (
              <div
                style={{
                  background: dark ? "#1e1e1e" : "#fff",
                  border: `1px solid ${dark ? "#333" : "#eee"}`,
                  borderRadius: 10,
                  marginTop: 4,
                  zIndex: 10,
                  position: "relative",
                }}
              >
                {filtCusts.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCustomer(c);
                      setCustSearch(c.name);
                      setShowDrop(false);
                    }}
                    style={{
                      padding: "10px 14px",
                      cursor: "pointer",
                      fontSize: 14,
                      borderBottom: `1px solid ${dark ? "#2a2a2a" : "#f5f5f5"}`,
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <span style={{ fontWeight: 600 }} className="txt">
                      {c.name}
                    </span>
                    <span style={{ color: "#aaa", fontSize: 12 }}>
                      {c.phone}
                    </span>
                  </div>
                ))}
              </div>
            )}
          {selectedCustomer && (
            <div style={{ fontSize: 12, color: "#27ae60", marginTop: 4 }}>
              ✓ {selectedCustomer.name} • {selectedCustomer.phone}
            </div>
          )}
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>
            GST Rate
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {GST_RATES.map((r) => (
              <button
                key={r}
                onClick={() => setGstRate(r)}
                style={{
                  flex: 1,
                  padding: "7px 4px",
                  borderRadius: 8,
                  border: `1.5px solid ${gstRate === r ? "#27ae60" : dark ? "#333" : "#e8e8e8"}`,
                  background:
                    gstRate === r
                      ? dark
                        ? "#0d2b1a"
                        : "#f0fff4"
                      : dark
                        ? "#1e1e1e"
                        : "#fff",
                  color: gstRate === r ? "#27ae60" : dark ? "#aaa" : "#555",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>
            Payment Mode
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {PAYMENT_MODES.map((m) => (
              <button
                key={m}
                className={`pay-btn ${payMode === m ? "active" : ""}`}
                onClick={() => setPayMode(m)}
              >
                <i
                  className={`ti ${m === "Cash" ? "ti-cash" : m === "UPI" ? "ti-qrcode" : "ti-credit-card"}`}
                  style={{ marginRight: 4 }}
                />
                {m}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            fontWeight: 700,
            fontSize: 13,
            color: "#888",
            marginBottom: 8,
          }}
        >
          Items ({cart.length})
        </div>
        <div className="card" style={{ marginBottom: 12 }}>
          {cart.map((item) => (
            <div key={item.productId} className="crow">
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }} className="txt">
                  {item.name}
                </div>
                <div style={{ fontSize: 12, color: "#888" }}>
                  {fmt(item.price)} × {item.qty}
                </div>
              </div>
              <div className="qtc">
                <button
                  className="qtb"
                  onClick={() => updateQty(item.productId, item.qty - 1)}
                >
                  −
                </button>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    minWidth: 20,
                    textAlign: "center",
                  }}
                  className="txt"
                >
                  {item.qty}
                </span>
                <button
                  className="qtb"
                  onClick={() => updateQty(item.productId, item.qty + 1)}
                >
                  +
                </button>
              </div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  minWidth: 52,
                  textAlign: "right",
                }}
                className="txt"
              >
                {fmt(item.price * item.qty)}
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ marginBottom: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 14,
              marginBottom: 8,
            }}
          >
            <span style={{ color: "#888" }}>Subtotal</span>
            <span style={{ fontWeight: 600 }} className="txt">
              {fmt(subtotal)}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 14, color: "#888", whiteSpace: "nowrap" }}>
              Discount (₹)
            </span>
            <input
              type="number"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="0"
              style={{ flex: 1, padding: "6px 10px", fontSize: 13 }}
            />
          </div>
          {gstRate > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              <span style={{ color: "#888" }}>GST ({gstRate}%)</span>
              <span style={{ fontWeight: 600, color: "#e67e22" }}>
                +{fmt(gstAmt)}
              </span>
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 17,
              fontWeight: 800,
              borderTop: `1px solid ${dark ? "#2a2a2a" : "#f0f0f0"}`,
              paddingTop: 10,
            }}
          >
            <span className="txt">Total</span>
            <span style={{ color: "#27ae60" }}>{fmt(total)}</span>
          </div>
        </div>

        {payMode === "UPI" && settings.upiId && (
          <div
            className="card"
            style={{ marginBottom: 14, textAlign: "center" }}
          >
            <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>
              UPI ID
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#2980b9" }}>
              {settings.upiId}
            </div>
            <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>
              Ask customer to pay {fmt(total)} on this UPI ID
            </div>
          </div>
        )}

        <button
          className="btn1"
          onClick={generateBill}
          style={{ marginBottom: 10 }}
        >
          <i className="ti ti-check" /> Save Bill — {fmt(total)}
        </button>
        <button className="btn2" onClick={() => setStep("products")}>
          Back to products
        </button>
      </div>
    );

  return (
    <>
      <input
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 12 }}
      />
      <div className="pills">
        {CATEGORIES.map((c) => (
          <div
            key={c}
            className={`pill ${catFilter === c ? "active" : ""}`}
            onClick={() => setCatFilter(c)}
          >
            {c}
          </div>
        ))}
      </div>
      <div className="pgrid">
        {filteredProds.map((p) => {
          const inCart = cart.find((i) => i.productId === p.id);
          return (
            <div
              key={p.id}
              className="pcard"
              onClick={() => addToCart(p)}
              style={{
                borderColor: inCart
                  ? dark
                    ? "#fff"
                    : "#1a1a1a"
                  : dark
                    ? "#2a2a2a"
                    : "#f0f0f0",
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 4,
                  lineHeight: 1.3,
                }}
                className="txt"
              >
                {p.name}
              </div>
              <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>
                {p.category}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 4,
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 800 }} className="txt">
                  {fmt(p.price)}
                </span>
                {inCart ? (
                  <div
                    style={{
                      background: dark ? "#fff" : "#1a1a1a",
                      color: dark ? "#1a1a1a" : "#fff",
                      borderRadius: 8,
                      padding: "2px 10px",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {inCart.qty}
                  </div>
                ) : (
                  <div
                    style={{
                      background: dark ? "#252525" : "#f5f5f5",
                      borderRadius: 8,
                      padding: "4px 8px",
                    }}
                  >
                    <i
                      className="ti ti-plus"
                      style={{ fontSize: 12, color: dark ? "#aaa" : "#555" }}
                    />
                  </div>
                )}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: p.stock <= 5 ? "#e67e22" : "#aaa",
                }}
              >
                {p.stock} {p.unit} left
              </div>
            </div>
          );
        })}
      </div>
      {filteredProds.length === 0 && (
        <p
          style={{
            textAlign: "center",
            color: "#aaa",
            padding: "40px 0",
            fontSize: 14,
          }}
        >
          No products found.
        </p>
      )}
      {cart.length > 0 && (
        <div style={{ position: "sticky", bottom: 16, marginTop: 16 }}>
          <button className="btn1" onClick={() => setStep("checkout")}>
            <i className="ti ti-receipt" /> View cart ({cart.length} items) —{" "}
            {fmt(subtotal)}
          </button>
        </div>
      )}
    </>
  );
}

function CreditView({ customers, setCustomers, bills, dark }) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter customer name";
    if (!form.phone.trim()) e.phone = "Enter phone number";
    return e;
  };

  const saveC = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setCustomers((c) => [
      ...c,
      { ...form, id: uid(), createdAt: new Date().toISOString() },
    ]);
    setForm({ name: "", phone: "", address: "" });
    setShowForm(false);
    setErrors({});
  };

  const del = (id) => {
    if (window.confirm("Remove this customer?"))
      setCustomers((c) => c.filter((x) => x.id !== id));
  };
  const custBills = (cid) => bills.filter((b) => b.customerId === cid);
  const custTotal = (cid) => custBills(cid).reduce((s, b) => s + b.total, 0);
  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search),
  );

  if (showForm)
    return (
      <div>
        <div
          style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}
          className="txt"
        >
          Add new customer
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Full name
            </label>
            <input
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: null });
              }}
              placeholder="e.g. Ravi Kumar"
            />
            {errors.name && <div className="err">{errors.name}</div>}
          </div>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Phone number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => {
                setForm({ ...form, phone: e.target.value });
                setErrors({ ...errors, phone: null });
              }}
              placeholder="10-digit number"
            />
            {errors.phone && <div className="err">{errors.phone}</div>}
          </div>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Address (optional)
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Area, street name"
            />
          </div>
          <button className="btn1" onClick={saveC}>
            Add customer
          </button>
          <button
            className="btn2"
            onClick={() => {
              setShowForm(false);
              setErrors({});
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    );

  return (
    <>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <input
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
        <button
          onClick={() => setShowForm(true)}
          style={{
            background: dark ? "#fff" : "#1a1a1a",
            color: dark ? "#1a1a1a" : "#fff",
            border: "none",
            borderRadius: 10,
            padding: "0 16px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 13,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          <i className="ti ti-plus" /> Add
        </button>
      </div>
      {filtered.map((c) => (
        <div key={c.id} className="card" style={{ padding: "14px 16px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 10,
            }}
          >
            <div className="av" style={{ width: 44, height: 44, fontSize: 15 }}>
              {c.name.slice(0, 2).toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }} className="txt">
                {c.name}
              </div>
              <div style={{ fontSize: 12, color: "#888" }}>{c.phone}</div>
            </div>
            <button
              onClick={() => del(c.id)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#e74c3c",
                padding: 4,
              }}
            >
              <i className="ti ti-trash" style={{ fontSize: 18 }} />
            </button>
          </div>
          {c.address && (
            <div style={{ fontSize: 12, color: "#888", marginBottom: 10 }}>
              {c.address}
            </div>
          )}
          <div
            style={{
              display: "flex",
              borderTop: `1px solid ${dark ? "#2a2a2a" : "#f5f5f5"}`,
              paddingTop: 10,
            }}
          >
            <div style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#bbb", marginBottom: 2 }}>
                Total spent
              </div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#27ae60" }}>
                {fmt(custTotal(c.id))}
              </div>
            </div>
            <div
              style={{ width: 1, background: dark ? "#2a2a2a" : "#f0f0f0" }}
            />
            <div style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#bbb", marginBottom: 2 }}>
                Bills
              </div>
              <div style={{ fontSize: 14, fontWeight: 800 }} className="txt">
                {custBills(c.id).length}
              </div>
            </div>
            <div
              style={{ width: 1, background: dark ? "#2a2a2a" : "#f0f0f0" }}
            />
            <div style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#bbb", marginBottom: 2 }}>
                Since
              </div>
              <div style={{ fontSize: 12, fontWeight: 600 }} className="txt">
                {new Date(c.createdAt).toLocaleDateString("en-IN", {
                  month: "short",
                  year: "numeric",
                })}
              </div>
            </div>
          </div>
        </div>
      ))}
      {filtered.length === 0 && (
        <p
          style={{
            textAlign: "center",
            color: "#aaa",
            padding: "40px 0",
            fontSize: 14,
          }}
        >
          No customers yet. Add your first one.
        </p>
      )}
    </>
  );
}

function ReportsView({ bills, dark, products }) {
  const [range, setRange] = useState("week");
  const cutoff = new Date();
  if (range === "today") cutoff.setHours(0, 0, 0, 0);
  else if (range === "week") cutoff.setDate(cutoff.getDate() - 7);
  else if (range === "month") cutoff.setMonth(cutoff.getMonth() - 1);
  else cutoff.setFullYear(2000);

  const filtered = bills.filter((b) => new Date(b.date) >= cutoff);
  const revenue = filtered.reduce((s, b) => s + b.total, 0);
  const avgBill = filtered.length ? revenue / filtered.length : 0;
  const totalUnits = filtered.reduce(
    (s, b) => s + b.items.reduce((ss, i) => ss + i.qty, 0),
    0,
  );
  const cashSales = filtered
    .filter((b) => b.payMode === "Cash")
    .reduce((s, b) => s + b.total, 0);
  const upiSales = filtered
    .filter((b) => b.payMode === "UPI")
    .reduce((s, b) => s + b.total, 0);
  const creditSales = filtered
    .filter((b) => b.payMode === "Credit")
    .reduce((s, b) => s + b.total, 0);

  const productSales = {};
  filtered.forEach((b) =>
    b.items.forEach((i) => {
      productSales[i.name] = productSales[i.name] || { qty: 0, revenue: 0 };
      productSales[i.name].qty += i.qty;
      productSales[i.name].revenue += i.price * i.qty;
    }),
  );
  const top = Object.entries(productSales)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 6);

  const dailySales = {};
  filtered.forEach((b) => {
    const d = new Date(b.date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
    dailySales[d] = (dailySales[d] || 0) + b.total;
  });
  const days = Object.entries(dailySales).slice(-7);
  const maxDay = Math.max(...days.map(([, v]) => v), 1);

  const exportExcel = () => {
    const rows = [
      [
        "Bill ID",
        "Date",
        "Customer",
        "Items",
        "Subtotal",
        "Discount",
        "GST",
        "Total",
        "Payment",
      ],
    ];
    filtered.forEach((b) => {
      rows.push([
        b.id.slice(-6).toUpperCase(),
        new Date(b.date).toLocaleString("en-IN"),
        b.customerName || "Walk-in",
        b.items.map((i) => `${i.name}x${i.qty}`).join("; "),
        b.subtotal,
        b.discount || 0,
        b.gstAmt || 0,
        b.total,
        b.payMode || "Cash",
      ]);
    });
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-report-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        {[
          ["today", "Today"],
          ["week", "7 days"],
          ["month", "30 days"],
          ["all", "All"],
        ].map(([v, l]) => (
          <button
            key={v}
            onClick={() => setRange(v)}
            style={{
              flex: 1,
              padding: "8px 4px",
              border: "1.5px solid",
              borderColor:
                range === v
                  ? dark
                    ? "#fff"
                    : "#1a1a1a"
                  : dark
                    ? "#333"
                    : "#e8e8e8",
              borderRadius: 10,
              background:
                range === v
                  ? dark
                    ? "#fff"
                    : "#1a1a1a"
                  : dark
                    ? "#1e1e1e"
                    : "#fff",
              color:
                range === v
                  ? dark
                    ? "#1a1a1a"
                    : "#fff"
                  : dark
                    ? "#aaa"
                    : "#666",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {l}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 10,
          marginBottom: 14,
        }}
      >
        {[
          ["Revenue", fmt(revenue), "#27ae60"],
          ["Bills", filtered.length, "#2980b9"],
          ["Avg bill", fmt(Math.round(avgBill)), "#8e44ad"],
          ["Units sold", totalUnits, "#e67e22"],
        ].map(([l, v, c]) => (
          <div key={l} className="card" style={{ padding: "14px 16px" }}>
            <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>
              {l}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: c }}>{v}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div
          style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}
          className="txt"
        >
          Payment breakdown
        </div>
        {[
          ["Cash", cashSales, "#27ae60", "ti-cash"],
          ["UPI", upiSales, "#2980b9", "ti-qrcode"],
          ["Credit", creditSales, "#e74c3c", "ti-credit-card"],
        ].map(([l, v, c, icon]) => (
          <div
            key={l}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <i
              className={`ti ${icon}`}
              style={{ fontSize: 18, color: c, width: 22 }}
            />
            <span style={{ flex: 1, fontSize: 13 }} className="txt">
              {l}
            </span>
            <div
              style={{
                flex: 2,
                height: 6,
                background: dark ? "#2a2a2a" : "#f0f0f0",
                borderRadius: 3,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: revenue ? `${(v / revenue) * 100}%` : "0%",
                  background: c,
                  borderRadius: 3,
                }}
              />
            </div>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                minWidth: 60,
                textAlign: "right",
              }}
              className="txt"
            >
              {fmt(v)}
            </span>
          </div>
        ))}
      </div>

      {days.length > 0 && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}
            className="txt"
          >
            Daily sales
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 6,
              height: 100,
            }}
          >
            {days.map(([d, v]) => (
              <div
                key={d}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <span style={{ fontSize: 9, color: "#aaa" }}>
                  {fmt(v).replace("₹", "")}
                </span>
                <div
                  style={{
                    width: "100%",
                    background: dark ? "#fff" : "#1a1a1a",
                    borderRadius: "3px 3px 0 0",
                    height: Math.max(4, (v / maxDay) * 70),
                  }}
                />
                <span style={{ fontSize: 9, color: "#888" }}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {top.length > 0 && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}
            className="txt"
          >
            Top products
          </div>
          {top.map(([name, { qty, revenue: rev }], i) => (
            <div
              key={name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 0",
                borderBottom:
                  i < top.length - 1
                    ? `1px solid ${dark ? "#2a2a2a" : "#f5f5f5"}`
                    : "none",
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: dark ? "#2a2a2a" : "#f5f5f5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#888",
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div
                style={{ flex: 1, fontSize: 13, fontWeight: 500 }}
                className="txt"
              >
                {name}
              </div>
              <div style={{ fontSize: 12, color: "#888" }}>{qty} sold</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#27ae60" }}>
                {fmt(rev)}
              </div>
            </div>
          ))}
        </div>
      )}

      <button className="btn-green" onClick={exportExcel}>
        <i className="ti ti-file-spreadsheet" /> Export to Excel (.csv)
      </button>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#aaa" }}>
          <i
            className="ti ti-chart-bar"
            style={{ fontSize: 48, display: "block", marginBottom: 10 }}
          />
          <p style={{ fontSize: 14 }}>No sales for this period.</p>
        </div>
      )}
    </>
  );
}

function SettingsView({ settings, updateSettings, dark }) {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ ...settings });

  const save = () => {
    Object.entries(form).forEach(([k, v]) => updateSettings(k, v));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <div
        style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}
        className="txt"
      >
        Settings
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "#888",
            marginBottom: 12,
            textTransform: "uppercase",
            letterSpacing: ".5px",
          }}
        >
          Shop Details
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Shop Name
            </label>
            <input
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
            />
          </div>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Address
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Phone Number
            </label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              UPI ID
            </label>
            <input
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              placeholder="yourname@upi"
            />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "#888",
            marginBottom: 12,
            textTransform: "uppercase",
            letterSpacing: ".5px",
          }}
        >
          GST
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }} className="txt">
              Enable GST
            </div>
            <div style={{ fontSize: 12, color: "#888" }}>
              Add GST to bills automatically
            </div>
          </div>
          <button
            className="toggle"
            style={{
              background: form.gst ? "#27ae60" : dark ? "#333" : "#e0e0e0",
            }}
            onClick={() => setForm({ ...form, gst: !form.gst })}
          >
            <div
              className="toggle-circle"
              style={{ left: form.gst ? 23 : 3 }}
            />
          </button>
        </div>
        {form.gst && (
          <div>
            <label
              style={{
                fontSize: 12,
                color: "#888",
                display: "block",
                marginBottom: 4,
              }}
            >
              Default GST Rate
            </label>
            <div style={{ display: "flex", gap: 6 }}>
              {GST_RATES.filter((r) => r > 0).map((r) => (
                <button
                  key={r}
                  onClick={() => setForm({ ...form, gstRate: r })}
                  style={{
                    flex: 1,
                    padding: "8px 4px",
                    borderRadius: 8,
                    border: `1.5px solid ${form.gstRate === r ? "#27ae60" : dark ? "#333" : "#e8e8e8"}`,
                    background:
                      form.gstRate === r
                        ? dark
                          ? "#0d2b1a"
                          : "#f0fff4"
                        : dark
                          ? "#1e1e1e"
                          : "#fff",
                    color:
                      form.gstRate === r ? "#27ae60" : dark ? "#aaa" : "#555",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {r}%
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "#888",
            marginBottom: 12,
            textTransform: "uppercase",
            letterSpacing: ".5px",
          }}
        >
          Appearance
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }} className="txt">
              Dark Mode
            </div>
            <div style={{ fontSize: 12, color: "#888" }}>
              Switch to dark theme
            </div>
          </div>
          <button
            className="toggle"
            style={{
              background: form.darkMode ? "#27ae60" : dark ? "#333" : "#e0e0e0",
            }}
            onClick={() => setForm({ ...form, darkMode: !form.darkMode })}
          >
            <div
              className="toggle-circle"
              style={{ left: form.darkMode ? 23 : 3 }}
            />
          </button>
        </div>
      </div>

      <button className="btn1" onClick={save}>
        {saved ? (
          <>
            <i className="ti ti-check" /> Saved!
          </>
        ) : (
          <>
            <i className="ti ti-device-floppy" /> Save Settings
          </>
        )}
      </button>
    </div>
  );
}
