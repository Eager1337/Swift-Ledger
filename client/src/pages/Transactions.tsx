import { useState } from "react";
import { useTransactions } from "@/hooks/use-transactions";
import { TransactionCard } from "@/components/TransactionCard";
import { AddTransactionFab } from "@/components/AddTransactionFab";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter } from "lucide-react";

export default function Transactions() {
  const [filterType, setFilterType] = useState<'sale' | 'expense' | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: transactions, isLoading } = useTransactions(
    filterType !== 'all' ? { type: filterType } : undefined
  );

  // Client-side search filtering (for simplicity in this demo)
  const filteredTransactions = transactions?.filter(tx => 
    tx.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.amount.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6 pb-20 animate-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-2xl font-bold mb-4">Transactions</h1>
        
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search..." 
              className="pl-9 bg-card border-border/60 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select 
            value={filterType} 
            onValueChange={(val: any) => setFilterType(val)}
          >
            <SelectTrigger className="w-[110px] rounded-xl bg-card border-border/60">
              <div className="flex items-center gap-2">
                <Filter className="w-3 h-3" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="sale">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      <div className="space-y-3">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-20 bg-muted/20 rounded-2xl animate-pulse" />
          ))
        ) : filteredTransactions?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No transactions found</p>
          </div>
        ) : (
          filteredTransactions?.map((tx) => (
            <TransactionCard key={tx.id} transaction={tx} />
          ))
        )}
      </div>

      <AddTransactionFab />
    </div>
  );
}
