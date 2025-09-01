import React, { useState, useEffect, useCallback } from "react";
import {
  Save,
  Upload,
  Globe,
  Phone,
  Mail,
  MapPin,
  Building,
  Camera,
  Settings as SettingsIcon,
} from "lucide-react";
import FormInput from "../components/FormInput";
import api from "../api";

const Settings = () => {
  const [formData, setFormData] = useState({
    instituteName: "",
    logo: "",
    contactInfo: {
      phone: "",
      email: "",
      address: "",
    },
    theme: {
      primaryColor: "#3B82F6",
      secondaryColor: "#10B981",
      darkMode: false,
    },
    features: {
      enableNotifications: true,
      enableReports: true,
      enableExports: true,
    },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [notification, setNotification] = useState(null);
  const [activeTab, setActiveTab] = useState("general");
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await api.get("/settings");
      setFormData(response.data);
      showNotification("Settings loaded successfully", "success");
    } catch (error) {
      console.error("Error fetching settings:", error);
      showNotification("Failed to load settings", "error");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.instituteName.trim()) {
      errors.instituteName = "Institute name is required";
    } else if (formData.instituteName.length < 3) {
      errors.instituteName = "Institute name must be at least 3 characters";
    }

    if (!formData.contactInfo.phone.trim()) {
      errors["contactInfo.phone"] = "Phone number is required";
    } else if (!/^\+?[\d\s\-()]{10,}$/.test(formData.contactInfo.phone)) {
      errors["contactInfo.phone"] = "Please enter a valid phone number";
    }

    if (!formData.contactInfo.email.trim()) {
      errors["contactInfo.email"] = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactInfo.email)) {
      errors["contactInfo.email"] = "Please enter a valid email address";
    }

    if (!formData.contactInfo.address.trim()) {
      errors["contactInfo.address"] = "Address is required";
    } else if (formData.contactInfo.address.length < 10) {
      errors["contactInfo.address"] = "Please provide a complete address";
    }

    if (
      formData.logo &&
      !/^https?:\/\/.+\.(jpg|jpeg|png|gif|svg)$/i.test(formData.logo)
    ) {
      errors.logo = "Please enter a valid image URL";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = useCallback(
    (e) => {
      const { name, value, type, checked } = e.target;
      const finalValue = type === "checkbox" ? checked : value;

      setFormData((prev) => {
        const newData = { ...prev };

        if (name.includes(".")) {
          const keys = name.split(".");
          let current = newData;

          for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) current[keys[i]] = {};
            current = current[keys[i]] = { ...current[keys[i]] };
          }
          current[keys[keys.length - 1]] = finalValue;
        } else {
          newData[name] = finalValue;
        }

        return newData;
      });

      setHasChanges(true);

      // Clear field error when user starts typing
      if (formErrors[name]) {
        setFormErrors((prev) => ({ ...prev, [name]: "" }));
      }
    },
    [formErrors]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      await api.put("/settings", formData);
      setHasChanges(false);
      showNotification("Settings updated successfully!", "success");
    } catch (error) {
      console.error("Error updating settings:", error);
      showNotification(
        error.response?.data?.message ||
          "Error updating settings. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showNotification("File size must be less than 5MB", "error");
      return;
    }

    if (!file.type.startsWith("image/")) {
      showNotification("Please select an image file", "error");
      return;
    }

    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append("logo", file);

      // Simulated upload - replace with actual upload endpoint
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData((prev) => ({ ...prev, logo: e.target.result }));
        setHasChanges(true);
        showNotification("Logo uploaded successfully", "success");
      };
      reader.readAsDataURL(file);
    } catch (error) {
      showNotification("Failed to upload logo", "error");
    } finally {
      setUploadingLogo(false);
    }
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const resetForm = () => {
    fetchSettings();
    setHasChanges(false);
    showNotification("Changes discarded", "info");
  };

  const tabs = [
    { id: "general", label: "General", icon: Building },
    { id: "contact", label: "Contact", icon: Phone },
  ];

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Settings</h1>
        <div className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
          <div className="space-y-6">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all ${
            notification.type === "success"
              ? "bg-green-500 text-white"
              : notification.type === "error"
              ? "bg-red-500 text-white"
              : "bg-blue-500 text-white"
          }`}
        >
          <div className="flex items-center">
            {notification.type === "success" && (
              <svg
                className="w-5 h-5 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            {notification.message}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">
          Manage your institution's settings and preferences
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm">
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            {/* Error Summary */}
            {Object.keys(formErrors).length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="text-red-800 font-medium mb-2">
                  Please fix the following errors:
                </h4>
                <ul className="text-red-700 text-sm space-y-1">
                  {Object.values(formErrors).map((error, idx) => (
                    <li key={idx}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* General Tab */}
            {activeTab === "general" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  General Information
                </h3>

                <FormInput
                  label="Institute Name"
                  name="instituteName"
                  type="text"
                  value={formData.instituteName}
                  onChange={handleChange}
                  error={formErrors.instituteName}
                  required
                  placeholder="Enter your institute name"
                  icon={Building}
                />

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Logo <span className="text-gray-500">(optional)</span>
                  </label>

                  {/* Logo Preview */}
                  {formData.logo && (
                    <div className="mb-4">
                      <img
                        src={formData.logo}
                        alt="Institute Logo"
                        className="h-20 w-20 object-cover rounded-lg border border-gray-300"
                      />
                    </div>
                  )}

                  <div className="flex space-x-4">
                    <FormInput
                      label=""
                      name="logo"
                      type="url"
                      value={formData.logo}
                      onChange={handleChange}
                      error={formErrors.logo}
                      placeholder="https://example.com/logo.png"
                      icon={Globe}
                      className="flex-1"
                    />

                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                        id="logo-upload"
                      />
                      <label
                        htmlFor="logo-upload"
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer flex items-center transition-colors"
                      >
                        {uploadingLogo ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                        ) : (
                          <Upload className="h-4 w-4 mr-2" />
                        )}
                        {uploadingLogo ? "Uploading..." : "Upload"}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Contact Tab */}
            {activeTab === "contact" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Contact Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormInput
                    label="Phone Number"
                    name="contactInfo.phone"
                    type="tel"
                    value={formData.contactInfo.phone}
                    onChange={handleChange}
                    error={formErrors["contactInfo.phone"]}
                    required
                    placeholder="+1 (555) 123-4567"
                    icon={Phone}
                  />

                  <FormInput
                    label="Email Address"
                    name="contactInfo.email"
                    type="email"
                    value={formData.contactInfo.email}
                    onChange={handleChange}
                    error={formErrors["contactInfo.email"]}
                    required
                    placeholder="info@institute.com"
                    icon={Mail}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400 h-4 w-4" />
                    <textarea
                      name="contactInfo.address"
                      value={formData.contactInfo.address}
                      onChange={handleChange}
                      rows={4}
                      required
                      placeholder="Enter complete address"
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        formErrors["contactInfo.address"]
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                    />
                  </div>
                  {formErrors["contactInfo.address"] && (
                    <p className="text-red-600 text-sm flex items-center">
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {formErrors["contactInfo.address"]}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Appearance Tab */}
            {activeTab === "appearance" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Appearance Settings
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Primary Color
                    </label>
                    <input
                      type="color"
                      name="theme.primaryColor"
                      value={formData.theme.primaryColor}
                      onChange={handleChange}
                      className="h-10 w-full rounded border border-gray-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Secondary Color
                    </label>
                    <input
                      type="color"
                      name="theme.secondaryColor"
                      value={formData.theme.secondaryColor}
                      onChange={handleChange}
                      className="h-10 w-full rounded border border-gray-300"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="theme.darkMode"
                    checked={formData.theme.darkMode}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Enable Dark Mode
                  </label>
                </div>
              </div>
            )}

            {/* Features Tab */}
            {activeTab === "features" && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Feature Settings
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Email Notifications
                      </label>
                      <p className="text-sm text-gray-500">
                        Receive email notifications for important updates
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="features.enableNotifications"
                      checked={formData.features.enableNotifications}
                      onChange={handleChange}
                      className="h-4 w-4 text-blue-600 rounded"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Advanced Reports
                      </label>
                      <p className="text-sm text-gray-500">
                        Enable detailed analytics and reporting features
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="features.enableReports"
                      checked={formData.features.enableReports}
                      onChange={handleChange}
                      className="h-4 w-4 text-blue-600 rounded"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Data Export
                      </label>
                      <p className="text-sm text-gray-500">
                        Allow users to export data in various formats
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="features.enableExports"
                      checked={formData.features.enableExports}
                      onChange={handleChange}
                      className="h-4 w-4 text-blue-600 rounded"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                {hasChanges && "• Unsaved changes"}
              </div>
              <div className="flex space-x-3">
                {hasChanges && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Discard Changes
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving || !hasChanges}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center"
                >
                  {saving && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  )}
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
