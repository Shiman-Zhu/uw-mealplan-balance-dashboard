import React, { useState } from "react";
import { useAppContext, Category } from "../App";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Progress } from "./ui/progress";

const PRESET_COLORS = [
  "#8B4513", "#FF6B6B", "#4ECDC4", "#45B7D1", "#95A5A6",
  "#F39C12", "#9B59B6", "#E74C3C", "#1ABC9C", "#3498DB",
];

export function CategoryManager() {
  const { categories, setCategories, transactions, settings } = useAppContext();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    monthlyGoal: "",
    color: PRESET_COLORS[0],
  });

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const currencySymbol = settings.currency === "CAD" ? "CA$" : "$";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingCategory) {
      setCategories(
        categories.map((cat) =>
          cat.id === editingCategory.id
            ? {
                ...cat,
                name: formData.name,
                monthlyGoal: parseFloat(formData.monthlyGoal),
                color: formData.color,
              }
            : cat
        )
      );
    } else {
      const newCategory: Category = {
        id: Date.now().toString(),
        name: formData.name,
        monthlyGoal: parseFloat(formData.monthlyGoal),
        color: formData.color,
      };
      setCategories([...categories, newCategory]);
    }

    setIsDialogOpen(false);
    setEditingCategory(null);
    setFormData({ name: "", monthlyGoal: "", color: PRESET_COLORS[0] });
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      monthlyGoal: category.monthlyGoal.toString(),
      color: category.color,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (categoryId: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      setCategories(categories.filter((cat) => cat.id !== categoryId));
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingCategory(null);
    setFormData({ name: "", monthlyGoal: "", color: PRESET_COLORS[0] });
  };

  // Calculate spending for each category
  const categoriesWithSpending = categories.map((category) => {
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

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-gray-900 dark:text-white">Categories & Goals</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage your spending categories and monthly goals
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
          <DialogTrigger asChild>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? "Edit Category" : "Add New Category"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Category Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Coffee"
                  required
                />
              </div>
              <div>
                <Label htmlFor="monthlyGoal">Monthly Goal ({currencySymbol})</Label>
                <Input
                  id="monthlyGoal"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.monthlyGoal}
                  onChange={(e) => setFormData({ ...formData, monthlyGoal: e.target.value })}
                  placeholder="e.g., 60"
                  required
                />
              </div>
              <div>
                <Label>Category Color</Label>
                <div className="grid grid-cols-5 gap-2 mt-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`w-10 h-10 rounded-lg transition-all ${
                        formData.color === color
                          ? "ring-2 ring-blue-500 ring-offset-2"
                          : "hover:scale-110"
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setFormData({ ...formData, color })}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  {editingCategory ? "Update" : "Add"} Category
                </Button>
                <Button type="button" variant="outline" onClick={handleDialogClose}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {categoriesWithSpending.map((category) => {
          const progressColor =
            category.percentage >= 100
              ? "bg-red-500"
              : category.percentage >= 75
              ? "bg-yellow-500"
              : "bg-green-500";

          const statusText =
            category.percentage >= 100
              ? "Over budget"
              : category.percentage >= 75
              ? "Near limit"
              : "On track";

          const statusColor =
            category.percentage >= 100
              ? "text-red-600 dark:text-red-400"
              : category.percentage >= 75
              ? "text-yellow-600 dark:text-yellow-400"
              : "text-green-600 dark:text-green-400";

          return (
            <div
              key={category.id}
              className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <div>
                    <h4 className="text-gray-900 dark:text-white">{category.name}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {currencySymbol}
                      {category.spent.toFixed(2)} / {currencySymbol}
                      {category.monthlyGoal.toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm ${statusColor}`}>{statusText}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(category)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(category.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
              <div className="relative">
                <Progress value={Math.min(category.percentage, 100)} className="h-2" />
                <div
                  className={`absolute top-0 left-0 h-2 rounded-full transition-all ${progressColor}`}
                  style={{ width: `${Math.min(category.percentage, 100)}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {category.percentage.toFixed(0)}% of monthly goal
              </p>
            </div>
          );
        })}

        {categories.length === 0 && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            No categories yet. Add your first category to get started!
          </div>
        )}
      </div>
    </Card>
  );
}
