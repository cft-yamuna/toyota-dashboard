import { useState, useEffect } from 'react';
import { Users, Ticket, LogOut, CheckCircle, XCircle } from 'lucide-react';
import { supabase, ToyotaUser, CityConfig } from '../lib/supabase';

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [users, setUsers] = useState<ToyotaUser[]>([]);
  const [cities, setCities] = useState<CityConfig[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<ToyotaUser[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('All Cities');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedCity === 'All Cities') {
      setFilteredUsers(users);
    } else {
      setFilteredUsers(users.filter((user) => user.city === selectedCity));
    }
  }, [selectedCity, users]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersResponse, citiesResponse] = await Promise.all([
        supabase.from('toyota_microsite_users').select('*').order('created_at', { ascending: false }),
        supabase.from('toyota_microsite_city_config').select('*').order('city_name'),
      ]);

      if (usersResponse.data) setUsers(usersResponse.data);
      if (citiesResponse.data) setCities(citiesResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthdate: string | null) => {
    if (!birthdate) return 0;
    const today = new Date();
    const birth = new Date(birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const getCityStats = () => {
    const stats: { [key: string]: { total: number; rsvp: number } } = {};
    users.forEach((user) => {
      const city = user.city || 'Unknown';
      if (!stats[city]) {
        stats[city] = { total: 0, rsvp: 0 };
      }
      stats[city].total++;
      if (user.rsvp_status) {
        stats[city].rsvp++;
      }
    });
    return stats;
  };

  const cityStats = getCityStats();
  const totalUsers = users.length;
  const totalRSVPs = users.filter((u) => u.rsvp_status).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Toyota Microsite Dashboard</h1>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-100 p-2 rounded-lg">
                <Users className="w-6 h-6 text-red-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Total Users</h2>
            </div>
            <p className="text-4xl font-bold text-gray-900 mb-4">{totalUsers}</p>
            <div className="flex flex-wrap gap-3">
              {Object.entries(cityStats).map(([city, stats]) => (
                <div key={city} className="bg-gray-50 rounded-lg px-4 py-2 border border-gray-200">
                  <p className="text-sm text-gray-600">{city}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-green-100 p-2 rounded-lg">
                <Ticket className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Total RSVPs</h2>
            </div>
            <p className="text-4xl font-bold text-gray-900 mb-4">{totalRSVPs}</p>
            <div className="flex flex-wrap gap-3">
              {Object.entries(cityStats).map(([city, stats]) => (
                <div key={city} className="bg-gray-50 rounded-lg px-4 py-2 border border-gray-200">
                  <p className="text-sm text-gray-600">{city}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.rsvp}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <h2 className="text-xl font-semibold text-gray-900">User Registrations</h2>
              <div className="flex items-center gap-4">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                >
                  <option>All Cities</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.city_name}>
                      {city.city_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Email Status</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">WhatsApp</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">RSVP</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registered</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user, index) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{index + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.city || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {calculateAge(user.birthdate) || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{user.email || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {user.email_status ? (
                        <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500 mx-auto" />
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {user.whatsapp_status ? (
                        <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500 mx-auto" />
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {user.rsvp_status ? (
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                          Not Yet
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                          Not Yet
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.created_at ? new Date(user.created_at).toLocaleString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-gray-200">
            <p className="text-sm text-gray-700">
              Total: {filteredUsers.length} entries
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
