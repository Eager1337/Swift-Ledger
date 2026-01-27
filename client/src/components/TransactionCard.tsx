import { ArrowUpRight, ArrowDownLeft, Calendar } from "lucide-react";
import { format } from "date-fns";
import { type Transaction } from "@shared/schema";

interface TransactionCardProps {
  transaction: Transaction;
}

export function TransactionCard({ transaction }: TransactionCardProps) {
  const isSale = transaction.type === "sale";
  const date = new Date(transaction.date || new Date());

  return (
    <div className="mobile-card flex items-center justify-between group active:scale-[0.98] transition-transform">
      <div className="flex items-center gap-4">
        <div className={`
          w-10 h-10 rounded-full flex items-center justify-center
          ${isSale ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}
        `}>
          {isSale ? (
            <ArrowUpRight className="w-5 h-5" />
          ) : (
            <ArrowDownLeft className="w-5 h-5" />
          )}
        </div>
        <div>
          <h4 className="font-semibold text-base line-clamp-1">
            {transaction.description || (isSale ? "General Sale" : "General Expense")}
          </h4>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
            <span className="capitalize">{transaction.paymentMethod.replace("_", " ")}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {format(date, "MMM d, h:mm a")}
            </span>
          </div>
        </div>
      </div>
      <div className={`text-right font-bold text-base ${isSale ? "text-primary" : "text-foreground"}`}>
        {isSale ? "+" : "-"} Le {Number(transaction.amount).toLocaleString()}
      </div>
    </div>
  );
}
