import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
export const submitContactForm = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and message'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // For now, we'll just log the contact message
    // In production, you would:
    // 1. Save to a ContactMessage model in database
    // 2. Send email notification to admin
    // 3. Send confirmation email to user
    
    console.log('📧 Contact Form Submission:');
    console.log(`Name: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Message: ${message}`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    console.log('---');

    // TODO: Implement email service (e.g., SendGrid, Nodemailer)
    // TODO: Save to database if you want to track contact submissions

    res.status(200).json({
      success: true,
      message: 'Thank you for your message! We will get back to you soon.'
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing contact form',
      error: error.message
    });
  }
};
