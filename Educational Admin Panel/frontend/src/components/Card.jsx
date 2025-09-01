import React from "react";

const Card = ({ title, value, icon: Icon, color = "blue", trend }) => {
  const colorClasses = {
    blue: "bg-blue-500 text-blue-600 bg-blue-100",
    green: "bg-green-500 text-green-600 bg-green-100",
    yellow: "bg-yellow-500 text-yellow-600 bg-yellow-100",
    purple: "bg-purple-500 text-purple-600 bg-purple-100",
  };

  const [bgColor, textColor, iconBg] = colorClasses[color].split(" ");

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
          {trend && (
            <p className="text-sm text-green-600 flex items-center">
              <svg
                className="w-4 h-4 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${iconBg}`}>
          <Icon className={`h-8 w-8 ${textColor}`} />
        </div>
      </div>
    </div>
  );
};

export default Card;
