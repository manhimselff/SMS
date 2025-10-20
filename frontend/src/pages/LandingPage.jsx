import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PublicNavbar from '../components/PublicNavbar';
import Footer from '../components/Footer';

function LandingPage() {
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const features = [
    {
      icon: '👨‍🎓',
      title: 'Student Records Management',
      description: 'Comprehensive student profiles with enrollment tracking, academic history, and performance analytics.'
    },
    {
      icon: '✅',
      title: 'Attendance & Reports',
      description: 'Real-time attendance tracking with automated reports and insights for better decision making.'
    },
    {
      icon: '💬',
      title: 'Messaging & Notifications',
      description: 'Seamless communication between teachers, students, and administrators with instant notifications.'
    },
    {
      icon: '📊',
      title: 'Analytics Dashboard',
      description: 'Powerful analytics and reporting tools to track performance, attendance, and institutional growth.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'School Administrator',
      avatar: 'SJ',
      quote: 'SchoolMS transformed how we manage our institution. Everything is organized, accessible, and efficient.'
    },
    {
      name: 'Michael Chen',
      role: 'Teacher',
      avatar: 'MC',
      quote: 'The grade management and attendance tracking features save me hours every week. Highly recommended!'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Parent',
      avatar: 'ER',
      quote: 'I love how easy it is to stay updated on my child\'s progress and communicate with teachers.'
    }
  ];

  const pricing = [
    {
      name: 'Basic',
      price: 'Free',
      features: ['Up to 100 students', 'Basic attendance tracking', 'Student profiles', 'Email support'],
      highlight: false
    },
    {
      name: 'Pro',
      price: '$49/mo',
      features: ['Up to 500 students', 'Advanced analytics', 'Messaging system', 'Priority support', 'Custom reports'],
      highlight: true
    },
    {
      name: 'Institution',
      price: 'Custom',
      features: ['Unlimited students', 'White-label solution', 'API access', 'Dedicated support', 'Custom features'],
      highlight: false
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-orange-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div {...fadeIn}>
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Simplify School Management — <span className="text-accent">Empower Education</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                A modern platform for administrators, teachers, and students. Streamline operations, enhance communication, and focus on what matters most: education.
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link
                  to="/register"
                  className="px-8 py-4 bg-accent text-white rounded-2xl hover:bg-orange-600 font-semibold transition-colors shadow-lg text-center"
                >
                  Get Started Free
                </Link>
                <Link
                  to="/about"
                  className="px-8 py-4 border-2 border-accent text-accent rounded-2xl hover:bg-accent hover:text-white font-semibold transition-colors text-center"
                >
                  Learn More
                </Link>
              </div>
            </motion.div>

            <motion.div
              {...fadeIn}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-white rounded-2xl shadow-2xl p-8">
                <div className="aspect-video bg-gradient-to-br from-accent to-orange-400 rounded-xl flex items-center justify-center">
                  <div className="text-center text-white">
                    <svg className="w-24 h-24 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p className="text-lg font-semibold">Dashboard Preview</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Powerful Features</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to manage your school efficiently and effectively
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-shadow"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What People Say</h2>
            <p className="text-xl text-gray-600">Trusted by educators worldwide</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-gray-50 rounded-2xl shadow-md p-6"
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-accent to-orange-400 rounded-full flex items-center justify-center text-white font-bold mr-4">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-700 italic">"{testimonial.quote}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-600">Choose the plan that fits your institution</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricing.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`rounded-2xl shadow-lg p-8 ${
                  plan.highlight
                    ? 'bg-accent text-white ring-4 ring-accent ring-offset-4'
                    : 'bg-white'
                }`}
              >
                <h3 className={`text-2xl font-bold mb-2 ${plan.highlight ? 'text-white' : 'text-gray-900'}`}>
                  {plan.name}
                </h3>
                <div className="mb-6">
                  <span className={`text-4xl font-bold ${plan.highlight ? 'text-white' : 'text-gray-900'}`}>
                    {plan.price}
                  </span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center">
                      <svg
                        className={`w-5 h-5 mr-3 ${plan.highlight ? 'text-white' : 'text-accent'}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className={plan.highlight ? 'text-white' : 'text-gray-700'}>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`block w-full py-3 px-6 rounded-xl font-semibold text-center transition-colors ${
                    plan.highlight
                      ? 'bg-white text-accent hover:bg-gray-100'
                      : 'bg-accent text-white hover:bg-orange-600'
                  }`}
                >
                  Get Started
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-accent to-orange-400">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Transform Your School?
            </h2>
            <p className="text-xl text-white mb-8 opacity-90">
              Join thousands of institutions already using SchoolMS
            </p>
            <Link
              to="/register"
              className="inline-block px-8 py-4 bg-white text-accent rounded-2xl hover:bg-gray-100 font-semibold transition-colors shadow-lg"
            >
              Start Free Trial
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default LandingPage;
