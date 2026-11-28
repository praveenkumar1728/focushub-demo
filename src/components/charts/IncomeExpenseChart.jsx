import React from 'react';

/**
 * Clean responsive SVG Bar Chart comparing Income vs Expenses in Indian Rupees (₹)
 * with Dark and Light theme styling.
 */
export function IncomeExpenseChart({ income = [], expenses = [] }) {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const monthlyData = {};

  income.forEach((item) => {
    if (!item.date) return;
    const key = item.date.substring(0, 7);
    if (!monthlyData[key]) {
      monthlyData[key] = { monthKey: key, income: 0, expense: 0 };
    }
    monthlyData[key].income += Number(item.amount || 0);
  });

  expenses.forEach((item) => {
    if (!item.date) return;
    const key = item.date.substring(0, 7);
    if (!monthlyData[key]) {
      monthlyData[key] = { monthKey: key, income: 0, expense: 0 };
    }
    monthlyData[key].expense += Number(item.amount || 0);
  });

  let chartEntries = Object.values(monthlyData).sort((a, b) =>
    a.monthKey.localeCompare(b.monthKey)
  );

  if (chartEntries.length === 0) {
    const currentKey = new Date().toISOString().substring(0, 7);
    chartEntries = [{ monthKey: currentKey, income: 0, expense: 0 }];
  }

  const maxVal = Math.max(
    ...chartEntries.map((d) => Math.max(d.income, d.expense)),
    1000
  );

  const chartHeight = 128;

  return (
    <div className="w-full">
      {/* Legend */}
      <div className="flex items-center justify-end gap-5 text-xs text-slate-500 dark:text-slate-400 mb-4">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span>
          <span className="font-medium text-slate-700 dark:text-slate-300">Income (₹)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-300 inline-block"></span>
          <span className="font-medium text-slate-700 dark:text-slate-300">Expenses (₹)</span>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative pt-2 pb-2 flex items-end justify-between gap-3 sm:gap-6 h-48">
        {chartEntries.map((entry) => {
          const [, m] = entry.monthKey.split('-');
          const label = monthNames[parseInt(m, 10) - 1] || entry.monthKey;
          const incomeHeight =
            entry.income > 0 ? Math.max(8, Math.round((entry.income / maxVal) * chartHeight)) : 0;
          const expenseHeight =
            entry.expense > 0 ? Math.max(8, Math.round((entry.expense / maxVal) * chartHeight)) : 0;

          return (
            <div key={entry.monthKey} className="flex-1 flex flex-col items-center group relative">
              {/* Tooltip */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 z-20 pointer-events-none neu-card text-slate-700 dark:text-slate-200 text-[11px] rounded-xl py-1.5 px-3 whitespace-nowrap flex flex-col gap-0.5">
                <span className="text-emerald-600 dark:text-emerald-300 font-semibold">
                  +₹{entry.income.toLocaleString('en-IN')}
                </span>
                <span className="text-rose-500 dark:text-rose-300 font-semibold">
                  -₹{entry.expense.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Bars container */}
              <div className="flex items-end gap-1.5 sm:gap-2 w-full justify-center h-36 neu-inset rounded-2xl px-1.5 sm:px-2.5 py-1.5">
                <div
                  style={{ height: `${incomeHeight}px` }}
                  className="w-3 sm:w-5 rounded-full bg-gradient-to-t from-emerald-400 to-emerald-200 hover:from-emerald-500 transition-all duration-300"
                  title={`Income: ₹${entry.income.toLocaleString('en-IN')}`}
                />
                <div
                  style={{ height: `${expenseHeight}px` }}
                  className="w-3 sm:w-5 rounded-full bg-gradient-to-t from-rose-400 to-rose-200 hover:from-rose-500 transition-all duration-300"
                  title={`Expense: ₹${entry.expense.toLocaleString('en-IN')}`}
                />
              </div>

              {/* Month label */}
              <span className="mt-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
