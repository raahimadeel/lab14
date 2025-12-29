"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Ticket, TrendingUp, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  basePrice: z.coerce.number().min(1, "Base price must be positive."),
  demand: z.coerce.number().min(0, "Demand cannot be negative."),
  daysUntilEvent: z.coerce.number().int().min(0, "Days must be a non-negative integer."),
});

type TicketPriceResponse = {
  basePrice: number;
  demand: number;
  daysUntilEvent: number;
  finalPrice: number;
  priceIncrease: number;
};

export function TicketPricingForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TicketPriceResponse | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      basePrice: 100,
      demand: 500,
      daysUntilEvent: 30,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch("https://faas-blr1-8177d592.doserverless.co/api/v1/web/fn-43174ea3-6b64-40e0-9b6b-05bbb717509f/default/dynamic-ticket-pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult({
        ...data,
        priceIncrease: Number(data.priceIncrease),
        finalPrice: Number(data.finalPrice),
      });
    } catch (error) {
      console.error("Failed to calculate ticket price:", error);
      toast({
        variant: "destructive",
        title: "Calculation Failed",
        description: "Could not connect to the pricing service. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/20 text-accent">
            <Ticket className="h-6 w-6" />
          </div>
          <div>
            <CardTitle className="text-primary">Dynamic Ticket Pricing</CardTitle>
            <CardDescription>Calculate ticket price based on market factors.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="basePrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Base Price ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 50" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="demand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Demand (Units)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 1000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="daysUntilEvent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Days Until Event</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 14" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-stretch">
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Calculate Ticket Price
            </Button>
          </CardFooter>
        </form>
      </Form>
      
      {result && (
        <>
          <Separator className="my-4" />
          <CardContent className="space-y-4">
            <h3 className="text-lg font-semibold text-primary">Calculation Result</h3>
            <div className="grid grid-cols-2 gap-4 rounded-lg border bg-card p-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Base Price</p>
                <p className="font-medium">${result.basePrice.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Demand</p>
                <p className="font-medium">{result.demand} units</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Days Until Event</p>
                <p className="font-medium">{result.daysUntilEvent}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Price Increase</p>
                <p className="font-medium text-[hsl(var(--chart-2))] flex items-center gap-1">
                  <TrendingUp className="h-4 w-4"/> +${result.priceIncrease.toFixed(2)}
                </p>
              </div>
              <div className="col-span-2 space-y-1 rounded-md bg-accent/10 p-3 text-center">
                 <p className="text-sm text-accent">Final Price</p>
                 <p className="font-bold text-2xl text-accent flex items-center justify-center gap-2">
                    <Wallet className="h-6 w-6"/> ${result.finalPrice.toFixed(2)}
                 </p>
              </div>
            </div>
          </CardContent>
        </>
      )}
    </Card>
  );
}
