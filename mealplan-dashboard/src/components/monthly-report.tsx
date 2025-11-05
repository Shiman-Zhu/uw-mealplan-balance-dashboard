import { useAppContext } from "../App";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Award, AlertTriangle, CheckCircle } from "lucide-react";
import React from "react";

export function MonthlyReport() {
  const { categories, transactions, settings } = useAppContext();

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const currencySymbol = settings.currency === "CAD" ? "CA$" : "$";

  const formatCurrency = (value: number) => {
    return `${currencySymbol}${value.toFixed(2)}`;
  };

  // Calculate current month spending by category
  const currentMonthSpending = categories.map((category) => {
    const spent = transactions
      .filter((t) => {
        const date = new Date(t.date);
        return (
          t.categoryId === category.id &&
          t.type === "expense" &&
          date.getMonth() === currentMonth &&
          date.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      categoryId: category.id,
      categoryName: category.name,
      color: category.color,
      currentSpent: spent,
      goal: category.monthlyGoal,
    };
  });

  // Calculate previous month spending by category
  const previousMonthSpending = categories.map((category) => {
    const spent = transactions
      .filter((t) => {
        const date = new Date(t.date);
        return (
          t.categoryId === category.id &&
          t.type === "expense" &&
          date.getMonth() === previousMonth &&
          date.getFullYear() === previousYear
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      categoryId: category.id,
      previousSpent: spent,
    };
  });

  // Combine data for comparison
  const comparisonData = currentMonthSpending.map((current) => {
    const previous = previousMonthSpending.find((p) => p.categoryId === current.categoryId);
    const previousSpent = previous?.previousSpent || 0;
    const change = previousSpent > 0 ? ((current.currentSpent - previousSpent) / previousSpent) * 100 : 0;

    return {
      ...current,
      previousSpent,
      change,
      isDecrease: change < 0,
      isIncrease: change > 0,
    };
  });

  // Chart data for comparison
  const chartData = comparisonData.map((item) => ({
    name: item.categoryName,
    "This Month": item.currentSpent,
    "Last Month": item.previousSpent,
  }));

  // Achievements and warnings
  const achievements = comparisonData
    .filter((item) => item.currentSpent <= item.goal && item.isDecrease)
    .sort((a, b) => a.change - b.change)
    .slice(0, 3);

  const warnings = comparisonData
    .filter((item) => item.currentSpent > item.goal)
    .sort((a, b) => b.currentSpent - a.currentSpent);

  const onTrack = comparisonData.filter(
    (item) => item.currentSpent <= item.goal && item.currentSpent > 0
  );

  // Last 6 months trend
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const targetDate = new Date(currentYear, currentMonth - i, 1);
    const month = targetDate.getMonth();
    const year = targetDate.getFullYear();

    const totalSpent = transactions
      .filter((t) => {
        const date = new Date(t.date);
        return (
          t.type === "expense" &&
          date.getMonth() === month &&
          date.getFullYear() === year
        );
      })
      .reduce((sum: number, t) => sum + t.amount, 0);

    (monthlyTrend as { month: string; spent: number }[]).push({
      month: targetDate.toLocaleDateString("en-US", { month: "short" }),
      ...{spent: totalSpent}});
  }

  const currentMonthName = new Date(currentYear, currentMonth).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const previousMonthName = new Date(previousYear, previousMonth).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-gray-900 dark:text-white mb-2">Monthly Report</h3>
        <p className="text-gray-500 dark:text-gray-400">{currentMonthName}</p>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-green-700 dark:text-green-300 text-sm">On Track</p>
              <h3 className="text-green-900 dark:text-green-100 mt-1">
                {onTrack.length} {onTrack.length === 1 ? "Category" : "Categories"}
              </h3>
            </div>
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-700 dark:text-blue-300 text-sm">Achievements</p>
              <h3 className="text-blue-900 dark:text-blue-100 mt-1">
                {achievements.length} {achievements.length === 1 ? "Improvement" : "Improvements"}
              </h3>
            </div>
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-red-700 dark:text-red-300 text-sm">Over Budget</p>
              <h3 className="text-red-900 dark:text-red-100 mt-1">
                {warnings.length} {warnings.length === 1 ? "Category" : "Categories"}
              </h3>
            </div>
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/40 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Comparison Chart */}
      <Card className="p-6">
        <h3 className="text-gray-900 dark:text-white mb-4">
          Month Comparison: {currentMonthName} vs {previousMonthName}
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: "#6B7280" }} />
              <YAxis tick={{ fill: "#6B7280" }} />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Bar dataKey="This Month" fill="#3B82F6" />
              <Bar dataKey="Last Month" fill="#D1D5DB" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* 6-Month Trend */}
      <Card className="p-6">
        <h3 className="text-gray-900 dark:text-white mb-4">6-Month Spending Trend</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyTrend}>
              <XAxis dataKey="month" tick={{ fill: "#6B7280" }} />
              <YAxis tick={{ fill: "#6B7280" }} />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="spent"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={{ fill: "#3B82F6", r: 4 }}
                name="Total Spent"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Category Changes */}
      <Card className="p-6">
        <h3 className="text-gray-900 dark:text-white mb-4">Category Performance</h3>
        <div className="space-y-4">
          {comparisonData.map((item) => (
            <div
              key={item.categoryId}
              className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <div>
                    <h4 className="text-gray-900 dark:text-white">{item.categoryName}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {formatCurrency(item.currentSpent)} this month
                      </span>
                      {item.previousSpent > 0 && (
                        <>
                          <span className="text-gray-400">•</span>
                          <div className="flex items-center gap-1">
                            {item.isDecrease ? (
                              <TrendingDown className="w-4 h-4 text-green-500" />
                            ) : item.isIncrease ? (
                              <TrendingUp className="w-4 h-4 text-red-500" />
                            ) : null}
                            <span
                              className={`text-sm ${
                                item.isDecrease
                                  ? "text-green-600 dark:text-green-400"
                                  : item.isIncrease
                                  ? "text-red-600 dark:text-red-400"
                                  : "text-gray-600 dark:text-gray-400"
                              }`}
                            >
                              {item.isDecrease ? "-" : item.isIncrease ? "+" : ""}
                              {Math.abs(item.change).toFixed(1)}%
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  {item.currentSpent > item.goal ? (
                    <Badge variant="destructive">Over Budget</Badge>
                  ) : item.currentSpent > item.goal * 0.75 ? (
                    <Badge className="bg-yellow-500">Near Limit</Badge>
                  ) : (
                    <Badge className="bg-green-500">On Track</Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Achievements */}
      {achievements.length > 0 && (
        <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="text-green-900 dark:text-green-100">Achievements This Month!</h3>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                Great job on reducing your spending in these categories:
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {achievements.map((item) => (
              <div
                key={item.categoryId}
                className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-gray-900 dark:text-white">{item.categoryName}</span>
                </div>
                <span className="text-green-600 dark:text-green-400">
                  Decreased by {Math.abs(item.change).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <Card className="p-6 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border-red-200 dark:border-red-800">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/40 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h3 className="text-red-900 dark:text-red-100">Budget Exceeded</h3>
              <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                You've exceeded your budget in these categories:
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {warnings.map((item) => (
              <div
                key={item.categoryId}
                className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-gray-900 dark:text-white">{item.categoryName}</span>
                </div>
                <span className="text-red-600 dark:text-red-400">
                  {formatCurrency(item.currentSpent - item.goal)} over budget
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
