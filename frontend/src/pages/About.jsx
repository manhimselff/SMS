import { motion } from 'framer-motion';
import PublicNavbar from '../components/PublicNavbar';
import Footer from '../components/Footer';

function About() {
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const values = [
    {
      icon: '🎯',
      title: 'Mission-Driven',
      description: 'We believe in empowering educators to focus on what matters: teaching and learning.'
    },
    {
      icon: '💡',
      title: 'Innovation',
      description: 'Continuously improving our platform with the latest technology and best practices.'
    },
    {
      icon: '🤝',
      title: 'Collaboration',
      description: 'Building strong partnerships between administrators, teachers, students, and parents.'
    },
    {
      icon: '🔒',
      title: 'Security',
      description: 'Protecting sensitive educational data with enterprise-grade security measures.'
    }
  ];

  const stats = [
    { number: '10K+', label: 'Active Users' },
    { number: '500+', label: 'Institutions' },
    { number: '99.9%', label: 'Uptime' },
    { number: '24/7', label: 'Support' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-orange-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div {...fadeIn}>
            <h1 className="text-5xl font-bold text-gray-900 mb-6">About SchoolMS</h1>
            <p className="text-xl text-gray-600">
              Building the future of education management, one school at a time.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl shadow-lg p-8 md:p-12"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
            <div className="space-y-4 text-gray-700 text-lg leading-relaxed">
              <p>
                SchoolMS was born from a simple observation: schools deserve better tools. Traditional 
                school management systems were outdated, complicated, and expensive. We knew there had 
                to be a better way.
              </p>
              <p>
                Founded in 2024, we set out to create a modern, intuitive platform that puts users first. 
                Our team of educators and technologists worked together to build something truly special — 
                a system that simplifies administration while empowering everyone in the educational ecosystem.
              </p>
              <p>
                Today, SchoolMS serves thousands of users across hundreds of institutions. We're proud to 
                help schools reduce administrative burden, improve communication, and create better educational 
                outcomes for students worldwide.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
            <p className="text-xl text-gray-700 leading-relaxed">
              To revolutionize education management by providing accessible, powerful, and user-friendly 
              tools that enable schools to operate more efficiently, communicate more effectively, and 
              ultimately improve educational outcomes for every student.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-xl text-gray-600">The principles that guide everything we do</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-md p-6 text-center"
              >
                <div className="text-5xl mb-4">{value.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-accent to-orange-400">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center text-white"
              >
                <div className="text-4xl md:text-5xl font-bold mb-2">{stat.number}</div>
                <div className="text-lg opacity-90">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Built by Educators, for Educators</h2>
            <p className="text-lg text-gray-700 leading-relaxed mb-8">
              Our diverse team brings together expertise in education, technology, design, and customer 
              success. We're united by a passion for improving education and a commitment to building 
              the best possible tools for schools.
            </p>
            <div className="bg-orange-50 rounded-2xl p-8">
              <p className="text-xl font-semibold text-gray-900 mb-2">Want to join our team?</p>
              <p className="text-gray-700 mb-4">
                We're always looking for talented individuals who share our vision.
              </p>
              <a
                href="mailto:careers@schoolms.com"
                className="inline-block px-6 py-3 bg-accent text-white rounded-xl hover:bg-orange-600 transition-colors font-medium"
              >
                View Open Positions
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default About;
