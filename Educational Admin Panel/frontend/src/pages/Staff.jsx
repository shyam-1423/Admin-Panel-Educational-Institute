import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Filter,
  Download,
  UserCheck,
  Mail,
  Phone,
  Briefcase,
  Shield,
  Users,
  Headphones,
  UserCog,
} from "lucide-react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import FormInput from "../components/FormInput";
import api from "../api";

const roleOptions = [
  { value: "Branch Manager", icon: Shield, color: "red" },
  { value: "Faculty", icon: UserCheck, color: "blue" },
  { value: "Accountant", icon: Briefcase, color: "green" },
  { value: "Counsellor", icon: Users, color: "yellow" },
  { value: "Tele Caller", icon: Headphones, color: "purple" },
  { value: "Receptionist", icon: UserCog, color: "indigo" },
];

const Staff = () => {
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [notification, setNotification] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    role: "",
    email: "",
    contact: "",
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchStaff();
  }, []);

  // Filter staff based on search and role selection
  useEffect(() => {
    let filtered = staff;

    if (searchTerm) {
      filtered = filtered.filter(
        (staffMember) =>
          staffMember.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          staffMember.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          staffMember.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
          staffMember.contact.includes(searchTerm)
      );
    }

    if (selectedRole) {
      filtered = filtered.filter(
        (staffMember) => staffMember.role === selectedRole
      );
    }

    setFilteredStaff(filtered);
  }, [staff, searchTerm, selectedRole]);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const response = await api.get("/staff");
      setStaff(response.data);
      showNotification("Staff loaded successfully", "success");
    } catch (error) {
      console.error("Error fetching staff:", error);
      showNotification("Failed to load staff", "error");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    } else if (formData.name.length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    if (!formData.role) {
      errors.role = "Please select a role";
    } else if (!roleOptions.some((option) => option.value === formData.role)) {
      errors.role = "Please select a valid role";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!formData.contact.trim()) {
      errors.contact = "Contact is required";
    } else if (!/^\d{10}$/.test(formData.contact.replace(/\D/g, ""))) {
      errors.contact = "Contact must be a valid 10-digit number";
    }

    // Check for duplicate email (excluding current staff when editing)
    const duplicateEmail = staff.find(
      (staffMember) =>
        staffMember.email === formData.email &&
        (!editingStaff || staffMember._id !== editingStaff._id)
    );
    if (duplicateEmail) {
      errors.email = "Email already exists";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));

      // Clear specific field error when user starts typing
      if (formErrors[name]) {
        setFormErrors((prev) => ({ ...prev, [name]: "" }));
      }
    },
    [formErrors]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (editingStaff) {
        await api.put(`/staff/${editingStaff._id}`, formData);
        showNotification("Staff updated successfully", "success");
      } else {
        await api.post("/staff", formData);
        showNotification("Staff added successfully", "success");
      }

      fetchStaff();
      closeModal();
    } catch (error) {
      console.error("Error saving staff:", error);
      showNotification(
        error.response?.data?.message || "Failed to save staff member",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (staffMember) => {
    setEditingStaff(staffMember);
    setFormData({
      name: staffMember.name,
      role: staffMember.role,
      email: staffMember.email,
      contact: staffMember.contact,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const staffMember = staff.find((s) => s._id === id);
    if (
      window.confirm(`Are you sure you want to delete ${staffMember?.name}?`)
    ) {
      try {
        await api.delete(`/staff/${id}`);
        showNotification("Staff member deleted successfully", "success");
        fetchStaff();
      } catch (error) {
        console.error("Error deleting staff:", error);
        showNotification("Failed to delete staff member", "error");
      }
    }
  };

  const handleAdd = () => {
    setEditingStaff(null);
    setFormData({ name: "", role: "", email: "", contact: "" });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingStaff(null);
    setFormData({ name: "", role: "", email: "", contact: "" });
    setFormErrors({});
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const exportToCSV = () => {
    const csvContent = [
      ["Name", "Role", "Email", "Contact"],
      ...filteredStaff.map((staffMember) => [
        staffMember.name,
        staffMember.role,
        staffMember.email,
        staffMember.contact,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "staff.csv";
    a.click();
    window.URL.revokeObjectURL(url);
    showNotification("Staff exported successfully", "success");
  };

  const getRoleStats = () => {
    const stats = {};
    roleOptions.forEach((option) => {
      stats[option.value] = staff.filter((s) => s.role === option.value).length;
    });
    return stats;
  };

  const getColorClasses = (color) => {
    const colorMap = {
      red: "bg-red-100 text-red-600",
      blue: "bg-blue-100 text-blue-600",
      green: "bg-green-100 text-green-600",
      yellow: "bg-yellow-100 text-yellow-600",
      purple: "bg-purple-100 text-purple-600",
      indigo: "bg-indigo-100 text-indigo-600",
    };
    return colorMap[color] || "bg-gray-100 text-gray-600";
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "role", label: "Role" },
    { key: "email", label: "Email" },
    { key: "contact", label: "Contact" },
  ];

  const roleStats = getRoleStats();

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all ${
            notification.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          <div className="flex items-center">
            {notification.type === "success" ? (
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
            ) : (
              <svg
                className="w-5 h-5 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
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
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Staff Management
            </h1>
            <p className="text-gray-600 mt-1">
              Total: {filteredStaff.length} staff members
              {searchTerm || selectedRole
                ? ` (filtered from ${staff.length})`
                : ""}
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={exportToCSV}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              disabled={filteredStaff.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </button>
            <button
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              disabled={submitting}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Staff
            </button>
          </div>
        </div>

        {/* Role Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          {roleOptions.map((option) => {
            const Icon = option.icon;
            return (
              <div
                key={option.value}
                className="bg-white rounded-lg shadow-sm p-4 border"
              >
                <div className="flex items-center">
                  <div
                    className={`p-2 rounded-full ${getColorClasses(
                      option.color
                    )}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="ml-3">
                    <p className="text-xs font-medium text-gray-500">
                      {option.value}
                    </p>
                    <p className="text-xl font-bold text-gray-900">
                      {roleStats[option.value] || 0}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search by name, role, email, or contact..."
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                <option value="">All Roles</option>
                {roleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.value}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedRole("");
              }}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm">
        <Table
          columns={columns}
          data={filteredStaff}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingStaff ? "Edit Staff Member" : "Add New Staff Member"}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="Full Name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              error={formErrors.name}
              required
              placeholder="Enter staff member's full name"
              icon={UserCheck}
            />

            <div className="space-y-2">
              <label
                htmlFor="role"
                className="block text-sm font-medium text-gray-700"
              >
                Role <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    formErrors.role
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                >
                  <option value="">Select Role</option>
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.value}
                    </option>
                  ))}
                </select>
              </div>
              {formErrors.role && (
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
                  {formErrors.role}
                </p>
              )}
            </div>
          </div>

          <FormInput
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={formErrors.email}
            required
            placeholder="staff@example.com"
            icon={Mail}
          />

          <FormInput
            label="Contact Number"
            name="contact"
            type="tel"
            value={formData.contact}
            onChange={handleChange}
            error={formErrors.contact}
            required
            placeholder="10-digit phone number"
            icon={Phone}
          />

          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={closeModal}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center"
              disabled={submitting}
            >
              {submitting && (
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              )}
              {submitting
                ? "Saving..."
                : editingStaff
                ? "Update Staff"
                : "Add Staff"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Staff;
