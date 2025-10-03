import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabase';

export async function POST(req: NextRequest) {
  const { price, description } = await req.json();

  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
  }

  const myFatoorahApiUrl = 'https://apitest.myfatoorah.com/v2/InitiatePayment';
  const apiKey = process.env.MYFATOORAH_API_KEY;

  if (!apiKey) {
    console.error('MyFatoorah API key is not configured');
    return NextResponse.json({ error: 'MyFatoorah API key is not configured' }, { status: 500 });
  }

  const payload = {
    InvoiceValue: price,
    CurrencyIso: 'KWD',
    CallBackUrl: `${process.env.NEXT_PUBLIC_URL}/api/myfatoorah/callback`,
    ErrorUrl: `${process.env.NEXT_PUBLIC_URL}/pricing?error=payment-failed`,
    CustomerName: user.user_metadata?.display_name || user.email || 'Test User',
    DisplayCurrencyIso: 'KWD',
    InvoiceItems: [
      {
        ItemName: description,
        Quantity: 1,
        UnitPrice: price,
      },
    ],
  };

  try {
    const response = await fetch(myFatoorahApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const paymentData = await response.json();

    if (!response.ok || !paymentData.IsSuccess) {
      console.error('MyFatoorah API Error:', paymentData.Message, paymentData.ValidationErrors);
      const errorMessage = paymentData.Message || 'Failed to initiate payment';
      return NextResponse.json({ error: errorMessage, details: paymentData.ValidationErrors }, { status: 500 });
    }

    return NextResponse.json(paymentData.Data);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error('Failed to initiate MyFatoorah payment:', errorMessage);
    return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 });
  }
}