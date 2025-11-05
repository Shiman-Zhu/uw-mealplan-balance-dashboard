import React, { useEffect, useState } from "react";
import { useAppContext } from "../App";

// Define the structure of each transaction
interface Transaction {
  dateTime: string;
  type: string;
  terminal: string;
  status: string;
  balance: string;
  units: string;
  amount: string;
}

// Define the shape of the full snapshot
interface MealPlanSnapshot {
  timestamp: string;
  transactionCount: number;
  transactions: Transaction[];
}

const MealPlanDashboard: React.FC = () => {
  const { transactions, setTransactions, settings } = useAppContext();
  const [data, setData] = useState<MealPlanSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch data from local API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/data");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        
        // Handle case where server returns empty array or invalid data
        if (Array.isArray(json)) {
          // Server returned empty array, create valid snapshot structure
          setData({
            timestamp: new Date().toISOString(),
            transactionCount: 0,
            transactions: [],
          });
        } else if (json && typeof json === 'object' && Array.isArray(json.transactions)) {
          // Valid snapshot structure
          setData(json as MealPlanSnapshot);
        } else {
          // Invalid data structure
          setData({
            timestamp: new Date().toISOString(),
            transactionCount: 0,
            transactions: [],
          });
        }
      } catch (err: any) {
        setError(err.message || "Failed to fetch data");
      }
    };

    fetchData();

    // Optional: refresh automatically every 30 seconds
    const interval = setInterval(fetchData, 30_000);
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return (
      <div className="p-4 text-red-600">
        <h2>Error loading data 😢</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-4 text-gray-600 animate-pulse">
        <p>Loading meal plan data...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Meal Plan Dashboard</h1>
      <p className="text-sm text-gray-500 mb-6">
        Last updated:{" "}
        <span className="font-medium">
          {new Date(data.timestamp).toLocaleString()}
        </span>{" "}
        | Total transactions:{" "}
        <span className="font-medium">{data.transactionCount}</span>
      </p>

      <div className="overflow-x-auto border rounded-lg shadow-sm">
        <table className="min-w-full text-sm text-left border-collapse">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Terminal</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2 text-right">Amount</th>
              <th className="px-4 py-2 text-right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {data.transactions && data.transactions.length > 0 ? (
              data.transactions.map((t, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{t.dateTime}</td>
                <td className="px-4 py-2">{t.type.trim()}</td>
                <td className="px-4 py-2">{t.terminal.trim()}</td>
                <td
                  className={`px-4 py-2 ${
                    t.status === "Approved"
                      ? "text-green-600"
                      : "text-yellow-600"
                  }`}
                >
                  {t.status}
                </td>
                <td className="px-4 py-2 text-right">{t.amount}</td>
                <td className="px-4 py-2 text-right">{t.balance}</td>
              </tr>
            ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No transactions found. Upload data using the extension to see transactions here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MealPlanDashboard;
