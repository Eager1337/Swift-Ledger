import { useState } from "react";
import { useCustomers, useCreateCustomer } from "@/hooks/use-customers";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertCustomerSchema } from "@shared/schema";
import { Phone, Search, UserPlus, User } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const formSchema = insertCustomerSchema.omit({ userId: true });

export default function Customers() {
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data: customers, isLoading } = useCustomers(search);
  const { mutate: createCustomer, isPending } = useCreateCustomer();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phoneNumber: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createCustomer(values, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      },
    });
  };

  return (
    <div className="space-y-6 pb-20 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold mb-1">Customers</h1>
          <p className="text-muted-foreground text-sm">Manage your client relationships</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="icon" className="rounded-xl h-10 w-10 shadow-md">
              <UserPlus className="w-5 h-5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl w-[95vw] sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" className="mobile-input" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+232..." className="mobile-input" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full h-12 rounded-xl text-lg font-bold mt-2" disabled={isPending}>
                  {isPending ? "Adding..." : "Save Customer"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search customers..." 
          className="pl-9 bg-card border-border/60 rounded-xl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-16 bg-muted/20 rounded-2xl animate-pulse" />
          ))
        ) : customers?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground bg-muted/10 rounded-2xl border-2 border-dashed border-muted/50">
            <User className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>No customers found</p>
          </div>
        ) : (
          customers?.map((customer) => (
            <div key={customer.id} className="mobile-card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold">
                  {customer.name[0].toUpperCase()}
                </div>
                <div>
                  <h4 className="font-semibold">{customer.name}</h4>
                  <p className="text-sm text-muted-foreground">{customer.phoneNumber}</p>
                </div>
              </div>
              <a 
                href={`tel:${customer.phoneNumber}`}
                className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center border border-green-200 active:bg-green-100 transition-colors"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
