// app/api/amadeus/flights/route.js
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const origin = searchParams.get('origin');
    const destination = searchParams.get('destination');
    const departureDate = searchParams.get('departureDate');

    if (!origin || !destination || !departureDate) {
      return NextResponse.json(
        { error: 'Missing query params' },
        { status: 400 }
      );
    }

    // Debug: check env variables
    console.log('AMADEUS_API_KEY:', process.env.AMADEUS_API_KEY);
    console.log('AMADEUS_API_SECRET:', process.env.AMADEUS_API_SECRET);

    if (!process.env.AMADEUS_API_KEY || !process.env.AMADEUS_API_SECRET) {
      console.error('Amadeus API key or secret is missing!');
      return NextResponse.json(
        { error: 'Amadeus API key or secret not set' },
        { status: 500 }
      );
    }

    // Step 1: Get an access token
    const tokenRes = await fetch(
      'https://test.api.amadeus.com/v1/security/oauth2/token',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: process.env.AMADEUS_API_KEY,
          client_secret: process.env.AMADEUS_API_SECRET,
        }),
      }
    );

    const tokenText = await tokenRes.text();
    console.log('Token response raw text:', tokenText);

    if (!tokenRes.ok) {
      console.error('Failed to get Amadeus token:', tokenText);
      return NextResponse.json(
        { error: 'Failed to get Amadeus token', details: tokenText },
        { status: tokenRes.status }
      );
    }

    const tokenData = JSON.parse(tokenText);
    const accessToken = tokenData.access_token;

    // Step 2: Fetch flight offers
    const res = await fetch(
      `https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${origin}&destinationLocationCode=${destination}&departureDate=${departureDate}&adults=1`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const flightsText = await res.text();
    console.log('Flights API raw response:', flightsText);

    if (!res.ok) {
      console.error('Amadeus API error:', flightsText);
      return NextResponse.json(
        { error: 'Failed to fetch flights from Amadeus', details: flightsText },
        { status: res.status }
      );
    }

    const data = JSON.parse(flightsText);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json(
      { error: 'Server error', details: error.message },
      { status: 500 }
    );
  }
}
