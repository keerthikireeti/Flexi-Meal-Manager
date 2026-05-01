import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Trash2, Edit2, Calendar, Users, ClipboardList, IndianRupee } from 'lucide-react';

const AdminDashboard = () => {
  const [meals, setMeals] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Edit mode tracking
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [type, setType] = useState('Breakfast');
  const [date, setDate] = useState('');
  const [menuItems, setMenuItems] = useState('');
  const [price, setPrice] = useState('0.00');
  const [spots, setSpots] = useState(50);
  const [isAvailable, setIsAvailable] = useState(true);

  const fetchData = async () => {
    try {
      const [mealsRes, bookingsRes] = await Promise.all([
        api.get('/meals'),
        api.get('/bookings')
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

  const resetForm = () => {
    setEditingId(null);
    setType('Breakfast');
    setDate('');
    setMenuItems('');
    setPrice('0.00');
    setSpots(50);
    setIsAvailable(true);
    setShowModal(false);
  };

  const handleEditClick = (meal) => {
    setEditingId(meal.id);
    setType(meal.type);
    setDate(new Date(meal.date).toISOString().split('T')[0]);
    setMenuItems(meal.menu_items);
    setPrice(meal.price);
    setSpots(meal.available_spots);
    setIsAvailable(Boolean(meal.is_available));
    setShowModal(true);
  };

  const handleSaveMeal = async (e) => {
    e.preventDefault();
    const payload = { 
      type, 
      date, 
      menu_items: menuItems, 
      price: parseFloat(price), 
      available_spots: parseInt(spots), 
      is_available: isAvailable 
    };

    try {
      if (editingId) {
        await api.put(`/meals/${editingId}`, payload);
      } else {
        await api.post('/meals', payload);
      }
      resetForm();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving meal');
    }
  };

  const handleToggleAvailability = async (meal) => {
    try {
      const payload = {
        type: meal.type,
        date: new Date(meal.date).toISOString().split('T')[0],
        menu_items: meal.menu_items,
        price: meal.price,
        available_spots: meal.available_spots,
        is_available: !meal.is_available
      };
      await api.put(`/meals/${meal.id}`, payload);
      fetchData();
    } catch (error) {
      alert('Error toggling availability');
    }
  };

  const handleDeleteMeal = async (id) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        await api.delete(`/meals/${id}`);
        fetchData();
      } catch (error) {
        alert('Error deleting meal');
      }
    }
  };

  if (loading) return <div className="container mt-8 text-center">Loading...</div>;

  return (
    <div className="container dashboard">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1>Admin Control Panel</h1>
          <p className="text-gray mt-2">Manage menus, pricing, availability and bookings</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary">
          <Plus size={18} /> Add Menu Item
        </button>
      </div>

      <div className="grid grid-cols-2 mb-8">
        <div className="card flex items-center gap-4">
          <div className="p-4 bg-primary text-white rounded-full" style={{ borderRadius: '50%' }}>
            <ClipboardList size={32} />
          </div>
          <div>
            <h3 className="text-2xl">{meals.length}</h3>
            <p className="text-gray">Total Menu Items</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-4 bg-secondary text-white rounded-full" style={{ borderRadius: '50%' }}>
            <Users size={32} />
          </div>
          <div>
            <h3 className="text-2xl">{bookings.length}</h3>
            <p className="text-gray">Total Bookings</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Menu Management */}
        <div className="card">
          <h2 className="mb-4">Menu & Pricing Management</h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Meal Type</th>
                  <th>Menu Items</th>
                  <th>Price</th>
                  <th>Spots</th>
                  <th>Available</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {meals.map(meal => (
                  <tr key={meal.id} style={{ opacity: meal.is_available ? 1 : 0.6 }}>
                    <td>{new Date(meal.date).toLocaleDateString()}</td>
                    <td><span className="badge badge-primary">{meal.type}</span></td>
                    <td>{meal.menu_items}</td>
                    <td className="font-medium text-primary">₹{meal.price}</td>
                    <td>
                      <span className={`spots-badge ${meal.available_spots < 5 ? 'spots-low' : ''}`}>
                        {meal.available_spots} left
                      </span>
                    </td>
                    <td>
                      <label className="toggle-switch">
                        <input 
                          type="checkbox" 
                          checked={meal.is_available} 
                          onChange={() => handleToggleAvailability(meal)} 
                        />
                        <span className="slider"></span>
                      </label>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => handleEditClick(meal)} className="btn btn-outline" style={{ padding: '0.4rem' }}>
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDeleteMeal(meal.id)} className="btn btn-danger btn-outline" style={{ padding: '0.4rem' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {meals.length === 0 && (
                  <tr><td colSpan="7" className="text-center text-gray">No menu items found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Bookings */}
        <div className="card">
          <h2 className="mb-4">All User Bookings</h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Date</th>
                  <th>Meal Type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking.id}>
                    <td>
                      <div><strong>{booking.user_name}</strong></div>
                      <div className="text-sm text-gray">{booking.user_email}</div>
                    </td>
                    <td>{new Date(booking.date).toLocaleDateString()}</td>
                    <td>{booking.meal_type}</td>
                    <td>
                      <span className={`badge ${booking.status === 'booked' ? 'badge-success' : 'badge-danger'}`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr><td colSpan="4" className="text-center text-gray">No bookings found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Meal Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="mb-4">{editingId ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
            <form onSubmit={handleSaveMeal}>
              <div className="grid grid-cols-2">
                <div className="input-group">
                  <label>Date</label>
                  <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="input-group">
                  <label>Meal Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                  </select>
                </div>
              </div>
              <div className="input-group">
                <label>Menu Items</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Idly, Vada, Chutney"
                  value={menuItems} 
                  onChange={(e) => setMenuItems(e.target.value)} 
                />
              </div>
              <div className="grid grid-cols-2">
                <div className="input-group">
                  <label>Price (₹)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    required 
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)} 
                  />
                </div>
                <div className="input-group">
                  <label>Available Spots</label>
                  <input 
                    type="number" 
                    required 
                    value={spots} 
                    onChange={(e) => setSpots(e.target.value)} 
                  />
                </div>
              </div>
              <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                <label>Active / Visible to Users</label>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={isAvailable} 
                    onChange={(e) => setIsAvailable(e.target.checked)} 
                  />
                  <span className="slider"></span>
                </label>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={resetForm} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Create Item'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
