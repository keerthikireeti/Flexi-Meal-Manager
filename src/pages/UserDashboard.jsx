import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, Utensils, CheckCircle, XCircle, IndianRupee, Users } from 'lucide-react';

const UserDashboard = () => {
  const [meals, setMeals] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [mealsRes, bookingsRes] = await Promise.all([
        api.get('/meals'),
        api.get('/bookings/mybookings')
      ]);
      setMeals(mealsRes.data);
      setBookings(bookingsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBook = async (meal_type, date) => {
    try {
      await api.post('/bookings', { meal_type, date });
      fetchData(); // Refresh data
    } catch (error) {
      alert(error.response?.data?.message || 'Error booking meal');
    }
  };

  const handleCancel = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await api.put(`/bookings/${bookingId}/cancel`);
        fetchData();
      } catch (error) {
        alert('Error cancelling booking');
      }
    }
  };

  if (loading) return <div className="container mt-8 text-center">Loading...</div>;

  // Filter out meals that are completely hidden by admin
  const visibleMeals = meals.filter(meal => meal.is_available);

  return (
    <div className="container dashboard">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1>My Dashboard</h1>
          <p className="text-gray mt-2">Book and manage your flexible meal plan</p>
        </div>
      </div>

      <div className="grid grid-cols-2">
        {/* Available Meals Menu */}
        <div>
          <h2 className="mb-4 flex items-center gap-2"><Utensils /> Live Menu</h2>
          <div className="grid grid-cols-1">
            {visibleMeals.length === 0 ? (
              <div className="card text-center text-gray">No meals available currently. Check back later!</div>
            ) : (
              visibleMeals.map((meal) => {
                const isSoldOut = meal.available_spots <= 0;
                // Check if user already booked this meal (locally, for UI tweak)
                const alreadyBooked = bookings.some(b => 
                  b.meal_type === meal.type && 
                  new Date(b.date).toISOString().split('T')[0] === new Date(meal.date).toISOString().split('T')[0] &&
                  b.status === 'booked'
                );

                return (
                  <div key={meal.id} className="card" style={{ opacity: isSoldOut ? 0.75 : 1 }}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="badge badge-primary">{meal.type}</span>
                        <div className="text-gray text-sm flex items-center gap-1 mt-2">
                          <Calendar size={14} /> 
                          {new Date(meal.date).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="price-tag">
                        ₹{meal.price}
                      </div>
                    </div>
                    
                    <p className="mt-2 font-medium text-lg">{meal.menu_items}</p>
                    
                    <div className="mt-3 mb-4">
                      <span className={`spots-badge ${meal.available_spots < 5 ? 'spots-low' : ''}`}>
                        <Users size={14} /> 
                        {isSoldOut ? 'Sold Out' : `${meal.available_spots} spots left`}
                      </span>
                    </div>

                    {alreadyBooked ? (
                      <button className="btn btn-secondary w-full" style={{ width: '100%' }} disabled>
                        <CheckCircle size={18} /> Already Booked
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleBook(meal.type, new Date(meal.date).toISOString().split('T')[0])} 
                        className="btn btn-primary mt-2 w-full"
                        style={{ width: '100%' }}
                        disabled={isSoldOut}
                      >
                        {isSoldOut ? 'Sold Out' : 'Book This Meal'}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* My Bookings */}
        <div>
          <h2 className="mb-4 flex items-center gap-2"><CheckCircle /> My Active Bookings</h2>
          <div className="grid grid-cols-1">
            {bookings.length === 0 ? (
              <div className="card text-center text-gray">You have no bookings yet.</div>
            ) : (
              bookings.map((booking) => (
                <div key={booking.id} className="card flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-lg">{booking.meal_type}</span>
                      <span className={`badge ${booking.status === 'booked' ? 'badge-success' : 'badge-danger'}`}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="text-gray text-sm flex items-center gap-1">
                      <Calendar size={14} /> 
                      {new Date(booking.date).toLocaleDateString()}
                    </div>
                  </div>
                  {booking.status === 'booked' && (
                    <button 
                      onClick={() => handleCancel(booking.id)} 
                      className="btn btn-danger btn-outline"
                      title="Cancel Booking"
                    >
                      <XCircle size={18} /> Cancel
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
