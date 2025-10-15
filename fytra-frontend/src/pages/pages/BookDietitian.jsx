import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Star, MapPin, Video } from 'lucide-react';
import { format, addDays, startOfDay } from 'date-fns';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const BookDietitian = () => {
  const { state, dispatch } = useApp();

  const [selectedDietitian, setSelectedDietitian] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState('');
  const [sessionType, setSessionType] = useState('video');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getId = (d) => d?._id || d?.id;

  useEffect(() => {
    let isMounted = true;

    const fetchDietitians = async () => {
      try {
        setLoading(true);
        setError('');

        const res = await api.get('/dietitians');
        const list = Array.isArray(res.data?.data) ? res.data.data : [];

        const normalized = list.map((d) => ({
          ...d,
          price: Number(d.price ?? 0),
        }));

        if (isMounted) {
          dispatch({ type: 'SET_DIETITIANS', payload: normalized });
        }
      } catch (e) {
        if (isMounted) setError(e.message || 'Failed to load dietitians');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDietitians();
    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const availableDates = Array.from({ length: 14 }, (_, i) =>
    addDays(startOfDay(new Date()), i)
  );

  const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

  const handleBooking = () => {
    if (!selectedDietitian || !selectedTime) return;

    const booking = {
      id: `booking-${Date.now()}`,
      userId: state.user?.id || '1',
      dietitianId: getId(selectedDietitian),
      slot: {
        id: `slot-${Date.now()}`,
        dietitianId: getId(selectedDietitian),
        date: format(selectedDate, 'yyyy-MM-dd'),
        time: selectedTime,
        type: sessionType,
        price: selectedDietitian.price,
      },
      status: 'pending',
      paymentStatus: 'pending',
    };

    dispatch({ type: 'ADD_BOOKING', payload: booking });

    dispatch({
      type: 'ADD_TO_CART',
      payload: {
        id: `session-${Date.now()}`,
        type: 'dietitian_session',
        item: booking.slot,
        quantity: 1,
        price: selectedDietitian.price,
      },
    });

    setShowConfirmation(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Book a Dietitian Consultation
        </h1>
        <p className="text-gray-600">
          Get personalized nutrition guidance from certified professionals
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        {/* Loading / Error states */}
        {loading && <div className="text-gray-600">Loading dietitians…</div>}
        {error && <div className="text-red-600 mb-4">{error}</div>}

        {!loading && !error && !selectedDietitian ? (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Choose Your Dietitian
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {state.dietitians.map((dietitian) => (
                <div
                  key={getId(dietitian)}
                  className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                >
                  <img
                    src={dietitian.photo}
                    alt={dietitian.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {dietitian.name}
                    </h3>
                    <p className="text-sm text-emerald-600 font-medium mb-2">
                      {(dietitian.specialization || []).join(', ')}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium">{dietitian.rating}</span>
                      </div>
                      <span className="text-sm text-gray-600">
                        {dietitian.experience} years
                      </span>
                    </div>

                    <div className="text-center mb-4">
                      <div className="text-2xl font-bold text-gray-900">
                        ${dietitian.price}
                      </div>
                      <div className="text-sm text-gray-500">per session</div>
                    </div>

                    <button
                      onClick={() => setSelectedDietitian(dietitian)}
                      className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      Select Dietitian
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          !loading &&
          !error && (
            <div className="space-y-8">
              {/* Selected Dietitian */}
              <div className="flex items-start space-x-4 p-4 bg-emerald-50 rounded-lg">
                <img
                  src={selectedDietitian?.photo}
                  alt={selectedDietitian?.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {selectedDietitian?.name}
                  </h3>
                  <p className="text-emerald-600 font-medium">
                    {(selectedDietitian?.specialization || []).join(', ')}
                  </p>
                  <div className="flex items-center space-x-4 mt-1">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm">{selectedDietitian?.rating}</span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {selectedDietitian?.experience} years
                    </span>
                    <span className="text-sm font-semibold">
                      ${selectedDietitian?.price}/session
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDietitian(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Change
                </button>
              </div>

              {/* Session Type */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Choose Session Type
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    onClick={() => setSessionType('video')}
                    className={`flex items-center space-x-3 p-4 border rounded-lg transition-colors ${
                      sessionType === 'video'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Video className="h-6 w-6" />
                    <div className="text-left">
                      <div className="font-medium">Video Consultation</div>
                      <div className="text-sm text-gray-600">Online video call session</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setSessionType('in-person')}
                    className={`flex items-center space-x-3 p-4 border rounded-lg transition-colors ${
                      sessionType === 'in-person'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <MapPin className="h-6 w-6" />
                    <div className="text-left">
                      <div className="font-medium">In-Person Meeting</div>
                      <div className="text-sm text-gray-600">Face-to-face consultation</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Date Selection */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Date</h2>
                <div className="grid grid-cols-7 gap-2">
                  {availableDates.map((date, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedDate(date)}
                      className={`p-3 text-center rounded-lg border transition-colors ${
                        format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-xs text-gray-500">{format(date, 'EEE')}</div>
                      <div className="text-sm font-medium">{format(date, 'd')}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Selection */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Time</h2>
                <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`p-3 text-center rounded-lg border transition-colors ${
                        selectedTime === time
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Clock className="h-4 w-4 mx-auto mb-1" />
                      <div className="text-sm font-medium">{time}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Booking Summary */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Dietitian:</span>
                    <span className="font-medium">{selectedDietitian?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Session Type:</span>
                    <span className="font-medium capitalize">{sessionType.replace('-', ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Time:</span>
                    <span className="font-medium">{selectedTime || 'Not selected'}</span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold border-t pt-3">
                    <span>Total:</span>
                    <span>${selectedDietitian?.price}</span>
                  </div>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={!selectedTime}
                  className="w-full mt-6 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  Confirm Booking
                </button>
              </div>
            </div>
          )
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-8 w-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
            <p className="text-gray-600 mb-4">
              Your consultation with {selectedDietitian?.name} has been added to your cart.
            </p>
            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
              <div className="text-sm space-y-1">
                <div>
                  <strong>Date:</strong> {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                </div>
                <div>
                  <strong>Time:</strong> {selectedTime}
                </div>
                <div>
                  <strong>Type:</strong> {sessionType.replace('-', ' ')}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowConfirmation(false)}
              className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookDietitian;
