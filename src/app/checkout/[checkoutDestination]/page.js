'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/authcontext';
import { db } from '@/app/firebase/firebaseConfig';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import { Plane } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

export default function Checkout() {
  const { user, loading } = useAuth();
  const { checkoutDestination } = useParams();
  const decodedName = decodeURIComponent(checkoutDestination);

  const [selectedDestination, setSelectedDestination] = useState(null);
  const [images, setImages] = useState([]);
  const [flightDate, setFlightDate] = useState(null);
  const [returnDate, setReturnDate] = useState(null);
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Load destination from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('selectedDestination');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.name === decodedName) {
        setSelectedDestination(parsed);
        fetchUnsplashImages(parsed.name);
      }
    }
  }, [decodedName]);

  // Fetch destination images
  async function fetchUnsplashImages(query) {
    try {
      const res = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
          query
        )}&per_page=5&client_id=${process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY}`
      );
      const data = await res.json();
      setImages(data.results?.map((img) => img.urls.regular) || []);
    } catch (error) {
      console.error('Failed to fetch Unsplash images', error);
      setImages([]);
    }
  }

  // Fetch flights whenever destination and flightDate are set
  useEffect(() => {
    if (!selectedDestination || !flightDate) return;

    const fetchFlights = async () => {
      try {
        const origin = 'NYC'; // You can make this dynamic later
        const destinationCode = selectedDestination.code; // make sure destination has IATA code
        const departureDate = flightDate.toISOString().split('T')[0];

        const res = await fetch(
          `/amadeus/flights?origin=${origin}&destination=${destinationCode}&departureDate=${departureDate}`
        );
        const data = await res.json();

        if (data.error) throw new Error(data.error);
        setFlights(data);
        setSelectedFlight(null); // reset previous selection
      } catch (error) {
        console.error('Error fetching flights:', error);
        setFlights([]);
      }
    };

    fetchFlights();
  }, [selectedDestination, flightDate]);

  async function handleCheckout() {
    if (!user || !selectedDestination) return;

    if (!flightDate || !returnDate) {
      setErrorMessage('Please select both flight and return dates.');
      return;
    }

    if (!selectedFlight) {
      setErrorMessage('Please select a flight.');
      return;
    }

    setErrorMessage('');
    setSaving(true);
    setConfirmed(true);

    try {
      const userDocRef = doc(db, 'users', user.uid);

      await updateDoc(userDocRef, {
        recentDestinations: arrayUnion({
          ...selectedDestination,
          id: generateId(),
          timestamp: new Date().toISOString(),
          flightDate: flightDate.toISOString(),
          returnDate: returnDate.toISOString(),
          flight: selectedFlight,
        }),
      });

      setTimeout(() => {
        setSuccess(true);
        setSaving(false);
      }, 1800);
    } catch (error) {
      console.error('Error saving to Firestore:', error);
      setConfirmed(false);
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (loading || !selectedDestination)
    return <div className="p-8">Loading...</div>;

  return (
    <div className="pt-16 pb-26 min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-50 text-gray-900">
      <section className="pt-24 pb-16 px-5">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent">
            Checkout Destination
          </h1>
          <h2 className="text-3xl md:text-4xl mb-4">
            {selectedDestination.name}, {selectedDestination.country}
          </h2>

          {images.length > 0 && (
            <div className="flex flex-col md:grid md:grid-cols-2 gap-4 mb-8">
              {images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={selectedDestination.name}
                  className="rounded-lg shadow-md w-full h-48 object-cover"
                />
              ))}
            </div>
          )}

          {/* Flight & Return Date Pickers */}
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Flight Date
                </label>
                <DatePicker
                  selected={flightDate}
                  onChange={(date) => setFlightDate(date)}
                  dateFormat="yyyy-MM-dd"
                  className="border border-gray-300 rounded px-3 py-2"
                  placeholderText="Select flight date"
                  minDate={new Date()}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Return Date
                </label>
                <DatePicker
                  selected={returnDate}
                  onChange={(date) => setReturnDate(date)}
                  dateFormat="yyyy-MM-dd"
                  className="border border-gray-300 rounded px-3 py-2"
                  placeholderText="Select return date"
                  minDate={flightDate || new Date()}
                />
              </div>
            </div>
          </div>

          {/* Flights List */}
          {flights.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-blue-600 mb-2">
                Available Flights
              </h3>
              <ul className="flex flex-col gap-2">
                {flights.map((flight, idx) => (
                  <li
                    key={idx}
                    onClick={() => setSelectedFlight(flight)}
                    className={`p-3 border rounded cursor-pointer transition ${
                      selectedFlight === flight
                        ? 'border-blue-600 bg-blue-50'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    Airline: {flight.validatingAirlineCodes.join(', ')} | Price:
                    ${flight.price.total} | Departure:{' '}
                    {flight.itineraries[0].segments[0].departure.at}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col items-center space-y-2">
            {!confirmed && (
              <button
                onClick={handleCheckout}
                disabled={saving}
                className="px-6 py-3 bg-blue-600 text-white rounded-full cursor-pointer hover:bg-blue-700 transition"
              >
                Confirm Checkout
              </button>
            )}

            {confirmed && !success && (
              <Plane className="h-12 w-12 text-blue-600 animate-pulse" />
            )}

            {success && (
              <p className="mt-4 text-green-600 font-medium text-2xl">
                Trip to{' '}
                <span className="font-bold">{selectedDestination.name}</span>,{' '}
                <span className="font-bold">{selectedDestination.country}</span>{' '}
                confirmed!{' '}
                <span className="font-bold">{formatDate(flightDate)}</span> to{' '}
                <span className="font-bold">{formatDate(returnDate)}</span>
              </p>
            )}

            <p className="text-red-600 text-sm font-medium">{errorMessage}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
