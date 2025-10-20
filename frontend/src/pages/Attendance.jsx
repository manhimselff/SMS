import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

function Attendance() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/api/classes');
      if (response.data.success) {
        setClasses(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchStudentsAndAttendance = async (classId, date) => {
    if (!classId || !date) return;

    setLoading(true);
    setError('');

    try {
      // Get students in class
      const classResponse = await api.get(`/api/classes/${classId}`);
      if (classResponse.data.success) {
        setStudents(classResponse.data.data.students || []);
      }

      // Get existing attendance for this date
      const attendanceResponse = await api.get(`/api/attendance/class/${classId}?date=${date}`);
      if (attendanceResponse.data.success) {
        const attendanceMap = {};
        attendanceResponse.data.data.forEach(record => {
          attendanceMap[record.studentId] = record.status;
        });
        setAttendance(attendanceMap);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  const handleClassChange = (classId) => {
    setSelectedClass(classId);
    if (classId) {
      fetchStudentsAndAttendance(classId, selectedDate);
    } else {
      setStudents([]);
      setAttendance({});
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    if (selectedClass) {
      fetchStudentsAndAttendance(selectedClass, date);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedClass) {
      setError('Please select a class');
      return;
    }

    if (students.length === 0) {
      setError('No students in this class');
      return;
    }

    try {
      const attendanceRecords = students.map(student => ({
        studentId: student.id,
        status: attendance[student.id] || 'PRESENT'
      }));

      const response = await api.post('/api/attendance', {
        classId: selectedClass,
        date: selectedDate,
        attendanceRecords
      });

      if (response.data.success) {
        setSuccess('Attendance marked successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to mark attendance');
      setTimeout(() => setError(''), 3000);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PRESENT':
        return 'bg-green-100 text-green-800';
      case 'ABSENT':
        return 'bg-red-100 text-red-800';
      case 'LATE':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
          <p className="text-gray-600 mt-1">Mark and track student attendance</p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Class *</label>
              <select
                value={selectedClass}
                onChange={(e) => handleClassChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Choose a class...</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} - Grade {cls.gradeLevel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
          ) : students.length > 0 ? (
            <form onSubmit={handleSubmit}>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {students.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {student.firstName} {student.lastName}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            <button
                              type="button"
                              onClick={() => handleStatusChange(student.id, 'PRESENT')}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                                attendance[student.id] === 'PRESENT' || !attendance[student.id]
                                  ? 'bg-green-500 text-white'
                                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(student.id, 'ABSENT')}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                                attendance[student.id] === 'ABSENT'
                                  ? 'bg-red-500 text-white'
                                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                              }`}
                            >
                              Absent
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(student.id, 'LATE')}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                                attendance[student.id] === 'LATE'
                                  ? 'bg-yellow-500 text-white'
                                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                              }`}
                            >
                              Late
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Save Attendance
                </button>
              </div>
            </form>
          ) : selectedClass ? (
            <div className="text-center py-12 text-gray-500">
              No students found in this class
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              Please select a class to mark attendance
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Attendance;
