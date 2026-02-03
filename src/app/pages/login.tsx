import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { motion } from 'motion/react';

const CREDENTIALS = {
  email: 'hr@base2brand.com',
  password: 'Suraj@1234',
};

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate loading delay
    setTimeout(() => {
      if (email === CREDENTIALS.email && password === CREDENTIALS.password) {
        localStorage.setItem('isAuthenticated', 'true');
        navigate('/');
      } else {
        setError('Invalid email or password');
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="login-root">
      <div className="box-root flex-flex flex-direction--column" style={{ minHeight: '100vh', flexGrow: 1 }}>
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
        <div className="box-root padding-top--24 flex-flex flex-direction--column" style={{ flexGrow: 1, zIndex: 9 }}>
          <div className="box-root padding-top--48 padding-bottom--24 flex-flex flex-justifyContent--center">
            <div className="flex flex-col items-center">
              <img 
                src="https://shopify-base2brand.vercel.app/_next/static/media/newlogo1.e9cf2080.svg" 
                alt="Base2Brand Logo" 
                className="h-16 mb-2"
              />
              <h1 className="text-xl font-semibold text-white">HR Management System</h1>
            </div>
          </div>
          <div className="formbg-outer">
            <div className="formbg">
              <div className="formbg-inner padding-horizontal--48">
                <span className="padding-bottom--15 text-white text-xl">Sign in to your account</span>
                <form id="stripe-login" onSubmit={handleSubmit}>
                  <div className="field padding-bottom--24">
                    <label htmlFor="email" className="text-white font-semibold text-sm">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="field-input"
                      required
                    />
                  </div>
                  <div className="field padding-bottom--24">
                    <div className="grid--50-50">
                      <label htmlFor="password" className="text-white font-semibold text-sm">Password</label>
                      <div className="reset-pass">
                        <Link to="/forgot-password" className="text-primary hover:text-blue-400">Forgot your password?</Link>
                      </div>
                    </div>
                    <input
                      type="password"
                      name="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="field-input"
                      required
                    />
                  </div>
                  
                  {/* Error Message */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="field padding-bottom--24"
                    >
                      <div className="p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-sm font-medium text-center">
                        {error}
                      </div>
                    </motion.div>
                  )}

                  <div className="field padding-bottom--24">
                    <input
                      type="submit"
                      name="submit"
                      value={loading ? 'Signing In...' : 'Continue'}
                      disabled={loading}
                      className="submit-button"
                    />
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .login-root {
          background: #0a0a0a;
          display: flex;
          width: 100%;
          min-height: 100vh;
          overflow: hidden;
        }
        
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
        
        .align-center {
          align-items: center;
        }
        
        .center-center {
          align-items: center;
          justify-content: center;
        }
        
        .box-root {
          box-sizing: border-box;
        }
        
        .flex-direction--column {
          flex-direction: column;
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
        
        .padding-top--24 {
          padding-top: 24px;
        }
        
        .padding-top--48 {
          padding-top: 48px;
        }
        
        .padding-bottom--24 {
          padding-bottom: 24px;
        }
        
        .padding-horizontal--48 {
          padding: 48px;
        }
        
        .padding-bottom--15 {
          padding-bottom: 15px;
        }
        
        .flex-justifyContent--center {
          justify-content: center;
        }
        
        .formbg {
          margin: 0px auto;
          width: 100%;
          max-width: 448px;
          background: #1a1a1a;
          border-radius: 8px;
          box-shadow: rgba(0, 0, 0, 0.5) 0px 7px 29px 0px;
        }
        
        .field-input {
          font-size: 16px;
          line-height: 28px;
          padding: 8px 16px;
          width: 100%;
          min-height: 44px;
          border: 1px solid #353535;
          border-radius: 4px;
          outline-color: rgb(84 105 212 / 0.5);
          background-color: #0a0a0a;
          color: white;
          box-shadow: rgba(0, 0, 0, 0.3) 0px 0px 0px 1px;
          transition: all 0.2s;
        }
        
        .field-input:focus {
          outline: 2px solid rgb(84 105 212 / 0.5);
          border-color: #5469d4;
        }
        
        .submit-button {
          background-color: rgb(84, 105, 212);
          box-shadow: rgba(0, 0, 0, 0.2) 0px 1px 1px 0px, 
                      rgb(84, 105, 212) 0px 0px 0px 1px, 
                      rgba(60, 66, 87, 0.16) 0px 2px 5px 0px;
          color: #fff;
          font-weight: 600;
          cursor: pointer;
          font-size: 16px;
          line-height: 28px;
          padding: 8px 16px;
          width: 100%;
          min-height: 44px;
          border: none;
          border-radius: 4px;
          transition: all 0.2s;
        }
        
        .submit-button:hover {
          background-color: rgb(67, 89, 198);
        }
        
        .submit-button:disabled {
          background-color: #555;
          cursor: not-allowed;
        }
        
        .field-checkbox input {
          width: 20px;
          height: 20px;
          margin-right: 5px;
          box-shadow: unset;
          min-height: unset;
          accent-color: #5469d4;
        }
        
        .field {
          margin-bottom: 0;
        }
        
        label {
          margin-bottom: 10px;
          display: block;
        }
        
        .reset-pass a {
          text-align: right;
          margin-bottom: 10px;
          font-size: 14px;
          font-weight: 600;
          display: block;
        }
        
        .grid--50-50 {
          display: grid;
          grid-template-columns: 50% 50%;
          align-items: center;
          margin-bottom: 10px;
        }
        
        a.ssolink {
          display: block;
          text-align: center;
          font-weight: 600;
        }
        
        .footer-link span {
          font-size: 14px;
          text-align: center;
          display: block;
        }
        
        .listing {
          gap: 20px;
        }
        
        .listing a {
          font-weight: 600;
          font-size: 14px;
        }

        @media (max-width: 640px) {
          .padding-horizontal--48 {
            padding: 24px;
          }
          
          .formbg {
            max-width: 100%;
          }
        }
      `}</style>
    </div>
  );
}