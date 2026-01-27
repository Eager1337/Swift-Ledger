import { useUser } from "@/hooks/use-auth";
import { useTransactionSummary, useTransactions } from "@/hooks/use-transactions";
import { TransactionCard } from "@/components/TransactionCard";
import { AddTransactionFab } from "@/components/AddTransactionFab";
import { Skeleton } from "@/components/ui/skeleton";
import { Wallet, TrendingUp, TrendingDown } from "lucide-react";

export default function Dashboard() {
  const { data: user } = useUser();
  const { data: summary, isLoading: isLoadingSummary } = useTransactionSummary();
  const { data: recentTransactions, isLoading: isLoadingRecent } = useTransactions({ limit: 5 });

  if (!user) return null; // Protected by layout usually, but safe guard

  const netIncome = summary?.netIncome || 0;
  const isPositive = netIncome >= 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">PalmLedger</h1>
          <p className="text-muted-foreground text-sm">Welcome back, {user.fullName.split(' ')[0]}</p>
        </div>
        <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
          {user.fullName[0]}
        </div>
      </header>

      {/* Main Stats Card */}
      <section className="bg-primary text-primary-foreground rounded-3xl p-6 shadow-xl shadow-primary/20 relative overflow-hidden">
        {/* Background decorative circles */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        
        <div className="relative z-10">
          <p className="text-primary-foreground/80 text-sm font-medium mb-1">Net Balance</p>
          {isLoadingSummary ? (
            <Skeleton className="h-10 w-32 bg-white/20" />
          ) : (
            <h2 className="text-4xl font-bold tracking-tight">
              Le {netIncome.toLocaleString()}
            </h2>
          )}
          
          <div className="mt-6 flex gap-4">
            <div className="flex-1 bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-1 text-primary-foreground/70 text-xs uppercase tracking-wider font-bold">
                <TrendingUp className="w-3 h-3" /> Income
              </div>
              <div className="text-lg font-bold">
                {isLoadingSummary ? "..." : `Le ${summary?.totalSales.toLocaleString()}`}
              </div>
            </div>
            <div className="flex-1 bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-1 text-primary-foreground/70 text-xs uppercase tracking-wider font-bold">
                <TrendingDown className="w-3 h-3" /> Expense
              </div>
              <div className="text-lg font-bold">
                {isLoadingSummary ? "..." : `Le ${summary?.totalExpenses.toLocaleString()}`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions / Recent */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Recent Activity</h3>
          <a href="/transactions" className="text-primary text-sm font-semibold hover:underline">See All</a>
        </div>
        
        <div className="space-y-3">
          {isLoadingRecent ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-20 bg-muted/20 rounded-2xl animate-pulse" />
            ))
          ) : recentTransactions?.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed border-muted">
              <Wallet className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>No transactions yet</p>
            </div>
          ) : (
            recentTransactions?.map((tx) => (
              <TransactionCard key={tx.id} transaction={tx} />
            ))
          )}
        </div>
      </section>
      
      <AddTransactionFab />
    </div>
  );
}
