'use client';

import { TicketPricingForm } from '@/components/function-frontend/ticket-pricing-form';
import { SumCalculatorForm } from '@/components/function-frontend/sum-calculator-form';
import { Cpu } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Home() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-primary">
            <Cpu className="h-5 w-5" />
            <span className="text-sm font-medium">Cloud Computing Lab</span>
          </div>
          <h1 className="mt-4 font-headline text-4xl font-bold tracking-tight text-primary md:text-5xl">
            Function Frontend
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            A simple interface to test DigitalOcean serverless functions.
          </p>
        </header>

        <div className="grid gap-8 md:grid-cols-2">
          <TicketPricingForm />
          <SumCalculatorForm />
        </div>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          {year && <p>&copy; {year} University Cloud Computing Lab. All rights reserved.</p>}
        </footer>
      </div>
    </main>
  );
}
