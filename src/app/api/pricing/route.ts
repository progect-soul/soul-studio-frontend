import { NextResponse } from 'next/server';

const pricingTiers = [
  {
    name: "Starter",
    price: "$9",
    description: "Perfect for beginners getting started with YouTube content",
    features: [
      "5 video scripts per month",
      "Basic AI assistance",
      "Standard templates",
      "Email support"
    ],
    buttonText: "Get Started",
    buttonVariant: "outline"
  },
  {
    name: "Creator",
    price: "$29",
    description: "Ideal for active content creators",
    features: [
      "25 video scripts per month",
      "Advanced AI assistance",
      "Premium templates",
      "Priority support",
      "Custom branding",
      "Analytics dashboard"
    ],
    popular: true,
    buttonText: "Start Creating",
    buttonVariant: "default"
  },
  {
    name: "Pro",
    price: "$79",
    description: "For professional creators and teams",
    features: [
      "Unlimited video scripts",
      "Premium AI features",
      "All templates",
      "24/7 priority support",
      "Team collaboration",
      "Advanced analytics",
      "API access",
      "Custom integrations"
    ],
    buttonText: "Go Pro",
    buttonVariant: "outline"
  }
];

export async function GET() {
  return new Response(JSON.stringify(pricingTiers), {
    headers: { 'Content-Type': 'application/json' },
  });
}