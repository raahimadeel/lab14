"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Calculator, Loader2, Sigma } from "lucide-react";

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
  num1: z.coerce.number(),
  num2: z.coerce.number(),
});

type SumResponse = {
  num1: number;
  num2: number;
  sum: number;
};

export function SumCalculatorForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SumResponse | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      num1: 2,
      num2: 2,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch("https://faas-blr1-8177d592.doserverless.co/api/v1/web/fn-43174ea3-6b64-40e0-9b6b-05bbb717509f/default/sum-function", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult({
        num1: values.num1,
        num2: values.num2,
        sum: data.result ? data.result.sum : data.sum,
      });

    } catch (error) {
      console.error("Failed to calculate sum:", error);
      toast({
        variant: "destructive",
        title: "Calculation Failed",
        description: "Could not connect to the sum service. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/20 text-primary">
            <Calculator className="h-6 w-6" />
          </div>
          <div>
            <CardTitle className="text-primary">Sum Calculator</CardTitle>
            <CardDescription>Adds two numbers using a serverless function.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="num1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number 1</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter first number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="num2"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number 2</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter second number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-stretch">
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Calculate Sum
            </Button>
          </CardFooter>
        </form>
      </Form>
      
      {result && (
        <>
          <Separator className="my-4" />
          <CardContent className="space-y-4">
            <h3 className="text-lg font-semibold text-primary">Calculation Result</h3>
            <div className="flex items-center justify-center space-x-4 text-center">
                <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Number 1</p>
                    <p className="font-mono text-2xl font-medium">{result.num1}</p>
                </div>
                <p className="text-2xl text-muted-foreground">+</p>
                 <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Number 2</p>
                    <p className="font-mono text-2xl font-medium">{result.num2}</p>
                </div>
                <p className="text-2xl text-muted-foreground">=</p>
                 <div className="space-y-1 rounded-lg bg-primary/10 p-3">
                    <p className="text-sm text-primary">Sum</p>
                    <p className="font-mono text-2xl font-bold text-primary flex items-center justify-center gap-2">
                        <Sigma className="h-5 w-5"/>
                        {result.sum}
                    </p>
                </div>
            </div>
          </CardContent>
        </>
      )}
    </Card>
  );
}
