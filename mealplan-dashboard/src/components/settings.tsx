import { useAppContext } from "../App";
import { Card } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import React from "react";
import { Switch } from "./ui/switch";
import { Button } from "./ui/button";
import { Moon, Sun, DollarSign, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

export function Settings() {
  const { settings, setSettings, initialBalance, setInitialBalance, setTransactions, setCategories } = useAppContext();

  const handleThemeToggle = (checked: boolean) => {
    setSettings({ ...settings, theme: checked ? "dark" : "light" });
  };

  const handleCurrencyChange = (currency: string) => {
    setSettings({ ...settings, currency });
  };

  const handleBalanceUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newBalance = parseFloat(formData.get("balance") as string);
    if (!isNaN(newBalance) && newBalance >= 0) {
      setInitialBalance(newBalance);
    }
  };

  const handleResetData = () => {
    if (
      confirm(
        "Are you sure you want to reset all data? This will delete all transactions and restore default categories. This action cannot be undone."
      )
    ) {
      setTransactions([]);
      setCategories([
        { id: "1", name: "Coffee", monthlyGoal: 60, color: "#8B4513" },
        { id: "2", name: "Dining Hall", monthlyGoal: 300, color: "#FF6B6B" },
        { id: "3", name: "Snacks", monthlyGoal: 50, color: "#4ECDC4" },
        { id: "4", name: "Groceries", monthlyGoal: 150, color: "#45B7D1" },
        { id: "5", name: "Other", monthlyGoal: 40, color: "#95A5A6" },
      ]);
      setInitialBalance(1000);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="p-6">
        <h3 className="text-gray-900 dark:text-white mb-2">Settings</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Customize your dashboard preferences
        </p>

        <div className="space-y-6">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between pb-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                {settings.theme === "dark" ? (
                  <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                ) : (
                  <Sun className="w-5 h-5 text-gray-600" />
                )}
              </div>
              <div>
                <Label htmlFor="theme-toggle" className="text-gray-900 dark:text-white">
                  Dark Mode
                </Label>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Toggle between light and dark theme
                </p>
              </div>
            </div>
            <Switch
              id="theme-toggle"
              checked={settings.theme === "dark"}
              onCheckedChange={handleThemeToggle}
            />
          </div>

          {/* Currency Selection */}
          <div className="pb-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div className="flex-1">
                <Label htmlFor="currency-select" className="text-gray-900 dark:text-white">
                  Currency
                </Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Select your preferred currency
                </p>
                <Select value={settings.currency} onValueChange={handleCurrencyChange}>
                  <SelectTrigger id="currency-select" className="max-w-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="CAD">CAD (CA$)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Initial Balance */}
          <div className="pb-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div className="flex-1">
                <Label htmlFor="initial-balance" className="text-gray-900 dark:text-white">
                  Initial Meal Plan Balance
                </Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Set your starting meal plan balance
                </p>
                <form onSubmit={handleBalanceUpdate} className="flex gap-2 max-w-xs">
                  <Input
                    id="initial-balance"
                    name="balance"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={initialBalance}
                    placeholder="e.g., 1000"
                  />
                  <Button type="submit">Update</Button>
                </form>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Current: {settings.currency === "CAD" ? "CA$" : "$"}
                  {initialBalance.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Reset Data */}
          <div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <Label className="text-gray-900 dark:text-white">Reset All Data</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Delete all transactions and restore default categories
                </p>
                <Button variant="destructive" onClick={handleResetData}>
                  Reset Dashboard
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Info Card */}
      <Alert>
        <AlertDescription>
          All your data is stored locally in your browser. Make sure to keep regular backups if
          needed. Clearing your browser data will remove all transactions and settings.
        </AlertDescription>
      </Alert>
    </div>
  );
}
