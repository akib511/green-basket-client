"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

import { useCallback, useEffect, useState } from "react";
import {
  Settings,
  Globe,
  Store,
  CreditCard,
  Truck,
  ShieldCheck,
  Save,
  RefreshCw,
  Image as ImageIcon,
  Clock,
  DollarSign,
  ShoppingBag,
  Bell,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

type Section =
  | "general"
  | "store"
  | "payment"
  | "delivery"
  | "system";

type SettingsState = {
  siteName: string;
  tagline: string;
  description: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  storeCommission: string;
  minimumOrder: string;
  defaultDeliveryCharge: string;
  freeDeliveryThreshold: string;
  estimatedDelivery: string;
  maintenanceMode: boolean;
  emailNotifications: boolean;
  orderNotifications: boolean;
  newCustomerRegistration: boolean;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const defaultSettings: SettingsState = {
  siteName: "GreenBasket",
  tagline: "Fresh Groceries, Delivered to Your Door",
  description:
    "Your trusted online grocery marketplace for fresh and quality products.",
  supportEmail: "support@greenbasket.com",
  supportPhone: "+880 1700-000000",
  currency: "BDT",
  storeCommission: "5",
  minimumOrder: "200",
  defaultDeliveryCharge: "50",
  freeDeliveryThreshold: "1000",
  estimatedDelivery: "30-60",
  maintenanceMode: false,
  emailNotifications: true,
  orderNotifications: true,
  newCustomerRegistration: true,
};

const sections = [
  { id: "general", label: "General", icon: Globe },
  { id: "store", label: "Store Settings", icon: Store },
  { id: "payment", label: "Payments", icon: CreditCard },
  { id: "delivery", label: "Delivery", icon: Truck },
  { id: "system", label: "System", icon: ShieldCheck },
] as const;

export default function AdminSettingsPage() {
  const [activeSection, setActiveSection] =
    useState<Section>("general");

  const [settings, setSettings] =
    useState<SettingsState>(defaultSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ============================================
  // GET SETTINGS
  // ============================================

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await apiFetch(
        `${API_URL}/api/admin/settings`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load settings"
        );
      }

      setSettings({
        ...defaultSettings,
        ...result.data.settings,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading settings"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => deferInEffect(() => {
    fetchSettings();
  }), [fetchSettings]);

  // ============================================
  // UPDATE LOCAL SETTINGS
  // ============================================

  const updateSetting = (
    key: keyof SettingsState,
    value: string | boolean
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));

    setSuccess("");
    setError("");
  };

  // ============================================
  // SAVE SETTINGS
  // ============================================

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await apiFetch(
        `${API_URL}/api/admin/settings`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(settings),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save settings"
        );
      }

      setSettings({
        ...defaultSettings,
        ...result.data.settings,
      });

      setSuccess("Settings updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving settings"
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // INPUT COMPONENT
  // ============================================

  const Input = ({
    label,
    value,
    onChange,
    placeholder,
    type = "text",
    description,
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
    description?: string;
  }) => (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
      />

      {description && (
        <p className="mt-1.5 text-xs text-gray-400">
          {description}
        </p>
      )}
    </div>
  );

  // ============================================
  // TOGGLE COMPONENT
  // ============================================

  const Toggle = ({
    enabled,
    onChange,
  }: {
    enabled: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        enabled ? "bg-emerald-500" : "bg-gray-300"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
          enabled ? "left-6" : "left-1"
        }`}
      />
    </button>
  );

  // ============================================
  // SETTING TOGGLE
  // ============================================

  const SettingToggle = ({
    icon: Icon,
    title,
    description,
    enabled,
    onChange,
  }: {
    icon: typeof Bell;
    title: string;
    description: string;
    enabled: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-5 last:border-0">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Icon size={19} />
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-800">
            {title}
          </h4>

          <p className="mt-1 text-xs leading-5 text-gray-500">
            {description}
          </p>
        </div>
      </div>

      <Toggle enabled={enabled} onChange={onChange} />
    </div>
  );

  // ============================================
  // SETTINGS CONTENT
  // ============================================

  const renderContent = () => {
    switch (activeSection) {
      case "general":
        return (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                General Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage your website information and contact details.
              </p>
            </div>

            <div className="mb-6 rounded-2xl border border-gray-100 bg-gray-50/70 p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ImageIcon size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800">
                    Website Branding
                  </h3>

                  <p className="text-xs text-gray-500">
                    Your marketplace identity
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Website Name"
                  value={settings.siteName}
                  onChange={(v) => updateSetting("siteName", v)}
                />

                <Input
                  label="Tagline"
                  value={settings.tagline}
                  onChange={(v) => updateSetting("tagline", v)}
                />
              </div>
            </div>

            <div className="grid gap-5">
              <Input
                label="Website Description"
                value={settings.description}
                onChange={(v) => updateSetting("description", v)}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Support Email"
                  value={settings.supportEmail}
                  onChange={(v) => updateSetting("supportEmail", v)}
                  type="email"
                />

                <Input
                  label="Support Phone"
                  value={settings.supportPhone}
                  onChange={(v) => updateSetting("supportPhone", v)}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Default Currency
                </label>

                <select
                  value={settings.currency}
                  onChange={(e) =>
                    updateSetting("currency", e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                >
                  <option value="BDT">
                    BDT - Bangladeshi Taka
                  </option>
                  <option value="USD">
                    USD - US Dollar
                  </option>
                  <option value="EUR">
                    EUR - Euro
                  </option>
                </select>
              </div>
            </div>
          </>
        );

      case "store":
        return (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                Store Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Configure marketplace fees and order requirements.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Store Commission (%)"
                type="number"
                value={settings.storeCommission}
                onChange={(v) =>
                  updateSetting("storeCommission", v)
                }
                description="Commission charged on each store order."
              />

              <Input
                label="Minimum Order Amount (৳)"
                type="number"
                value={settings.minimumOrder}
                onChange={(v) => updateSetting("minimumOrder", v)}
                description="Minimum amount required to place an order."
              />
            </div>

            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <div className="flex gap-3">
                <ShoppingBag
                  className="mt-1 shrink-0 text-emerald-600"
                  size={21}
                />

                <div>
                  <h3 className="font-semibold text-emerald-900">
                    Marketplace Commission
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-emerald-800">
                    The commission percentage determines how much
                    GreenBasket earns from store sales. This setting
                    is saved for future marketplace calculations.
                  </p>
                </div>
              </div>
            </div>
          </>
        );

      case "payment":
        return (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                Payment Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage your available payment methods.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <CreditCard size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900">
                      Stripe Payments
                    </h3>

                    <p className="text-xs text-gray-500">
                      Online payment integration
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                  Integrated
                </span>
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 size={18} />
                Stripe integration is configured on the server.
              </div>

              <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-800">
                  Security Notice
                </p>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                  Stripe Secret Key and Webhook Secret are managed
                  through server environment variables. They are
                  never exposed in this dashboard.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-800">
                Available Payment Method
              </h3>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <DollarSign size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Stripe Checkout
                    </p>

                    <p className="text-xs text-gray-500">
                      Secure online payments
                    </p>
                  </div>
                </div>

                <span className="text-xs font-semibold text-emerald-600">
                  Enabled
                </span>
              </div>
            </div>
          </>
        );

      case "delivery":
        return (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                Delivery Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Configure delivery charges and estimated delivery time.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Default Delivery Charge (৳)"
                type="number"
                value={settings.defaultDeliveryCharge}
                onChange={(v) =>
                  updateSetting("defaultDeliveryCharge", v)
                }
              />

              <Input
                label="Free Delivery Threshold (৳)"
                type="number"
                value={settings.freeDeliveryThreshold}
                onChange={(v) =>
                  updateSetting("freeDeliveryThreshold", v)
                }
                description="Orders above this amount qualify for free delivery."
              />

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Estimated Delivery Time
                </label>

                <select
                  value={settings.estimatedDelivery}
                  onChange={(e) =>
                    updateSetting("estimatedDelivery", e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                >
                  <option value="15-30">15–30 Minutes</option>
                  <option value="30-60">30–60 Minutes</option>
                  <option value="60-90">60–90 Minutes</option>
                  <option value="1-2">1–2 Hours</option>
                  <option value="1-2-days">1–2 Days</option>
                </select>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-orange-100 bg-orange-50 p-5">
              <div className="flex gap-3">
                <Clock
                  className="mt-1 shrink-0 text-orange-600"
                  size={21}
                />

                <div>
                  <h3 className="font-semibold text-orange-900">
                    Delivery Information
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-orange-800">
                    These settings define the default delivery
                    information shown to customers during checkout.
                  </p>
                </div>
              </div>
            </div>
          </>
        );

      case "system":
        return (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                System Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Control website availability and system notifications.
              </p>
            </div>

            <SettingToggle
              icon={Lock}
              title="Maintenance Mode"
              description="Temporarily disable customer access to the marketplace."
              enabled={settings.maintenanceMode}
              onChange={(v) =>
                updateSetting("maintenanceMode", v)
              }
            />

            <SettingToggle
              icon={Bell}
              title="Email Notifications"
              description="Enable system-generated email notifications."
              enabled={settings.emailNotifications}
              onChange={(v) =>
                updateSetting("emailNotifications", v)
              }
            />

            <SettingToggle
              icon={ShoppingBag}
              title="Order Notifications"
              description="Receive notifications when new orders are placed."
              enabled={settings.orderNotifications}
              onChange={(v) =>
                updateSetting("orderNotifications", v)
              }
            />

            <SettingToggle
              icon={Globe}
              title="Customer Registration"
              description="Allow new customers to register on GreenBasket."
              enabled={settings.newCustomerRegistration}
              onChange={(v) =>
                updateSetting("newCustomerRegistration", v)
              }
            />

            {settings.maintenanceMode && (
              <div className="mt-5 flex gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={20} className="shrink-0" />

                <p>
                  Maintenance mode is enabled. The backend must
                  enforce this setting before customer access is
                  actually restricted.
                </p>
              </div>
            )}
          </>
        );
    }
  };

  // ============================================
  // MAIN UI
  // ============================================

  return (
    <div className="min-h-screen w-full bg-[#F4F7F1] px-1 py-4 sm:px-2 lg:px-2">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <Settings size={16} />
              ADMINISTRATION
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Settings
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your marketplace configuration and preferences.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchSettings}
              disabled={loading || saving}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={handleSave}
              disabled={loading || saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {/* Settings Layout */}
        <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">

          {/* Sidebar */}
          <aside className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
            <p className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-gray-400">
              Configuration
            </p>

            <div className="space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                const active = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    onClick={() =>
                      setActiveSection(section.id as Section)
                    }
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                      active
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <Icon size={19} />
                    {section.label}

                    {active && (
                      <span className="ml-auto h-2 w-2 rounded-full bg-emerald-500" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl bg-[#F4F8F4] p-4">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                <ShieldCheck size={19} />
              </div>

              <h4 className="text-sm font-bold text-gray-800">
                Secure Settings
              </h4>

              <p className="mt-1 text-xs leading-5 text-gray-500">
                Your marketplace configuration is accessible to
                authorized administrators only.
              </p>
            </div>
          </aside>

          {/* Main Content */}
          <main className="min-h-[450px] rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
            {loading ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center">
                <Loader2
                  size={35}
                  className="animate-spin text-emerald-600"
                />

                <p className="mt-4 text-sm font-medium text-gray-500">
                  Loading settings...
                </p>
              </div>
            ) : (
              <>
                {renderContent()}

                <div className="mt-8 flex flex-col justify-between gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
                  <p className="text-xs text-gray-400">
                    Your changes will be saved to the database.
                  </p>

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={16} />
                    )}

                    {saving ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              </>
            )}
          </main>
        </div>

        {/* Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-gray-400">
          <span>GreenBasket Admin Panel</span>

          <span className="flex items-center gap-1.5">
            <RefreshCw size={12} />
            Settings Management
          </span>
        </div>
      </div>
    </div>
  );
}