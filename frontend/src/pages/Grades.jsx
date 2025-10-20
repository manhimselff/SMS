import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

function Grades() {
  const { user } = useAuth();
  const [view, setView] = useState('manage'); // 'manage' or 'view'
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState({});
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [term, setTerm] = useState('Fall 2024');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/api/courses');
      if (response.data.success) {
        setCourses(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchCourseGrades = async (courseId) => {
    if (!courseId) return;

    setLoading(true);
    setError('');

    try {
      const response = await api.get(`/api/grades/course/${courseId}?term=${term}`);
      if (response.data.success) {
        const gradesMap = {};
        response.data.data.grades.forEach(grade => {
          gradesMap[grade.studentId] = {
            id: grade.id,
            score: grade.score,
            gradeLetter: grade.gradeLetter
          };
        });
        setGrades(gradesMap);
        setStatistics(response.data.data.statistics);
        
        // Get all students for this course (if not already graded)
        const studentsResponse = await api.get('/api/students');
        if (studentsResponse.data.success) {
          setStudents(studentsResponse.data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching grades:', error);
      setError('Failed to load grades');
    } finally {
      setLoading(false);
    }
  };

  const handleCourseChange = (courseId) => {
    setSelectedCourse(courseId);
    if (courseId) {
      fetchCourseGrades(courseId);
    } else {
      setGrades({});
      setStatistics(null);
    }
  };

  const handleScoreChange = (studentId, score) => {
    const numScore = parseFloat(score);
    if (isNaN(numScore) || numScore < 0 || numScore > 100) return;

    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        score: numScore
      }
    }));
  };

  const handleSubmitGrade = async (studentId) => {
    setError('');
    setSuccess('');

    const gradeData = grades[studentId];
    if (!gradeData || gradeData.score === undefined) {
      setError('Please enter a score');
      return;
    }

    try {
      const response = await api.post('/api/grades', {
        studentId,
        courseId: selectedCourse,
        score: gradeData.score,
        term
      });

      if (response.data.success) {
        setSuccess('Grade saved successfully!');
        fetchCourseGrades(selectedCourse); // Refresh grades
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save grade');
      setTimeout(() => setError(''), 3000);
    }
  };

  const getGradeColor = (letter) => {
    switch (letter) {
      case 'A':
        return 'bg-green-100 text-green-800';
      case 'B':
        return 'bg-blue-100 text-blue-800';
      case 'C':
        return 'bg-yellow-100 text-yellow-800';
      case 'D':
        return 'bg-orange-100 text-orange-800';
      case 'F':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Grade Management</h1>
            <p className="text-gray-600 mt-1">Record and view student grades</p>
          </div>
          {user?.role !== 'STUDENT' && (
            <div className="flex space-x-2">
              <button
                onClick={() => setView('manage')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  view === 'manage'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Manage Grades
              </button>
              <button
                onClick={() => setView('view')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  view === 'view'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                View Statistics
              </button>
            </div>
          )}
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Course *</label>
              <select
                value={selectedCourse}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Choose a course...</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name} ({course.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Term</label>
              <input
                type="text"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="e.g., Fall 2024"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
          ) : selectedCourse && view === 'manage' ? (
            <div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Score (0-100)
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Grade Letter
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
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
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={grades[student.id]?.score || ''}
                            onChange={(e) => handleScoreChange(student.id, e.target.value)}
                            placeholder="Enter score"
                            className="w-24 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {grades[student.id]?.gradeLetter && (
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getGradeColor(grades[student.id].gradeLetter)}`}>
                              {grades[student.id].gradeLetter}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleSubmitGrade(student.id)}
                            disabled={!grades[student.id]?.score}
                            className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
                          >
                            Save
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : selectedCourse && view === 'view' && statistics ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.total}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Average Score</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.average.toFixed(2)}</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Highest Score</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.highest}</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Lowest Score</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.lowest}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Grade Distribution</h3>
                <div className="grid grid-cols-5 gap-3">
                  {Object.entries(statistics.gradeDistribution).map(([letter, count]) => (
                    <div key={letter} className={`p-4 rounded-lg ${getGradeColor(letter)}`}>
                      <p className="text-3xl font-bold text-center">{letter}</p>
                      <p className="text-sm text-center mt-1">{count} student(s)</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              Please select a course to manage grades
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Grades;
