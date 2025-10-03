'use client';

import * as React from "react";
import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PricingTier {
  name: string;
  price: string;
  description: string;
  features: string[];
  popular?: boolean;
  buttonText: string;
  buttonVariant?: "default" | "outline";
}

export function PricingCards(): React.ReactElement {
  const router = useRouter();
  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPricing() {
      try {
        const response = await fetch('/api/pricing');
        if (!response.ok) {
          throw new Error('Failed to fetch pricing data');
        }
        const data = await response.json();
        setPricingTiers(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchPricing();
  }, []);

  const handlePayment = async (tier: PricingTier) => {
    try {
      const response = await fetch('/api/myfatoorah', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          price: parseFloat(tier.price.replace('$', '')),
          description: tier.name,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to initiate payment');
      }

      const data = await response.json();
      if (data.PaymentURL) {
        router.push(data.PaymentURL);
      } else {
        throw new Error('Payment URL not found');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-400">{error}</div>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
      {pricingTiers.map((tier) => (
        <Card
          key={tier.name}
          className={cn(
            "relative flex flex-col bg-white/10 backdrop-blur-sm border-white/20",
            tier.popular && "border-purple-400 shadow-lg shadow-purple-400/30 bg-white/15"
          )}
        >
          {tier.popular && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                Most Popular
              </span>
            </div>
          )}
          
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl text-white">{tier.name}</CardTitle>
            <div className="mt-4">
              <span className="text-4xl font-bold text-white">{tier.price}</span>
              <span className="text-purple-300">/month</span>
            </div>
            <CardDescription className="mt-2 text-purple-200">
              {tier.description}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="flex-1">
            <ul className="space-y-3">
              {tier.features.map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-green-400 flex-shrink-0" />
                  <span className="text-sm text-gray-200">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          
          <CardFooter>
            <Button
              className={cn(
                "w-full",
                tier.popular && "bg-purple-600 hover:bg-purple-700 text-white"
              )}
              variant={tier.buttonVariant}
              onClick={() => handlePayment(tier)}
            >
              {tier.buttonText}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}