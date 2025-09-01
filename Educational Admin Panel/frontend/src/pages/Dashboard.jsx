import React, { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  BookOpen,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import Card from "../components/Card";
import PieChart from "../components/PieChart";
import api from "../api";

const Dashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    staff: 0,
    courses: 12, // Dummy data
    fees: 15000, // Dummy data
  });
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    studentsByClass: [],
    staffByRole: [],
    monthlyStats: [],
  });

  useEffect(() => {
    fetchStats();
    fetchAnalytics();
  }, []);

  const fetchStats = async () => {
    try {
      const [studentsRes, staffRes] = await Promise.all([
        api.get("/students"),
        api.get("/staff"),
      ]);

      setStats({
        students: studentsRes.data.length,
        staff: staffRes.data.length,
        courses: 12, // Dummy data
        fees: 15000, // Dummy data
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const [studentsRes, staffRes] = await Promise.all([
        api.get("/students"),
        api.get("/staff"),
      ]);

      // Process students by class
      const studentsByClass = studentsRes.data.reduce((acc, student) => {
        acc[student.class] = (acc[student.class] || 0) + 1;
        return acc;
      }, {});

      // Process staff by role
      const staffByRole = staffRes.data.reduce((acc, staff) => {
        acc[staff.role] = (acc[staff.role] || 0) + 1;
        return acc;
      }, {});

      setAnalytics({
        studentsByClass: Object.entries(studentsByClass).map(
          ([key, value]) => ({
            label: key,
            value,
          })
        ),
        staffByRole: Object.entries(staffByRole).map(([key, value]) => ({
          label: key,
          value,
        })),
        monthlyStats: [
          { month: "Jan", students: 45, staff: 12 },
          { month: "Feb", students: 52, staff: 15 },
          { month: "Mar", students: 48, staff: 14 },
          { month: "Apr", students: 61, staff: 16 },
          { month: "May", students: 55, staff: 18 },
          { month: "Jun", students: stats.students, staff: stats.staff },
        ],
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
    }
  };

  const cards = [
    {
      title: "Total Students",
      value: stats.students,
      icon: Users,
      color: "blue",
      trend: "+12% from last month",
    },
    {
      title: "Total Staff",
      value: stats.staff,
      icon: UserCheck,
      color: "green",
      trend: "+8% from last month",
    },
    {
      title: "Total Courses",
      value: stats.courses,
      icon: BookOpen,
      color: "yellow",
      trend: "No change",
    },
    {
      title: "Total Fees",
      value: `$${stats.fees.toLocaleString()}`,
      icon: DollarSign,
      color: "purple",
      trend: "+15% from last month",
    },
  ];

  // Chart data
  const userDistributionData = {
    labels: ["Students", "Staff"],
    data: [stats.students, stats.staff],
  };

  const departmentData = {
    labels: ["Academic", "Administration", "Support", "Others"],
    data: [8, 4, 3, 2],
  };

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow p-6 animate-pulse"
            >
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow p-6 animate-pulse"
            >
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">
          Welcome back! Here's what's happening at your school.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600">{card.trend}</span>
                </div>
              </div>
              <div
                className={`p-3 rounded-full ${
                  card.color === "blue"
                    ? "bg-blue-100"
                    : card.color === "green"
                    ? "bg-green-100"
                    : card.color === "yellow"
                    ? "bg-yellow-100"
                    : "bg-purple-100"
                }`}
              >
                <card.icon
                  className={`h-8 w-8 ${
                    card.color === "blue"
                      ? "text-blue-600"
                      : card.color === "green"
                      ? "text-green-600"
                      : card.color === "yellow"
                      ? "text-yellow-600"
                      : "text-purple-600"
                  }`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* User Distribution Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              User Distribution
            </h3>
            <div className="text-sm text-gray-500">
              Total: {stats.students + stats.staff}
            </div>
          </div>
          <PieChart
            data={userDistributionData}
            colors={["#3B82F6", "#10B981"]}
            height={300}
          />
        </div>

        {/* Department Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Department Distribution
            </h3>
            <div className="text-sm text-gray-500">Staff by Department</div>
          </div>
          <PieChart
            data={departmentData}
            colors={["#EF4444", "#F59E0B", "#8B5CF6", "#06B6D4"]}
            height={300}
          />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Recent Activity
        </h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-lg">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                New student registered
              </p>
              <p className="text-xs text-gray-500">
                John Doe joined 10th Grade - 2 hours ago
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                Staff member added
              </p>
              <p className="text-xs text-gray-500">
                Jane Smith joined as Teacher - 5 hours ago
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-4 bg-yellow-50 rounded-lg">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                Settings updated
              </p>
              <p className="text-xs text-gray-500">
                Institute information modified - 1 day ago
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
