import React, { useState, useEffect, createContext, useContext } from "react";
import { DashboardOverview } from "./components/dashboard-overview";
import { CategoryManager } from "./components/category-manager";
import { TransactionManager } from "./components/transaction-manager";
import { MonthlyReport } from "./components/monthly-report";
import { Settings } from "./components/settings";
import MealPlanDashboard from "./components/RawMealPlanData"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { LayoutDashboard, Wallet, TrendingUp, Settings as SettingsIcon } from "lucide-react";

export interface Category {
  id: string;
  name: string;
  monthlyGoal: number;
  color: string;
}

export interface Transaction {
  id: string;
  amount: number;
  date: string;
  categoryId: string;
  type: "expense" | "income";
  note?: string;
}

interface AppSettings {
  currency: string;
  theme: "light" | "dark";
}

interface AppContextType {
  categories: Category[];
  setCategories: (categories: Category[]) => void;
  transactions: Transaction[];
  setTransactions: (transactions: Transaction[]) => void;
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
  initialBalance: number;
  setInitialBalance: (balance: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
};

const defaultCategories: Category[] = [
  { id: "1", name: "Coffee", monthlyGoal: 60, color: "#8B4513" },
  { id: "2", name: "Dining Hall", monthlyGoal: 300, color: "#FF6B6B" },
  { id: "3", name: "Snacks", monthlyGoal: 50, color: "#4ECDC4" },
  { id: "4", name: "Groceries", monthlyGoal: 150, color: "#45B7D1" },
  { id: "5", name: "Other", monthlyGoal: 40, color: "#95A5A6" },
];

export default function App() {
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem("mealplan-categories");
    return saved ? JSON.parse(saved) : defaultCategories;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("mealplan-transactions");
    return saved ? JSON.parse(saved) : [];
  });

  const [initialBalance, setInitialBalance] = useState<number>(() => {
    const saved = localStorage.getItem("mealplan-initial-balance");
    return saved ? parseFloat(saved) : 1000;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem("mealplan-settings");
    return saved ? JSON.parse(saved) : { currency: "USD", theme: "light" };
  });

  useEffect(() => {
    localStorage.setItem("mealplan-categories", JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem("mealplan-transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("mealplan-initial-balance", initialBalance.toString());
  }, [initialBalance]);

  useEffect(() => {
    localStorage.setItem("mealplan-settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (settings.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [settings.theme]);

  return (
    <AppContext.Provider
      value={{
        categories,
        setCategories,
        transactions,
        setTransactions,
        settings,
        setSettings,
        initialBalance,
        setInitialBalance,
      }}
    >
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-gray-900 dark:text-white">Meal Plan Dashboard</h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Track your campus spending</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs defaultValue="dashboard" className="space-y-6">
            <TabsList className="grid w-full max-w-2xl grid-cols-4 mx-auto">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="transactions" className="flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                <span className="hidden sm:inline">Transactions</span>
              </TabsTrigger>
              <TabsTrigger value="reports" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span className="hidden sm:inline">Reports</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <SettingsIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Settings</span>
              </TabsTrigger>
            </TabsList>
            {/* <div>
              <MealPlanDashboard />
            </div> */}

            <TabsContent value="dashboard" className="space-y-6">
              <DashboardOverview />
              <CategoryManager />
            </TabsContent>

            <TabsContent value="transactions">
              <TransactionManager />
            </TabsContent>

            <TabsContent value="reports">
              <MonthlyReport />
            </TabsContent>

            <TabsContent value="settings">
              <Settings />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </AppContext.Provider>
  );
}
