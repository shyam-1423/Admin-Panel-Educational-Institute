import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Filter,
  Download,
  BookOpen,
  DollarSign,
  CheckCircle,
} from "lucide-react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import FormInput from "../components/FormInput";
import api from "../api";

const courseOptions = [
  "Web Development",
  "Data Science",
  "Cybersecurity",
  "Mobile App Development",
  "Cloud Computing",
  "AI & Machine Learning",
  "Networking",
  "Database Management",
  "Software Testing",
  "DevOps",
  "UI/UX Design",
  "Blockchain",
];

const statusOptions = ["Active", "Inactive", "Completed"];

const Students = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [notification, setNotification] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    class: "",
    course: "",
    fees: "",
    status: "Active",
    email: "",
    contact: "",
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchStudents();
  }, []);

  // Filter students based on search and selections
  useEffect(() => {
    let filtered = students;

    if (searchTerm) {
      filtered = filtered.filter(
        (student) =>
          student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.contact.includes(searchTerm) ||
          student.course?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedClass) {
      filtered = filtered.filter((student) => student.class === selectedClass);
    }

    if (selectedCourse) {
      filtered = filtered.filter(
        (student) => student.course === selectedCourse
      );
    }

    if (selectedStatus) {
      filtered = filtered.filter(
        (student) => student.status === selectedStatus
      );
    }

    setFilteredStudents(filtered);
  }, [students, searchTerm, selectedClass, selectedCourse, selectedStatus]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await api.get("/students");
      setStudents(response.data);
      showNotification("Students loaded successfully", "success");
    } catch (error) {
      console.error("Error fetching students:", error);
      showNotification("Failed to load students", "error");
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

    if (!formData.class.trim()) {
      errors.class = "Class is required";
    }

    if (!formData.course) {
      errors.course = "Please select a course";
    }

    if (!formData.fees.trim()) {
      errors.fees = "Fees is required";
    } else if (
      isNaN(parseFloat(formData.fees)) ||
      parseFloat(formData.fees) <= 0
    ) {
      errors.fees = "Fees must be a positive number";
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

    // Check for duplicate email (excluding current student when editing)
    const duplicateEmail = students.find(
      (student) =>
        student.email === formData.email &&
        (!editingStudent || student._id !== editingStudent._id)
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
      if (editingStudent) {
        await api.put(`/students/${editingStudent._id}`, formData);
        showNotification("Student updated successfully", "success");
      } else {
        await api.post("/students", formData);
        showNotification("Student added successfully", "success");
      }

      fetchStudents();
      closeModal();
    } catch (error) {
      console.error("Error saving student:", error);
      showNotification(
        error.response?.data?.message || "Failed to save student",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      class: student.class,
      course: student.course || "",
      fees: student.fees || "",
      status: student.status || "Active",
      email: student.email,
      contact: student.contact,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const student = students.find((s) => s._id === id);
    if (window.confirm(`Are you sure you want to delete ${student?.name}?`)) {
      try {
        await api.delete(`/students/${id}`);
        showNotification("Student deleted successfully", "success");
        fetchStudents();
      } catch (error) {
        console.error("Error deleting student:", error);
        showNotification("Failed to delete student", "error");
      }
    }
  };

  const handleAdd = () => {
    setEditingStudent(null);
    setFormData({
      name: "",
      class: "",
      course: "",
      fees: "",
      status: "Active",
      email: "",
      contact: "",
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
    setFormData({
      name: "",
      class: "",
      course: "",
      fees: "",
      status: "Active",
      email: "",
      contact: "",
    });
    setFormErrors({});
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const exportToCSV = () => {
    const csvContent = [
      ["Name", "Class", "Course", "Fees", "Status", "Email", "Contact"],
      ...filteredStudents.map((student) => [
        student.name,
        student.class,
        student.course,
        student.fees,
        student.status,
        student.email,
        student.contact,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "students.csv";
    a.click();
    window.URL.revokeObjectURL(url);
    showNotification("Students exported successfully", "success");
  };

  const getUniqueClasses = () => {
    return [...new Set(students.map((student) => student.class))].sort();
  };

  const getUniqueCourses = () => {
    return [
      ...new Set(students.map((student) => student.course).filter(Boolean)),
    ].sort();
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      Active: "bg-green-100 text-green-800",
      Inactive: "bg-red-100 text-red-800",
      Completed: "bg-blue-100 text-blue-800",
    };
    return statusColors[status] || "bg-gray-100 text-gray-800";
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "class", label: "Class" },
    {
      key: "course",
      label: "Course",
      render: (value) => (
        <span className="text-blue-600 font-medium">{value}</span>
      ),
    },
    {
      key: "fees",
      label: "Fees",
      render: (value) => (
        <span className="text-green-600 font-semibold">
          ${parseFloat(value || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (value) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(
            value
          )}`}
        >
          {value}
        </span>
      ),
    },
    { key: "email", label: "Email" },
    { key: "contact", label: "Contact" },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg ${
            notification.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Students Management
            </h1>
            <p className="text-gray-600 mt-1">
              Total: {filteredStudents.length} students
              {searchTerm || selectedClass || selectedCourse || selectedStatus
                ? ` (filtered from ${students.length})`
                : ""}
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={exportToCSV}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              disabled={filteredStudents.length === 0}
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
              Add Student
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4 border">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-blue-100">
                <BookOpen className="h-5 w-5 text-blue-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">
                  Total Courses
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {courseOptions.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-green-100">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">
                  Active Students
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {students.filter((s) => s.status === "Active").length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-purple-100">
                <DollarSign className="h-5 w-5 text-purple-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Total Fees</p>
                <p className="text-2xl font-bold text-gray-900">
                  $
                  {students
                    .reduce((sum, s) => sum + (parseFloat(s.fees) || 0), 0)
                    .toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-yellow-100">
                <CheckCircle className="h-5 w-5 text-yellow-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {students.filter((s) => s.status === "Completed").length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search by name, email, contact, or course..."
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
              >
                <option value="">All Classes</option>
                {getUniqueClasses().map((className) => (
                  <option key={className} value={className}>
                    {className}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                <option value="">All Courses</option>
                {getUniqueCourses().map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <CheckCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="">All Status</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedClass("");
                setSelectedCourse("");
                setSelectedStatus("");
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
          data={filteredStudents}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingStudent ? "Edit Student" : "Add New Student"}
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
              placeholder="Enter student's full name"
            />

            <FormInput
              label="Class"
              name="class"
              type="text"
              value={formData.class}
              onChange={handleChange}
              error={formErrors.class}
              required
              placeholder="e.g., 10th Grade"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Course <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <select
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  required
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    formErrors.course
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                >
                  <option value="">Select Course</option>
                  {courseOptions.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>
              {formErrors.course && (
                <p className="text-red-600 text-sm">{formErrors.course}</p>
              )}
            </div>

            <FormInput
              label="Fees"
              name="fees"
              type="number"
              value={formData.fees}
              onChange={handleChange}
              error={formErrors.fees}
              required
              placeholder="Enter course fees"
              icon={DollarSign}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Course Status <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CheckCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-colors"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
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
              placeholder="student@example.com"
            />
          </div>

          <FormInput
            label="Contact Number"
            name="contact"
            type="tel"
            value={formData.contact}
            onChange={handleChange}
            error={formErrors.contact}
            required
            placeholder="10-digit phone number"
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
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : editingStudent
                ? "Update Student"
                : "Add Student"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Students;
