import React from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Github, Linkedin, Twitter, Phone, ExternalLink, Facebook } from 'lucide-react';

const Contact = () => {
  const contactLinks = [
    {
      icon: Mail,
      label: 'Email Me',
      value: 'ur.daudibrahim@gmail.com',
      href: 'mailto:ur.daudibrahim@gmail.com',
      color: 'from-blue-400 to-blue-600'
    },
    {
      icon: Phone,
      label: 'Call Me',
      value: '+880 1600004544',
      href: 'tel:+8801600004544',
      color: 'from-green-400 to-green-600'
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      value: 'Connect with me',
      href: 'https://www.linkedin.com/in/mddaudibrahim/',
      color: 'from-blue-500 to-blue-700'
    },
    {
      icon: Github,
      label: 'GitHub',
      value: 'See my code',
      href: 'https://github.com/MdDaudIbrahim',
      color: 'from-gray-600 to-gray-800'
    },
    {
      icon: Facebook,
      label: 'Facebook',
      value: 'Follow me',
      href: 'https://www.facebook.com/md.daud05',
      color: 'from-blue-600 to-blue-800'
    },
    {
      icon: Twitter,
      label: 'X (Twitter)',
      value: 'Follow me',
      href: 'https://x.com/Daud_1brahim',
      color: 'from-gray-800 to-black'
    }
  ];

  return (
    <section className="relative py-20 px-4 bg-gradient-to-b from-gray-900 to-gray-800" id="contact">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 -top-48 -right-48 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute w-96 h-96 -bottom-48 -left-48 rounded-full bg-purple-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Let's Connect
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            I'm always open to new opportunities and interesting projects.
            Choose your preferred way to get in touch!
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-6">
          {contactLinks.map((link, index) => (
            <motion.a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group relative overflow-hidden rounded-2xl bg-white/5 p-8 transition-all hover:bg-white/10"
            >
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className={`mb-4 rounded-full bg-gradient-to-r ${link.color} p-3 text-white ring-8 ring-white/10 transition-all group-hover:scale-110`}>
                  <link.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-white">{link.label}</h3>
                <p className="mb-4 text-sm text-gray-400">{link.value}</p>
                <span className="flex items-center text-sm text-blue-400 opacity-0 transition-opacity group-hover:opacity-100">
                  Connect <ExternalLink className="ml-1 h-4 w-4" />
                </span>
              </div>
              <div className="absolute inset-0 z-0 bg-gradient-to-br from-blue-500/0 via-blue-500/0 to-blue-500/20 opacity-0 transition-opacity group-hover:opacity-100" />
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <p className="text-gray-400">
            Based in <span className="text-white">Dhaka, Bangladesh</span>
            <span className="mx-2">•</span>
            Open to <span className="text-white">Remote Work</span>
            <span className="mx-2">•</span>
            Available for <span className="text-white">Freelance</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
