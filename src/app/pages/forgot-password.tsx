import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ShieldAlert, Mail, User, Phone } from 'lucide-react';

export default function ForgotPassword() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Animated Background */}
      <div className="loginbackground box-background--dark padding-top--64" style={{ transform: 'translateY(100px)' }}>
        <div className="loginbackground-gridContainer">
          <div className="box-root flex-flex" style={{ gridArea: 'top / start / 8 / end' }}>
            <div className="box-root" style={{ 
              backgroundImage: 'linear-gradient(#0a0a0a 0%, #171717 33%)', 
              flexGrow: 1 
            }}></div>
          </div>
          <motion.div 
            className="box-root flex-flex" 
            style={{ gridArea: '4 / 2 / auto / 5' }}
            animate={{ x: [0, 1000, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="box-root box-divider--light-all-2 tans3s" style={{ flexGrow: 1 }}></div>
          </motion.div>
          <div className="box-root flex-flex" style={{ gridArea: '6 / start / auto / 2' }}>
            <div className="box-root box-background--blue800" style={{ flexGrow: 1 }}></div>
          </div>
          <motion.div 
            className="box-root flex-flex" 
            style={{ gridArea: '7 / start / auto / 4' }}
            animate={{ x: [0, 1000, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="box-root box-background--blue" style={{ flexGrow: 1 }}></div>
          </motion.div>
          <motion.div 
            className="box-root flex-flex" 
            style={{ gridArea: '8 / 4 / auto / 6' }}
            animate={{ x: [0, 1000, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="box-root box-background--gray100" style={{ flexGrow: 1 }}></div>
          </motion.div>
          <motion.div 
            className="box-root flex-flex" 
            style={{ gridArea: '2 / 15 / auto / end' }}
            animate={{ x: [0, -1000, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="box-root box-background--cyan200" style={{ flexGrow: 1 }}></div>
          </motion.div>
          <motion.div 
            className="box-root flex-flex" 
            style={{ gridArea: '3 / 14 / auto / end' }}
            animate={{ x: [0, -1000, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="box-root box-background--blue" style={{ flexGrow: 1 }}></div>
          </motion.div>
          <motion.div 
            className="box-root flex-flex" 
            style={{ gridArea: '4 / 17 / auto / 20' }}
            animate={{ x: [0, -1000, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="box-root box-background--gray100" style={{ flexGrow: 1 }}></div>
          </motion.div>
          <motion.div 
            className="box-root flex-flex" 
            style={{ gridArea: '5 / 14 / auto / 17' }}
            animate={{ x: [0, -1000, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="box-root box-divider--light-all-2 tans3s" style={{ flexGrow: 1 }}></div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-lg w-full"
      >
        <div className="bg-[#1a1a1a] rounded-2xl shadow-2xl p-6 md:p-8 border border-[#353535]">
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="flex justify-center mb-6"
          >
            <div className="bg-red-500/10 p-4 rounded-full border-2 border-red-500/30">
              <ShieldAlert className="w-16 h-16 text-red-500" strokeWidth={1.5} />
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl md:text-4xl font-bold text-white text-center mb-4"
            style={{ fontFamily: 'Nunito, sans-serif', letterSpacing: '-0.5px' }}
          >
            Access Restricted
          </motion.h1>

          {/* Main Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-4 mb-6"
          >
            <p className="text-lg md:text-xl text-gray-300 text-center leading-relaxed" style={{ fontFamily: 'Nunito, sans-serif' }}>
              You <span className="text-red-400 font-semibold">don't have permission</span> to reset your password.
            </p>
            
            <div className="bg-[#171717] rounded-lg p-4 border border-[#353535]">
              <p className="text-sm text-gray-400 text-center leading-relaxed" style={{ fontFamily: 'Nunito, sans-serif' }}>
                This is a restricted feature. Password resets must be handled by the system administrator for security purposes.
              </p>
            </div>
          </motion.div>

          {/* Contact Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl p-5 border border-blue-500/20 mb-6"
          >
            <h2 className="text-xl font-bold text-white mb-3 text-center flex items-center justify-center gap-2" style={{ fontFamily: 'Nunito, sans-serif' }}>
              <User className="w-5 h-5" />
              Need Help?
            </h2>
            <p className="text-base text-gray-300 text-center mb-3" style={{ fontFamily: 'Nunito, sans-serif' }}>
              Please contact the system administrator:
            </p>
            
            {/* Name */}
            <div className="text-center mb-3">
              <p className="text-lg font-bold text-blue-400" style={{ fontFamily: 'Nunito, sans-serif' }}>
                Suraj Prakash
              </p>
            </div>
            
            {/* Email */}
            <div className="flex items-center justify-center gap-2 text-gray-300 mb-2">
              <Mail className="w-4 h-4" />
              <a 
                href="mailto:suraj@base2brand.com" 
                className="text-sm hover:text-blue-400 transition-colors"
                style={{ fontFamily: 'Nunito, sans-serif' }}
              >
                suraj@base2brand.com
              </a>
            </div>
            
            {/* Phone */}
            <div className="flex items-center justify-center gap-2 text-gray-300">
              <Phone className="w-4 h-4" />
              <a 
                href="tel:+919068327292" 
                className="text-sm hover:text-blue-400 transition-colors"
                style={{ fontFamily: 'Nunito, sans-serif' }}
              >
                +91-9068327292
              </a>
            </div>
          </motion.div>

          {/* Back to Login Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <Link
              to="/login"
              className="block w-full bg-[#5469d4] hover:bg-[#4359c4] text-white text-center py-3 rounded-lg transition-colors duration-200 text-base font-semibold shadow-lg"
              style={{ fontFamily: 'Nunito, sans-serif' }}
            >
              ← Back to Login
            </Link>
          </motion.div>
        </div>
      </motion.div>

      <style>{`
        .loginbackground {
          min-height: 692px;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          top: 0;
          z-index: 0;
          overflow: hidden;
        }
        
        .flex-flex {
          display: flex;
        }
        
        .box-root {
          box-sizing: border-box;
        }
        
        .loginbackground-gridContainer {
          display: grid;
          grid-template-columns: [start] 1fr [left-gutter] repeat(16, 86.6px) [left-gutter] 1fr [end];
          grid-template-rows: [top] 1fr [top-gutter] repeat(8, 64px) [bottom-gutter] 1fr [bottom];
          justify-content: center;
          margin: 0 -2%;
          transform: rotate(-12deg) skew(-12deg);
        }
        
        .box-divider--light-all-2 {
          box-shadow: inset 0 0 0 2px #2a2a2a;
        }
        
        .box-background--blue {
          background-color: #5469d4;
        }
        
        .box-background--dark {
          background-color: #0a0a0a;
        }
        
        .box-background--blue800 {
          background-color: #212d63;
        }
        
        .box-background--gray100 {
          background-color: #2a2a2a;
        }
        
        .box-background--cyan200 {
          background-color: #3b82f6;
        }
        
        .padding-top--64 {
          padding-top: 64px;
        }
      `}</style>
    </div>
  );
}