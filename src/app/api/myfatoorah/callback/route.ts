import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabase';
import { updateUserProfile } from '@/utils/supabase';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paymentId = searchParams.get('paymentId');

  if (!paymentId) {
    return NextResponse.redirect(new URL('/pricing?error=payment-failed', req.url));
  }

  const myFatoorahApiUrl = 'https://apitest.myfatoorah.com/v2/GetPaymentStatus';
  const apiKey = process.env.MYFATOORAH_API_KEY;

  if (!apiKey) {
    console.error('MyFatoorah API key is not configured');
    return NextResponse.redirect(new URL('/pricing?error=payment-failed', req.url));
  }

  const payload = {
    Key: paymentId,
    KeyType: 'PaymentId',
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

    const paymentStatus = await response.json();

    if (!response.ok || !paymentStatus.IsSuccess) {
      console.error('MyFatoorah API Error:', paymentStatus.Message, paymentStatus.ValidationErrors);
      return NextResponse.redirect(new URL('/pricing?error=payment-failed', req.url));
    }

    if (paymentStatus.Data.InvoiceStatus === 'Paid') {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await updateUserProfile(user);
      }
      return NextResponse.redirect(new URL('/pricing?success=payment-successful', req.url));
    } else {
      return NextResponse.redirect(new URL('/pricing?error=payment-failed', req.url));
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error('Failed to get MyFatoorah payment status:', errorMessage);
    return NextResponse.redirect(new URL('/pricing?error=payment-failed', req.url));
  }
}