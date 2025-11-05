import { useAppContext } from "../App";
import { Card } from "./ui/card";
import { Progress } from "./ui/progress";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, Target } from "lucide-react";
import React from "react";

export function DashboardOverview() {
  const { categories, transactions, settings, initialBalance } = useAppContext();

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // Calculate current balance
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, initialBalance);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const currentBalance = totalIncome - totalExpenses;

  // Monthly expenses
  const monthlyExpenses = transactions
    .filter((t) => {
      const date = new Date(t.date);
      return (
        t.type === "expense" &&
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      );
    })
    .reduce((sum, t) => sum + t.amount, 0);

  // Total monthly goal
  const totalMonthlyGoal = categories.reduce((sum, cat) => sum + cat.monthlyGoal, 0);

  // Category spending (current month)
  const categorySpending = categories.map((category) => {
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
      ...category,
      spent,
      percentage: category.monthlyGoal > 0 ? (spent / category.monthlyGoal) * 100 : 0,
    };
  });

  // Data for pie chart
  const pieData = categorySpending
    .filter((cat) => cat.spent > 0)
    .map((cat) => ({
      name: cat.name,
      value: cat.spent,
      color: cat.color,
    }));

  // Top spending categories
  const topCategories = [...categorySpending]
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 3);

  const currencySymbol = settings.currency === "CAD" ? "CA$" : "$";

  const formatCurrency = (value: number) => {
    return `${currencySymbol}${value.toFixed(2)}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-100 text-sm">Current Balance</p>
              <h3 className="mt-2">{formatCurrency(currentBalance)}</h3>
            </div>
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Monthly Spent</p>
              <h3 className="text-gray-900 dark:text-white mt-2">{formatCurrency(monthlyExpenses)}</h3>
            </div>
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Monthly Goal</p>
              <h3 className="text-gray-900 dark:text-white mt-2">{formatCurrency(totalMonthlyGoal)}</h3>
            </div>
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Remaining</p>
              <h3 className="text-gray-900 dark:text-white mt-2">
                {formatCurrency(totalMonthlyGoal - monthlyExpenses)}
              </h3>
            </div>
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card className="p-6">
          <h3 className="text-gray-900 dark:text-white mb-4">Spending by Category</h3>
          <div className="h-64">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.95)",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">
                No spending data for this month
              </div>
            )}
          </div>
        </Card>

        {/* Bar Chart */}
        <Card className="p-6">
          <h3 className="text-gray-900 dark:text-white mb-4">Goal Progress</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categorySpending}>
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
                <Bar dataKey="spent" fill="#3B82F6" name="Spent" />
                <Bar dataKey="monthlyGoal" fill="#E5E7EB" name="Goal" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Top Categories */}
      <Card className="p-6">
        <h3 className="text-gray-900 dark:text-white mb-4">Top Spending Categories</h3>
        <div className="space-y-4">
          {topCategories.map((category) => {
            const progressColor =
              category.percentage >= 100
                ? "bg-red-500"
                : category.percentage >= 75
                ? "bg-yellow-500"
                : "bg-green-500";

            return (
              <div key={category.id}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-gray-900 dark:text-white">{category.name}</span>
                  </div>
                  <span className="text-gray-600 dark:text-gray-300">
                    {formatCurrency(category.spent)} / {formatCurrency(category.monthlyGoal)}
                  </span>
                </div>
                <div className="relative">
                  <Progress value={Math.min(category.percentage, 100)} className="h-2" />
                  <div
                    className={`absolute top-0 left-0 h-2 rounded-full transition-all ${progressColor}`}
                    style={{ width: `${Math.min(category.percentage, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
